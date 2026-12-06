"""把通过校验的任务输出合并成规范库 docs/gb5768/spec/。

用法（在项目根目录运行）：
    python scripts/gb5768/merge.py

只合并 check.py 无 ERROR 的任务。输出：
    spec/signs.json      标志总表：编号 → 名称、条款、正文图号、制作图例（E.x）
    spec/clauses.json    条款原文，按条款号排序
    spec/tables.json     表格
    spec/figures.json    正文与附录示例图的描述
    spec/drawings.json   附录 E 制作图例的尺寸
    spec/signs/路N.json  按标志汇总（sign 任务）：条款、正文示例图、制作图例、用途判断
    spec/USAGE.md        路 1–77 与项目模板的对应关系总表
    spec/REVIEW.md       需要人工 / 强模型复核的条目：低置信、不确定项、求和不符、重复冲突
修改单记录（带 amendment 字段）会替换正文中同号的条款、表、图，原记录标注 superseded_by。
只依赖 Python 标准库。
"""

import json
import os
import re
import sys
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check  # noqa: E402

SPEC = os.path.join(check.WF, "spec")


def clause_key(c):
    parts = re.split(r"\.", str(c))
    return [(0, int(p)) if p.isdigit() else (1, p) for p in parts]


def fig_key(f):
    m = re.search(r"(\d+)", str(f))
    return (int(m.group(1)) if m else 0, str(f))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    cfg = check.load_cfg()
    buckets = defaultdict(list)
    review = []
    merged, skipped = [], []
    for t in cfg["tasks"]:
        res = check.check_task(t, cfg)
        if res is None:
            continue
        rep, records = res
        if rep.errors:
            skipped.append(t["id"])
            continue
        merged.append(t["id"])
        for w in rep.warnings:
            review.append(f"- `{t['id']}` {w}")
        for r in records:
            r = dict(r, task=t["id"], task_kind=t["kind"])
            buckets[r["type"]].append(r)
            if r.get("confidence") == "low" or r.get("uncertain"):
                what = "；".join(r.get("uncertain") or []) or "置信度低"
                label = r.get("clause") or r.get("number") or r.get("figure") or r.get("name")
                review.append(f"- `{r['id']}` {r['type']} {label}（PDF {r['page']}）：{what}")

    # 修改单（带 amendment 字段）替换正文中同号的条款 / 表 / 图：原记录保留，标注 superseded_by
    for rtype, field in (("clause", "clause"), ("table", "number"), ("figure", "number")):
        newer = {r[field]: r["id"] for r in buckets[rtype] if r.get("amendment")}
        for r in buckets[rtype]:
            if not r.get("amendment") and r.get(field) in newer:
                r["superseded_by"] = newer[r[field]]
                review.append(f"- `{r['id']}` {rtype} {r[field]} 已被修改单 `{newer[r[field]]}` 替换")

    os.makedirs(SPEC, exist_ok=True)

    def dump(name, rows):
        with open(os.path.join(SPEC, name), "w", encoding="utf-8") as f:
            json.dump(rows, f, ensure_ascii=False, indent=2)
            f.write("\n")

    clauses = sorted(buckets["clause"], key=lambda r: (clause_key(r["clause"]), r["page"]))
    # sign 任务各自带上本标志的条款，同一条款出现在多个 sign 任务里是正常的，不算重复
    for c, group in _dupes([r for r in clauses if not r.get("amendment")
                            and not r.get("superseded_by")
                            and r["task_kind"] != "sign"], "clause").items():
        review.append(f"- 条款 {c} 被多个任务重复提取：{', '.join(r['id'] for r in group)}")
    dump("clauses.json", clauses)
    dump("tables.json", sorted(buckets["table"], key=lambda r: fig_key(r["number"])))
    dump("figures.json", sorted(buckets["figure"], key=lambda r: fig_key(r["number"])))

    drawings = sorted(buckets["drawing"], key=lambda r: (fig_key(r["figure"]), r.get("sub") or ""))
    keyed = defaultdict(list)
    for d in drawings:
        keyed[(d["figure"], d.get("sub") or "")].append(d)
    for (fig, sub), group in keyed.items():
        if len(group) > 1:
            review.append(f"- 制作图例 {fig}{sub} 被多个任务重复提取："
                          f"{', '.join(r['id'] for r in group)}")
    dump("drawings.json", drawings)

    signs = {}
    for s in buckets["sign"]:
        key = s.get("code") or s["name"]
        signs.setdefault(key, {"code": s.get("code"), "names": [], "clauses": [], "figures": [],
                               "drawings": []})
        e = signs[key]
        for field, val in (("names", s["name"]), ("clauses", s.get("clause")),
                           ("figures", s.get("figure"))):
            if val and val not in e[field]:
                e[field].append(val)
    for d in drawings:
        for code in d.get("sign_codes") or []:
            e = signs.setdefault(code, {"code": code, "names": [], "clauses": [], "figures": [],
                                        "drawings": []})
            ref = d["figure"] + (d.get("sub") or "")
            if ref not in e["drawings"]:
                e["drawings"].append(ref)
    dump("signs.json", sorted(signs.values(), key=lambda e: (e["code"] is None,
                                                             str(e["code"] or e["names"]))))

    write_sign_specs(buckets, signs)

    lines = [
        "# 复核清单",
        "",
        f"已合并：{', '.join(merged) or '无'}",
        f"未通过校验、未合并：{', '.join(skipped) or '无'}",
        "",
        "下列条目需要对照原 PDF 复核（低置信、不确定、求和不符、重复提取、校验警告）。",
        "",
        *(review or ["（无）"]),
        "",
    ]
    with open(os.path.join(SPEC, "REVIEW.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    print(f"合并 {len(merged)} 个任务，跳过 {len(skipped)} 个未通过的任务")
    for k in ("sign", "clause", "table", "figure", "drawing"):
        print(f"  {k}: {len(buckets[k])}")
    print(f"复核条目 {len(review)} 条 -> docs/gb5768/spec/REVIEW.md")


def write_sign_specs(buckets, signs):
    """把 sign 任务的结果按标志汇总成 spec/signs/路N.json，并生成 USAGE.md。"""
    usages = {u["sign_code"]: u for u in buckets["usage"]}
    if not usages:
        return
    folder = os.path.join(SPEC, "signs")
    os.makedirs(folder, exist_ok=True)
    names = {e["code"]: (e["names"][0] if e["names"] else "") for e in signs.values() if e["code"]}
    index_clause = {s.get("code"): str(s.get("clause") or "") for s in buckets["sign"]}
    rows = ["# 指路标志与项目模板的对应关系（自动生成）", "",
            "fit：exact 现有模板就是它；partial 现有模板覆盖了部分版式；new 适合新增模板；none 不适合做成模板。",
            "", "| 编号 | 名称 | fit | 模板 | 建议工作区 | 理由 |", "| --- | --- | --- | --- | --- | --- |"]
    for code in sorted(usages, key=lambda c: int(re.sub(r"\D", "", c) or 0)):
        u = usages[code]
        clause = index_clause.get(code, "")
        spec = {
            "code": code,
            "name": names.get(code, ""),
            "clause": clause,
            "usage": u,
            "clauses": [r for r in buckets["clause"] if r["task_kind"] == "sign" and clause
                        and (r["clause"] == clause or r["clause"].startswith(clause + "."))],
            "figures": [r for r in buckets["figure"] if r["task_kind"] == "sign"
                        and code in (r.get("signs") or [])],
            "drawings": [r for r in buckets["drawing"] if r["task_kind"] == "sign"
                         and code in (r.get("sign_codes") or [])],
        }
        seen, uniq = set(), []
        for r in spec["clauses"]:
            if r["clause"] not in seen:
                seen.add(r["clause"])
                uniq.append(r)
        spec["clauses"] = uniq
        with open(os.path.join(folder, f"{code}.json"), "w", encoding="utf-8") as f:
            json.dump(spec, f, ensure_ascii=False, indent=2)
            f.write("\n")
        reason = str(u.get("reason", "")).replace("|", "／").replace("\n", " ")
        rows.append(f"| {code} | {spec['name']} | {u['fit']} | {u.get('template') or ''} | "
                    f"{u.get('proposed_workspace') or ''} | {reason} |")
    with open(os.path.join(SPEC, "USAGE.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(rows) + "\n")
    print(f"  按标志汇总 {len(usages)} 个 -> docs/gb5768/spec/signs/，对应关系 -> spec/USAGE.md")


def _dupes(rows, field):
    groups = defaultdict(list)
    for r in rows:
        groups[r[field]].append(r)
    return {k: v for k, v in groups.items() if len(v) > 1}


if __name__ == "__main__":
    main()
