"""根据编目结果，为指路标志（路 1–77）生成按标志的提取任务（sign 任务）。

用法（在项目根目录运行）：
    python scripts/gb5768/build_sign_tasks.py          生成任务，写入 tasks.json 和 SIGNS.md
    python scripts/gb5768/build_sign_tasks.py --check  只检查数据是否齐全，不写文件

输入（都必须已通过 check.py）：
    output/T05.json        索引：标志编号 → 名称、条款号、正文图号
    output/KB1–KB3.json    第 8–9 章编目：条款标题所在页、正文图所在页
    output/KE1–KE4.json    附录 E 编目：每个制作图例的图号、标志编号、页码

每个标志的页面 = 条款页（从条款标题到下一个同级或上级条款）+ 正文示例图页 + 制作图例页。
共用同一个制作图例的标志（如 路6、路9、路10 共用图 E.172）合并成一个任务，
任务 ID 取其中最小的编号，如 L06。

任何一个标志缺少条款页、正文图或制作图例时，列出问题并以退出码 1 结束，不写任何文件。
只依赖 Python 标准库。
"""

import argparse
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check  # noqa: E402

SIGN_RANGE = range(1, 78)
CATALOG_BODY = ["KB1", "KB2", "KB3"]
CATALOG_DRAWING = ["KE1", "KE2", "KE3", "KE4"]
MAX_CLAUSE_PAGES = 4
CATEGORY = {
    "8.3": "一般道路 · 路径指引标志", "8.4": "一般道路 · 地点指引标志",
    "8.5": "一般道路 · 道路沿线设施指引标志", "8.6": "一般道路 · 其他道路信息指引标志",
    "9.3": "高速公路、城市快速路 · 路径指引标志", "9.4": "高速公路、城市快速路 · 沿线信息指引标志",
    "9.5": "高速公路、城市快速路 · 沿线设施指引标志",
}


def load_records(cfg, by_id, task_ids, problems):
    out = []
    for tid in task_ids:
        res = check.check_task(by_id[tid], cfg)
        if res is None:
            problems.append(f"{tid} 还没有输出，请先完成编目任务")
            continue
        rep, records = res
        if rep.errors:
            problems.append(f"{tid} 未通过 check.py（{len(rep.errors)} 个错误）")
            continue
        out.extend(r for r in records if isinstance(r, dict))
    return out


def clause_key(c):
    return [int(x) for x in str(c).split(".") if x.isdigit()]


def clause_pages(entries, clause):
    """条款标题所在页到下一个非下级条款标题所在页（含），最多 MAX_CLAUSE_PAGES 页。"""
    order = sorted(entries, key=lambda e: (e["page"], clause_key(e["clause"])))
    for i, e in enumerate(order):
        if e["clause"] != clause:
            continue
        start = e["page"]
        end = start
        for nxt in order[i + 1:]:
            if not str(nxt["clause"]).startswith(clause + "."):
                end = nxt["page"]
                break
        else:
            end = start + 1
        return list(range(start, min(end, start + MAX_CLAUSE_PAGES - 1) + 1))
    return []


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    ap.add_argument("--check", action="store_true", help="只检查，不写文件")
    args = ap.parse_args()

    cfg = check.load_cfg()
    by_id = {t["id"]: t for t in cfg["tasks"]}
    problems = []
    index = load_records(cfg, by_id, ["T05"], problems)
    body = load_records(cfg, by_id, CATALOG_BODY, problems)
    drawings = load_records(cfg, by_id, CATALOG_DRAWING, problems)
    if problems:
        print("\n".join(problems))
        sys.exit(1)

    signs = {}
    for r in index:
        code = r.get("code") or ""
        if code.startswith("路") and int(code[1:]) in SIGN_RANGE:
            signs[code] = r
    missing_codes = [f"路{n}" for n in SIGN_RANGE if f"路{n}" not in signs]
    if missing_codes:
        problems.append(f"T05 索引中缺少：{'、'.join(missing_codes)}")

    clause_entries = [r for r in body if r["type"] == "clause_entry"]
    figure_pages = {}
    for r in body:
        if r["type"] == "figure_entry":
            figure_pages.setdefault(r["number"], set()).add(r["page"])
    drawing_by_code = {}
    for r in drawings:
        for code in r.get("sign_codes") or []:
            drawing_by_code.setdefault(code, []).append(r)

    info = {}
    for code, r in sorted(signs.items(), key=lambda kv: int(kv[0][1:])):
        clause = str(r.get("clause") or "")
        cpages = clause_pages(clause_entries, clause)
        m = re.match(r"图\s?(\d+)", str(r.get("figure") or ""))
        fig = f"图{m.group(1)}" if m else None
        fpages = sorted(figure_pages.get(fig, [])) if fig else []
        dws = drawing_by_code.get(code, [])
        if not cpages:
            problems.append(f"{code} {r['name']}：编目中找不到条款 {clause} 的标题页")
        if not fpages:
            problems.append(f"{code} {r['name']}：编目中找不到正文图 {r.get('figure')}")
        if not dws:
            problems.append(f"{code} {r['name']}：附录 E 编目中没有图题包含 {code} 的制作图例")
        info[code] = {"name": r["name"], "clause": clause, "figure": r.get("figure"),
                      "clause_pages": cpages, "figure_pages": fpages,
                      "drawings": [(d["figure"], d["pages"]) for d in dws]}

    # 共用制作图例的标志合并为一组
    parent = {c: c for c in info}

    def find(c):
        while parent[c] != c:
            parent[c] = parent[parent[c]]
            c = parent[c]
        return c

    by_figure = {}
    for code, it in info.items():
        for fig, _ in it["drawings"]:
            by_figure.setdefault(fig, []).append(code)
    for codes in by_figure.values():
        for c in codes[1:]:
            parent[find(c)] = find(codes[0])
    groups = {}
    for code in info:
        groups.setdefault(find(code), []).append(code)

    tasks = []
    for codes in groups.values():
        codes.sort(key=lambda c: int(c[1:]))
        roles = {}
        for c in codes:
            it = info[c]
            for p in it["clause_pages"]:
                roles.setdefault(p, set()).add("clause")
            for p in it["figure_pages"]:
                roles.setdefault(p, set()).add("figure")
            for _, pages in it["drawings"]:
                for p in pages:
                    roles.setdefault(p, set()).add("drawing")
        page_set = sorted(roles)
        if not page_set:
            continue
        lines = []
        for c in codes:
            it = info[c]
            dw = "；".join(f"{f}（PDF {', '.join(map(str, p))}）" for f, p in it["drawings"]) or "无"
            cat = CATEGORY.get(".".join(it["clause"].split(".")[:2]), "其他")
            lines.append(f"{c} {it['name']}：类别 {cat}；条款 {it['clause']}（PDF "
                         f"{', '.join(map(str, it['clause_pages']))}）；正文图 {it['figure']}（PDF "
                         f"{', '.join(map(str, it['figure_pages']))}）；制作图例 {dw}")
        first = int(codes[0][1:])
        tasks.append({
            "id": f"L{first:02d}",
            "kind": "sign",
            "priority": 0,
            "pages": [page_set[0], page_set[-1]],
            "page_set": page_set,
            "page_roles": {str(p): sorted(k) for p, k in sorted(roles.items())},
            "signs": codes,
            "owns": sorted({info[c]["clause"] for c in codes}, key=clause_key),
            "title": "、".join(f"{c} {info[c]['name']}" for c in codes),
            "note": "按标志提取。" + " | ".join(lines),
        })
    tasks.sort(key=lambda t: int(t["id"][1:]))

    if problems:
        print("数据不齐全，未写入任何文件：")
        print("\n".join(f"- {p}" for p in problems))
        sys.exit(1)

    print(f"路 1–77 共 {len(info)} 个标志，合并为 {len(tasks)} 个任务")
    for t in tasks:
        if len(t["signs"]) > 1 or len(t["page_set"]) > 6:
            print(f"  {t['id']}: {'、'.join(t['signs'])}，{len(t['page_set'])} 页")
    if args.check:
        return

    old = [t for t in cfg["tasks"] if t["kind"] == "sign"]
    stale = [t["id"] for t in old
             if os.path.exists(os.path.join(check.OUT, f"{t['id']}.json"))
             and t not in tasks]
    if stale:
        print(f"注意：以下任务的分组或页码有变化，已有输出可能需要重做：{', '.join(stale)}")
    cfg["tasks"] = [t for t in cfg["tasks"] if t["kind"] != "sign"] + tasks
    cfg["tasks"].sort(key=lambda t: (t["priority"], t["id"]))
    with open(os.path.join(check.WF, "tasks.json"), "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)
        f.write("\n")

    rows = ["# 指路标志总表（自动生成，勿手改）", "",
            "由 `scripts/gb5768/build_sign_tasks.py` 根据索引和编目结果生成。页码均为 PDF 页码。", "",
            "| 编号 | 名称 | 条款 | 条款页 | 正文图 | 正文图页 | 制作图例 | 任务 |",
            "| --- | --- | --- | --- | --- | --- | --- | --- |"]
    task_of = {c: t["id"] for t in tasks for c in t["signs"]}
    for code, it in info.items():
        dw = "；".join(f"{f}（{', '.join(map(str, p))}）" for f, p in it["drawings"])
        rows.append(f"| {code} | {it['name']} | {it['clause']} | "
                    f"{', '.join(map(str, it['clause_pages']))} | {it['figure']} | "
                    f"{', '.join(map(str, it['figure_pages']))} | {dw} | {task_of[code]} |")
    with open(os.path.join(check.WF, "SIGNS.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(rows) + "\n")
    print("已写入 docs/gb5768/tasks.json 和 docs/gb5768/SIGNS.md")


if __name__ == "__main__":
    main()
