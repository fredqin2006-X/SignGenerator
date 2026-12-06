"""校验小模型写出的提取结果（docs/gb5768/output/<任务ID>.json）。

用法（在项目根目录运行）：
    python scripts/gb5768/check.py T02      校验单个任务，打印全部错误和警告
    python scripts/gb5768/check.py --all    校验全部已有输出，并打印进度总表

退出码：有 ERROR 时为 1。ERROR 必须修掉；WARNING 需要确认无误或在记录里说明。
只依赖 Python 标准库。字段定义见 docs/gb5768/SCHEMA.md。
"""

import argparse
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
WF = os.path.join(ROOT, "docs", "gb5768")
OUT = os.path.join(WF, "output")

RECORD_TYPES = {
    "text": {"clause", "table", "figure"},
    "index": {"sign"},
    "drawing": {"drawing", "figure"},
    "catalog-drawing": {"drawing_entry"},
    "catalog-body": {"clause_entry", "figure_entry"},
    "sign": {"clause", "figure", "drawing", "usage"},
}
FITS = {"exact", "partial", "new", "none"}
WORKSPACES = {"道路名称标识", "交叉路口", "地点距离标识", "立交枢纽指引", "出入口指引", "自由模式", "新工作区"}
PAGE_KINDS = {"text", "table", "figure", "drawing", "mixed", "blank", "continuation", "glyphs",
              "index"}
CONFIDENCE = {"high", "medium", "low"}
LEVELS = {"应", "不应", "宜", "不宜", "可", "不可", "必须", "信息"}
TOPICS = {"color", "shape", "size", "char-height", "spacing", "layout", "border", "arrow",
          "route-shield", "symbol", "font", "info", "placement", "material", "other"}
UNITS = {"h", "a", "cm", "mm"}
SIDES = {"top", "bottom", "left", "right", "inner-h", "inner-v"}
SIGN_CODE = re.compile(r"^(禁|示|警|路|旅|辅|告)\d+(-\d+)?$")
CLAUSE_NO = re.compile(r"^((\d+|[A-J])(\.\d+)*|前言|引言)$")
FIGURE_NO = re.compile(r"^(图|表)\s?([A-J]\.)?\d+[a-z]?$")
BODY_FIGURE_NO = re.compile(r"^图\d+$")
DRAWING_NO = re.compile(r"^E\.\d+$")
NUM = re.compile(r"^\(?(\d+(?:\.\d+)?)\)?\s*(h|cm|mm)?$")


class Report:
    def __init__(self, task_id):
        self.task_id = task_id
        self.errors = []
        self.warnings = []

    def err(self, where, msg):
        self.errors.append(f"ERROR   [{where}] {msg}")

    def warn(self, where, msg):
        self.warnings.append(f"WARNING [{where}] {msg}")


def load_cfg():
    with open(os.path.join(WF, "tasks.json"), encoding="utf-8") as f:
        return json.load(f)


def load_template_ids():
    with open(os.path.join(WF, "templates.json"), encoding="utf-8") as f:
        return {t["id"] for t in json.load(f)["templates"]}


def owned_pages(task):
    """归属页列表：sign 任务用 page_set，其余用连续的 pages 范围。"""
    if task.get("page_set"):
        return list(task["page_set"])
    a, b = task["pages"]
    return list(range(a, b + 1))


def page_label(task):
    if task.get("page_set"):
        return ",".join(map(str, task["page_set"]))
    return f"{task['pages'][0]}–{task['pages'][1]}"


def owned_clause(clause, owns):
    return "*" in owns or any(clause == p or clause.startswith(p + ".") for p in owns)


def num(v):
    m = NUM.match(str(v).strip())
    return float(m.group(1)) if m else None


def need(rec, rep, where, fields):
    ok = True
    for f in fields:
        if f not in rec or rec[f] in (None, "", []):
            rep.err(where, f"缺少必填字段 {f}")
            ok = False
    return ok


def check_chain(chain, rep, where, unit):
    """校验一条尺寸链，返回各段之和（无法解析时返回 None）。"""
    if chain.get("side") not in SIDES:
        rep.err(where, f"chain.side 必须是 {sorted(SIDES)} 之一")
    vals = chain.get("values")
    if not isinstance(vals, list) or not vals:
        rep.err(where, "chain.values 必须是非空数组，按从左到右 / 从上到下的顺序抄录每个标注")
        return None
    if unit == "h":
        stray = [v for v in vals if v != "?" and not str(v).strip().endswith("h")]
        if stray:
            rep.err(where, f"h 单位的尺寸链里出现不带 h 的数值 {stray}：不带 h 的标注（如 100(70)）是厘米，"
                           "通常量的是单独的元素（如编号牌宽度），不属于这条链。请把它移到 dims 并写明 unit，"
                           "再按尺寸线上的刻度重新核对这条链")
    nums = [num(v) for v in vals]
    s = round(sum(nums), 4) if all(n is not None for n in nums) else None
    total = chain.get("total")
    if total in (None, ""):
        return s
    t = num(total)
    if t is None or s is None:
        bad = [v for v, n in zip(vals, nums) if n is None]
        rep.warn(where, f"无法解析的数值 {bad or total}，未做求和校验（分数请写成小数，如 1/10h→0.1h）")
        return s
    s = round(sum(nums), 4)
    if abs(s - t) > 0.011:
        msg = (f"分段之和 {s:g} ≠ 总长 {t:g}（{chain.get('side')}：{' + '.join(map(str, vals))}）。"
               "请回到图片逐个核对标注，必要时用 zoom 放大；确认原图如此时填写 chain.sum_note 说明")
        if chain.get("sum_note"):
            rep.warn(where, msg + f"；已说明：{chain['sum_note']}")
        else:
            rep.err(where, msg)
    return s


def check_record(rec, task, cfg, rep, ids):
    rid = rec.get("id", "?")
    where = rid
    if not isinstance(rec.get("id"), str) or not rec["id"].startswith(task["id"] + "-"):
        rep.err(where, f"id 必须以 “{task['id']}-” 开头，如 {task['id']}-001")
    elif rid in ids:
        rep.err(where, "id 重复")
    ids.add(rid)

    rtype = rec.get("type")
    allowed = RECORD_TYPES[task["kind"]]
    if rtype not in allowed:
        rep.err(where, f"type 必须是 {sorted(allowed)} 之一（本任务 kind={task['kind']}）")
        return

    owned = owned_pages(task)
    page = rec.get("page")
    if not isinstance(page, int) or page not in owned:
        rep.err(where, f"page 必须是归属页（{page_label(task)}）中的一页：记录起始的 PDF 页码，"
                       "不能是上下文页")
    pp = rec.get("printed_page")
    if isinstance(page, int) and pp is not None and page > cfg["printed_page_offset"]:
        if pp != page - cfg["printed_page_offset"]:
            rep.warn(where, f"printed_page {pp} 与 PDF 页 {page} 不符（应为 "
                            f"{page - cfg['printed_page_offset']}）")

    if rec.get("confidence") not in CONFIDENCE:
        rep.err(where, "confidence 必须是 high / medium / low")
    unc = rec.get("uncertain")
    if not isinstance(unc, list):
        rep.err(where, "uncertain 必须是数组（没有不确定项就写 []）")
    elif rec.get("confidence") == "low" and not unc:
        rep.err(where, "confidence 为 low 时 uncertain 里必须写明哪里看不清")

    if rtype == "clause":
        if need(rec, rep, where, ["clause", "quote", "level", "topics"]):
            c = str(rec["clause"])
            if not CLAUSE_NO.match(c):
                rep.err(where, f"clause “{c}” 格式不对，应为 4.6.5 / C.2.1 这样的条款号")
            elif task["kind"] in ("text", "sign") and not owned_clause(c, task["owns"]):
                rep.err(where, f"条款 {c} 不属于本任务（owns={task['owns']}），请删除")
            if rec["level"] not in LEVELS:
                rep.err(where, f"level 必须是 {sorted(LEVELS)} 之一")
            bad = set(rec["topics"]) - TOPICS
            if bad:
                rep.err(where, f"topics 含未定义的值 {sorted(bad)}，可选：{sorted(TOPICS)}")
            if len(rec["quote"]) < 6:
                rep.warn(where, "quote 太短，应完整照录整条原文")
    elif rtype == "table":
        if need(rec, rep, where, ["number", "title", "header", "rows"]):
            if not re.match(r"^表\s?([A-J]\.)?\d+$", str(rec["number"])):
                rep.err(where, "table.number 应为 “表3” / “表A.1” 这样的格式")
            if not isinstance(rec["rows"], list) or not all(isinstance(r, list) for r in rec["rows"]):
                rep.err(where, "rows 必须是二维数组，每格一个字符串")
            else:
                widths = {len(r) for r in rec["rows"]}
                if len(widths) > 1 or (widths and widths.pop() != len(rec["header"])):
                    rep.warn(where, "各行列数与表头不一致：合并单元格请重复填写，并在 notes 说明")
    elif rtype == "figure":
        if need(rec, rep, where, ["number", "caption", "description"]):
            if not FIGURE_NO.match(str(rec["number"])):
                rep.err(where, "figure.number 应为 “图205” / “图271c” / “图H.1” 这样的格式")
        if task["kind"] == "sign":
            codes = rec.get("signs") or []
            if not codes or any(c not in task.get("signs", []) for c in codes):
                rep.err(where, f"sign 任务的 figure 必须在 signs 里写明属于哪个标志：{task.get('signs')}")
    elif rtype == "drawing":
        if need(rec, rep, where, ["figure", "caption", "unit"]):
            if not DRAWING_NO.match(str(rec["figure"])):
                rep.err(where, "drawing.figure 应为 “E.169” 这样的格式（分图写在 sub 里）")
            if rec["unit"] not in UNITS:
                rep.err(where, f"unit 必须是 {sorted(UNITS)} 之一")
        chains = rec.get("chains") or []
        dims = rec.get("dims") or []
        if not chains and not dims:
            rep.err(where, "drawing 必须至少有 chains 或 dims 之一（把图上所有尺寸标注抄下来）")
        outline = rec.get("outline") or {}
        width, height = num(outline.get("width") or ""), num(outline.get("height") or "")
        unc_text = "".join(rec.get("uncertain") or [])
        if rec.get("unit") == "h" and outline.get("shape") == "rect":
            for key in ("width", "height"):
                if outline.get(key) in (None, "") and "总长" not in unc_text:
                    rep.err(where, f"outline.{key} 为空：矩形版面的外侧通常有总长标注（如上方 9h、左侧 7.7h），"
                                   "请找到并填写，同时填进对应链的 total；确实没有总长标注时，"
                                   "在 uncertain 写“无总长标注”")
        for i, ch in enumerate(chains):
            w = f"{where}.chains[{i}]"
            s = check_chain(ch, rep, w, rec.get("unit"))
            side = ch.get("side")
            limit = width if side in ("top", "bottom", "inner-h") else height
            if s is not None and limit and s > limit + 0.011 and not ch.get("sum_note"):
                rep.err(w, f"这条链各段之和 {s:g} 超过了版面{'宽度' if limit == width else '高度'} {limit:g}，"
                           "不可能成立。多半是添加了图上没有的段（例如不存在的 0.1h）：请数尺寸线上的刻度，"
                           "段数 = 刻度数 − 1，每一段都必须对应图上一个标注")
        for i, d in enumerate(dims):
            if not isinstance(d, dict) or not d.get("label") or d.get("value") in (None, ""):
                rep.err(f"{where}.dims[{i}]", "dims 每项必须有 label 和 value")
            elif "°" in str(d.get("value")) and not d.get("where"):
                rep.err(f"{where}.dims[{i}]", "角度必须写明 where（标在图上哪个位置），只抄图上印着的角度")
        for code in rec.get("sign_codes") or []:
            if not SIGN_CODE.match(code):
                rep.warn(where, f"sign_codes 中 “{code}” 不像标志编号（如 路3、禁39、警1-1）")
    elif rtype == "drawing_entry":
        if need(rec, rep, where, ["figure", "caption", "pages", "unit"]):
            if not DRAWING_NO.match(str(rec["figure"])):
                rep.err(where, "figure 应为 “E.169” 这样的格式")
            if rec["unit"] not in UNITS:
                rep.err(where, f"unit 必须是 {sorted(UNITS)} 之一")
            pages = rec["pages"]
            last = max(owned_pages(task)) + cfg["context_pages_after"]
            if not isinstance(pages, list) or not all(isinstance(x, int) for x in pages):
                rep.err(where, "pages 必须是整数数组：这个图例出现的全部 PDF 页（含带“续”的页）")
            elif pages != sorted(set(pages)) or pages[0] != page or pages[-1] > last:
                rep.err(where, f"pages 必须从 page 开始、升序不重复，最多延续到上下文页 {last}")
        if not isinstance(rec.get("subs"), list):
            rep.err(where, "subs 必须是数组：分图字母如 [\"a\",\"b\"]，没有分图写 []")
        if not isinstance(rec.get("sign_codes"), list):
            rep.err(where, "sign_codes 必须是数组：图题里的标志编号，没有写 []")
        else:
            for code in rec["sign_codes"]:
                if not SIGN_CODE.match(code):
                    rep.err(where, f"sign_codes 中 “{code}” 格式不对，应为 路3 这样的编号")
    elif rtype == "clause_entry":
        if need(rec, rep, where, ["clause"]):
            c = str(rec["clause"])
            if not CLAUSE_NO.match(c):
                rep.err(where, f"clause “{c}” 格式不对，应为 8.5.10 这样的条款号")
            elif not owned_clause(c, task["owns"]):
                rep.err(where, f"条款 {c} 不属于本任务（owns={task['owns']}）")
    elif rtype == "figure_entry":
        if need(rec, rep, where, ["number", "caption"]):
            if not BODY_FIGURE_NO.match(str(rec["number"])):
                rep.err(where, "figure_entry.number 应为 “图254” 这样的格式，分图字母写进 subs")
        if not isinstance(rec.get("subs"), list):
            rep.err(where, "subs 必须是数组：分图字母，没有分图写 []")
        if not isinstance(rec.get("sign_codes"), list):
            rep.err(where, "sign_codes 必须是数组：图题和分图题里的标志编号，没有写 []")
    elif rtype == "usage":
        if need(rec, rep, where, ["sign_code", "fit", "reason"]):
            if rec["sign_code"] not in task.get("signs", []):
                rep.err(where, f"sign_code 必须是本任务的标志之一：{task.get('signs')}")
            fit = rec["fit"]
            tpl = rec.get("template")
            if fit not in FITS:
                rep.err(where, f"fit 必须是 {sorted(FITS)} 之一")
            elif fit in ("exact", "partial"):
                if tpl not in load_template_ids():
                    rep.err(where, "fit 为 exact / partial 时，template 必须是 templates.json 里的 id")
            elif tpl is not None:
                rep.err(where, "fit 为 new / none 时，template 写 null")
            if fit == "new" and rec.get("proposed_workspace") not in WORKSPACES:
                rep.err(where, f"fit 为 new 时，proposed_workspace 必须是 {sorted(WORKSPACES)} 之一")
    elif rtype == "sign":
        if need(rec, rep, where, ["name"]):
            code = rec.get("code")
            if code is not None and not SIGN_CODE.match(code):
                rep.err(where, f"code “{code}” 格式不对，应为 路64 / 警1-1，没有编号写 null")
            if not rec.get("clause") and not rec.get("figure"):
                rep.err(where, "sign 至少要有 clause 或 figure 之一")


def check_task(task, cfg):
    rep = Report(task["id"])
    path = os.path.join(OUT, f"{task['id']}.json")
    if not os.path.exists(path):
        return None
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
    except (json.JSONDecodeError, UnicodeDecodeError) as e:
        rep.err("文件", f"不是合法的 UTF-8 JSON：{e}")
        return rep, None
    if not isinstance(data, dict):
        rep.err("文件", "顶层必须是对象 {task, page_log, records}")
        return rep, None
    if data.get("task") != task["id"]:
        rep.err("文件", f"task 字段必须是 “{task['id']}”")
    records = data.get("records")
    log = data.get("page_log")
    if not isinstance(records, list):
        rep.err("文件", "records 必须是数组")
        records = []
    if not isinstance(log, list):
        rep.err("文件", "page_log 必须是数组")
        log = []

    owned = owned_pages(task)
    seen = {}
    for i, entry in enumerate(log):
        w = f"page_log[{i}]"
        if not isinstance(entry, dict):
            rep.err(w, "必须是对象")
            continue
        p = entry.get("page")
        if not isinstance(p, int):
            rep.err(w, "page 必须是整数")
            continue
        seen[p] = entry
        if entry.get("kind") not in PAGE_KINDS:
            rep.err(w, f"kind 必须是 {sorted(PAGE_KINDS)} 之一")
        if not entry.get("summary"):
            rep.err(w, "summary 不能为空（一句话说明这页有什么）")
    missing = [p for p in owned if p not in seen]
    if missing:
        rep.err("page_log", f"缺少归属页 {missing}：每个归属页都要写一条，空白页也要写")

    ids = set()
    for rec in records:
        if not isinstance(rec, dict):
            rep.err("records", "每条记录必须是对象")
            continue
        check_record(rec, task, cfg, rep, ids)

    for p, entry in seen.items():
        for rid in entry.get("record_ids") or []:
            if rid not in ids:
                rep.warn(f"page_log[{p}]", f"record_ids 引用了不存在的记录 {rid}")
        if p in owned and entry.get("kind") not in ("blank", "continuation", "glyphs") \
                and not entry.get("record_ids"):
            rep.warn(f"page_log[{p}]", "该页有内容但没有关联任何记录，确认是否漏抽")
    if not records:
        rep.err("records", "没有任何记录")
    if task["kind"] == "sign":
        check_sign_coverage(task, records, rep)
    return rep, records


def check_sign_coverage(task, records, rep):
    """sign 任务：每个标志恰好一条 usage，至少一条引用它的 drawing。"""
    recs = [r for r in records if isinstance(r, dict)]
    for code in task.get("signs", []):
        usages = [r for r in recs if r.get("type") == "usage" and r.get("sign_code") == code]
        if len(usages) != 1:
            rep.err(code, f"{code} 需要恰好一条 usage 记录（现有 {len(usages)} 条）")
        drawings = [r for r in recs if r.get("type") == "drawing" and code in (r.get("sign_codes") or [])]
        if not drawings and code not in task.get("missing_drawings", []):
            rep.err(code, f"没有任何 drawing 记录的 sign_codes 包含 {code}：制作图例页上对应的图例都要提取")


def check_examples(cfg, by_id):
    """样例文件只有 records（没有 page_log），记录 id 以 EX- 开头，按 sign 任务的规则逐条校验。"""
    folder = os.path.join(WF, "examples")
    bad = 0
    for name in sorted(os.listdir(folder)):
        if not name.endswith(".json"):
            continue
        with open(os.path.join(folder, name), encoding="utf-8") as f:
            data = json.load(f)
        for rec in data.get("records", []):
            rep = Report(name)
            page = rec.get("page") if isinstance(rec.get("page"), int) else 0
            task = {"id": "EX", "kind": "sign", "pages": [page, page], "page_set": [page],
                    "owns": ["*"], "signs": rec.get("sign_codes") or []}
            check_record(rec, task, cfg, rep, set())
            for line in rep.errors + rep.warnings:
                print(f"{name}: {line}")
            bad += bool(rep.errors)
        print(f"{name}: {len(data.get('records', []))} 条记录")
    return 1 if bad else 0


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    ap.add_argument("task", nargs="?", help="任务 ID")
    ap.add_argument("--all", action="store_true", help="校验全部并打印进度表")
    ap.add_argument("--examples", action="store_true", help="校验 docs/gb5768/examples/ 里的样例记录")
    args = ap.parse_args()
    cfg = load_cfg()
    by_id = {t["id"]: t for t in cfg["tasks"]}

    if args.examples:
        sys.exit(check_examples(cfg, by_id))

    if not args.all:
        if args.task not in by_id:
            sys.exit(f"未知任务 {args.task}；可用 --all 查看全部")
        res = check_task(by_id[args.task], cfg)
        if res is None:
            sys.exit(f"还没有输出文件 docs/gb5768/output/{args.task}.json")
        rep, records = res
        for line in rep.errors + rep.warnings:
            print(line)
        n = len(records or [])
        print(f"\n{args.task}: {n} 条记录，{len(rep.errors)} 个错误，{len(rep.warnings)} 个警告")
        print("通过" if not rep.errors else "未通过：请修改后重新运行本命令")
        sys.exit(1 if rep.errors else 0)

    print("| 任务 | P | 页 | 状态 | 记录 | 低置信 | 错误 | 警告 |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- |")
    failed = 0
    totals = {"todo": 0, "pass": 0, "fail": 0}
    for t in cfg["tasks"]:
        res = check_task(t, cfg)
        pages = page_label(t)
        if len(pages) > 15:
            pages = pages[:13] + "…"
        if res is None:
            totals["todo"] += 1
            print(f"| {t['id']} | {t['priority']} | {pages} | 待做 | | | | |")
            continue
        rep, records = res
        records = records or []
        low = sum(1 for r in records if isinstance(r, dict) and r.get("confidence") == "low")
        state = "通过" if not rep.errors else "未通过"
        totals["pass" if not rep.errors else "fail"] += 1
        failed += bool(rep.errors)
        print(f"| {t['id']} | {t['priority']} | {pages} | {state} | {len(records)} | {low} | "
              f"{len(rep.errors)} | {len(rep.warnings)} |")
    print(f"\n通过 {totals['pass']}，未通过 {totals['fail']}，待做 {totals['todo']}，"
          f"共 {len(cfg['tasks'])}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
