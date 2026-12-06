"""把 GB 5768.2 PDF 中某个提取任务的页面渲染成图片，供小模型阅读。

用法（在项目根目录运行）：
    python scripts/gb5768/prepare.py T30            渲染单个任务
    python scripts/gb5768/prepare.py T30 T31 T02    渲染多个任务
    python scripts/gb5768/prepare.py --priority 0   渲染某个优先级的全部任务
    python scripts/gb5768/prepare.py --all          渲染全部任务
    python scripts/gb5768/prepare.py zoom 276 0.3 0.1 0.7 0.4
        把第 276 页中 (x0,y0)-(x1,y1) 区域（0~1 的比例坐标，原点在左上角）
        以 400 dpi 渲染到 docs/gb5768/pages/zoom/，用于看清小字。

输出到 docs/gb5768/pages/<任务ID>/（已加入 .gitignore）：
    MANIFEST.md     本任务的页面清单、每页的角色、印刷页码
    pNNN.png        整页图（170 dpi；制作图例页 150 dpi）
    pNNN_top.png    制作图例页（drawing 任务的全部页、sign 任务中角色为“制作图例”的页）：
                    上半页 240 dpi（与下半页有 10% 重叠）
    pNNN_bot.png    同上，下半页 240 dpi
    pNNN.txt        PDF 文本层。只有汉字可信，数字/字母/标点是乱码，数值一律以图片为准。

依赖：PyMuPDF（pip install pymupdf）。
"""

import argparse
import glob
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
WF = os.path.join(ROOT, "docs", "gb5768")
PAGES = os.path.join(WF, "pages")

TEXT_DPI = 170
DRAWING_FULL_DPI = 150
DRAWING_HALF_DPI = 240
ZOOM_DPI = 400

TXT_HEADER = (
    "# PDF 文本层（仅供定位）。只有汉字可信；数字、字母、标点、单位是字体编码乱码，\n"
    "# 例如 “犌犅５７６８” 实为 “GB5768”，“!\"#$” 可能是数字。所有数值必须从图片读取。\n\n"
)


def load_tasks():
    with open(os.path.join(WF, "tasks.json"), encoding="utf-8") as f:
        return json.load(f)


def open_pdf(cfg, pdf_arg):
    try:
        import pymupdf
    except ImportError:
        sys.exit("缺少 PyMuPDF：请先运行 pip install pymupdf")
    path = pdf_arg
    if not path:
        hits = glob.glob(os.path.join(ROOT, cfg["pdf_glob"]))
        if not hits:
            sys.exit(f"项目根目录下找不到 {cfg['pdf_glob']}，请用 --pdf 指定 PDF 路径")
        path = hits[0]
    return pymupdf.open(path)


def printed(cfg, page):
    p = page - cfg["printed_page_offset"]
    return p if p >= 1 else None


ROLE_NAMES = {"clause": "条款", "figure": "正文示例图", "drawing": "制作图例"}


def task_page_plan(cfg, task, page_count):
    """返回 [(页码, 角色说明, 是否渲染高清半页)]。"""
    roles = task.get("page_roles") or {}
    if task.get("page_set"):
        plan = []
        for page in task["page_set"]:
            kinds = roles.get(str(page), [])
            label = "、".join(ROLE_NAMES.get(k, k) for k in kinds) or "归属页"
            plan.append((page, f"归属页：{label}", "drawing" in kinds))
        return plan
    a, b = task["pages"]
    last = min(b + cfg["context_pages_after"], page_count)
    drawing = task["kind"] == "drawing"
    return [(page, "归属页" if page <= b else "上下文页（只用于读完跨页内容，不要新起记录）", drawing)
            for page in range(a, last + 1)]


def render_task(doc, cfg, task, force):
    pymupdf = sys.modules["pymupdf"]
    out = os.path.join(PAGES, task["id"])
    os.makedirs(out, exist_ok=True)
    plan = task_page_plan(cfg, task, doc.page_count)
    rows = []
    for page, role, drawing in plan:
        pg = doc[page - 1]
        files = [f"p{page:03d}.png"]
        full = os.path.join(out, files[0])
        if force or not os.path.exists(full):
            pg.get_pixmap(dpi=DRAWING_FULL_DPI if drawing else TEXT_DPI).save(full)
        if drawing:
            r = pg.rect
            halves = {
                "top": pymupdf.Rect(r.x0, r.y0, r.x1, r.y0 + r.height * 0.55),
                "bot": pymupdf.Rect(r.x0, r.y0 + r.height * 0.45, r.x1, r.y1),
            }
            for name, clip in halves.items():
                fn = f"p{page:03d}_{name}.png"
                files.append(fn)
                path = os.path.join(out, fn)
                if force or not os.path.exists(path):
                    pg.get_pixmap(dpi=DRAWING_HALF_DPI, clip=clip).save(path)
        txt = os.path.join(out, f"p{page:03d}.txt")
        with open(txt, "w", encoding="utf-8") as f:
            f.write(TXT_HEADER + pg.get_text())
        files.append(f"p{page:03d}.txt")
        pp = printed(cfg, page)
        rows.append(f"| {page} | {pp if pp else '-'} | {role} | {', '.join(files)} |")

    owns = "、".join(task["owns"])
    own = [p for p, role, _ in plan if role.startswith("归属页")]
    ctx = [p for p, role, _ in plan if not role.startswith("归属页")]
    manifest = [
        f"# {task['id']} {task['title']}",
        "",
        f"- 类型（kind）：`{task['kind']}`　优先级：P{task['priority']}",
        f"- 归属页：PDF {', '.join(map(str, own))}；上下文页：{', '.join(map(str, ctx)) or '无'}",
        f"- 归属范围（owns）：{owns}",
        f"- 输出文件：`docs/gb5768/output/{task['id']}.json`",
    ]
    if task.get("signs"):
        manifest.append(f"- 本任务的标志：{'、'.join(task['signs'])}")
    if task.get("note"):
        manifest.append(f"- 特别说明：{task['note']}")
    manifest += [
        "",
        "| PDF 页 | 印刷页 | 角色 | 文件 |",
        "| --- | --- | --- | --- |",
        *rows,
        "",
        "看不清的小字：`python scripts/gb5768/prepare.py zoom <PDF页> x0 y0 x1 y1`"
        "（比例坐标 0~1，左上角为原点），输出在 `docs/gb5768/pages/zoom/`。",
        "",
    ]
    with open(os.path.join(out, "MANIFEST.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(manifest))
    print(f"{task['id']}: PDF {', '.join(str(p) for p, _, _ in plan)} -> {os.path.relpath(out, ROOT)}")


def zoom(doc, page, box):
    pymupdf = sys.modules["pymupdf"]
    x0, y0, x1, y1 = box
    if not (0 <= x0 < x1 <= 1 and 0 <= y0 < y1 <= 1):
        sys.exit("坐标必须是 0~1 的比例，并且 x0<x1、y0<y1")
    pg = doc[page - 1]
    r = pg.rect
    clip = pymupdf.Rect(r.x0 + r.width * x0, r.y0 + r.height * y0,
                        r.x0 + r.width * x1, r.y0 + r.height * y1)
    out = os.path.join(PAGES, "zoom")
    os.makedirs(out, exist_ok=True)
    name = f"p{page:03d}_{x0:.2f}_{y0:.2f}_{x1:.2f}_{y1:.2f}.png"
    pg.get_pixmap(dpi=ZOOM_DPI, clip=clip).save(os.path.join(out, name))
    print(os.path.relpath(os.path.join(out, name), ROOT))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    ap.add_argument("targets", nargs="*", help="任务 ID，或 zoom <页> x0 y0 x1 y1")
    ap.add_argument("--priority", type=int, help="渲染该优先级的全部任务")
    ap.add_argument("--all", action="store_true", help="渲染全部任务")
    ap.add_argument("--force", action="store_true", help="已有图片也重新渲染")
    ap.add_argument("--pdf", help="PDF 路径（默认在项目根目录查找）")
    args = ap.parse_args()

    cfg = load_tasks()
    doc = open_pdf(cfg, args.pdf)

    if args.targets and args.targets[0] == "zoom":
        if len(args.targets) != 6:
            sys.exit("用法：prepare.py zoom <PDF页> x0 y0 x1 y1")
        zoom(doc, int(args.targets[1]), [float(v) for v in args.targets[2:]])
        return

    by_id = {t["id"]: t for t in cfg["tasks"]}
    if args.all:
        tasks = cfg["tasks"]
    elif args.priority is not None:
        tasks = [t for t in cfg["tasks"] if t["priority"] == args.priority]
    else:
        unknown = [t for t in args.targets if t not in by_id]
        if unknown or not args.targets:
            sys.exit(f"未知任务：{unknown}" if unknown else "请指定任务 ID、--priority 或 --all")
        tasks = [by_id[t] for t in args.targets]
    for t in tasks:
        render_task(doc, cfg, t, args.force)


if __name__ == "__main__":
    main()
