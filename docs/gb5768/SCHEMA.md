# 输出格式

每个任务输出一个文件 `docs/gb5768/output/<任务ID>.json`，UTF-8 编码，结构如下：

```json
{
  "task": "T02",
  "page_log": [ ... ],
  "records": [ ... ]
}
```

写完后运行 `python scripts/gb5768/check.py <任务ID>`，直到没有 ERROR 为止。

## page_log：逐页记录

每个**归属页**必须有一条，空白页也要写。上下文页可写可不写。

```json
{"page": 17, "kind": "mixed", "summary": "4.5.4–4.5.8 字高规定，表5、表6；4.6.1 开头",
 "record_ids": ["T02-004", "T02-005", "T02-006"]}
```

| 字段 | 说明 |
| --- | --- |
| page | PDF 页码（整数） |
| kind | `text` 正文 / `table` 表格 / `figure` 示例图 / `drawing` 制作图例 / `mixed` 混合 / `blank` 空白 / `continuation` 只有上一任务内容的续页 / `glyphs` 字形样张 / `index` 索引 |
| summary | 一句话说明这页有什么，30 字以内 |
| record_ids | 从这一页起始或延续到这一页的记录 id |

## 所有记录共有的字段

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| id | 是 | `<任务ID>-<三位序号>`，如 `T02-001`，按出现顺序编号 |
| type | 是 | `clause` / `table` / `figure` / `drawing` / `sign`，哪些类型可用取决于任务 kind |
| page | 是 | 记录**起始**的 PDF 页码，必须在归属页范围内 |
| printed_page | 否 | 页脚印刷页码，等于 PDF 页码 − 12 |
| confidence | 是 | `high` 全部看清 / `medium` 个别字不确定 / `low` 有数值看不清 |
| uncertain | 是 | 数组，逐项写明哪里看不清、怎么猜的；没有就写 `[]` |
| notes | 否 | 补充说明，例如“该条在第 18 页续完” |
| amendment | 否 | 只用于修改单任务（T04）：写 `"第1号修改单"`。带此字段的记录会替换正文中同号的条款、表、图 |

## clause：条款（kind = text）

一个编号条款一条记录，取最深一级编号（如 `4.6.5`，不要再拆 a）b）c））。列项 a）b）c）放在同一条 quote 里。

```json
{
  "id": "T02-005", "type": "clause", "page": 17, "printed_page": 5,
  "clause": "4.5.5",
  "title": null,
  "quote": "指路标志汉字的间隔、行距等宜符合表 6 的规定。",
  "level": "宜",
  "topics": ["spacing"],
  "signs": [],
  "refs": ["表6"],
  "confidence": "high", "uncertain": []
}
```

| 字段 | 说明 |
| --- | --- |
| clause | 条款号，如 `4.6.5`、`8.3.2`、`C.2.1`；前言、引言写 `前言` / `引言` |
| title | 条款标题（有就写，如 `尺寸`），没有写 `null` |
| quote | **逐字照录**原文，包括列项、注、括号里的数值。不改写、不概括、不翻译 |
| level | 这条最强的规范用语：`应` `不应` `宜` `不宜` `可` `不可` `必须`；纯说明性文字写 `信息` |
| topics | 从下表选一个或多个 |
| signs | 条文提到的标志编号，如 `["路1", "路2"]`，没有写 `[]` |
| refs | 条文引用的图、表、条款，如 `["图205", "表3", "4.6.5"]` |

topics 可选值：

| 值 | 含义 | 值 | 含义 |
| --- | --- | --- | --- |
| color | 颜色 | arrow | 箭头 |
| shape | 形状 | route-shield | 道路编号牌、编号标志 |
| size | 版面/外形尺寸 | symbol | 图形符号 |
| char-height | 字高 | font | 字体 |
| spacing | 字间距、行距、边距 | info | 信息选取、信息数量、信息排列 |
| layout | 版面布局、元素位置 | placement | 设置位置、设置距离、安装 |
| border | 边框、衬边、圆角 | material | 材料、反光、照明、制作工艺 |
| other | 其他 | | |

## table：表格（kind = text）

```json
{
  "id": "T02-006", "type": "table", "page": 17, "printed_page": 5,
  "number": "表6", "title": "文字的间隔、行距等", "unit": null, "clause": "4.5.5",
  "header": ["文字设置", "与汉字高度(h)关系"],
  "rows": [["字间隔", "1/10h 以上"], ["笔划粗", "1/14h～1/10h"],
           ["字行距", "1/5h～1/3h"], ["距标志边缘最小距离", "2/5h"]],
  "footnotes": [],
  "confidence": "high", "uncertain": []
}
```

- number 照抄表号：正文是 `表3`，附录是 `表A.1`、`表C.1`。
- 每格一个字符串，**原样照抄**，包括 `～`、括号、`—`（表示无）。分数写成 `1/10h`。
- 合并单元格：在它覆盖的每一格里重复填写，并在 notes 里说明。
- 表头有多层时，把各层用 ` / ` 连起来，如 `"速度 km/h / 100～120"`。
- 表下的注写进 footnotes，每条一个字符串。

## figure：正文图、示例图（kind = text 或 drawing）

用于正文里的示例图、设置示例、尺寸代号图（如图 1–图 3），以及附录 G/H/I/J 的示例。

```json
{
  "id": "T02-010", "type": "figure", "page": 19, "printed_page": 7,
  "number": "图3", "sub": null, "caption": "（照抄图题）",
  "signs": [],
  "description": "说明图里画了什么：版面由哪几部分组成、几行、箭头朝向、编号牌位置、文字内容等。",
  "dims": [{"label": "衬边宽度", "value": "0.1h"}],
  "confidence": "medium", "uncertain": ["右下角圆角标注被线条遮挡"]
}
```

- number 写成 `图205`，分图字母写进 sub（如 `"c"`）。**一个分图一条记录**：图 1 有 a）～f）六个分图，就写六条。
- 图上有尺寸标注时，全部写进 dims（label 用图中或条文里的叫法，value 照抄数值和单位）。

## drawing：附录 E 制作图例（kind = drawing）

一个分图一条记录（E.169 有 a）b）两个分图，就写两条）。

```json
{
  "id": "T30-007", "type": "drawing", "page": 276, "printed_page": 264,
  "figure": "E.169", "sub": "a", "caption": "对应路3的制作图例",
  "sign_codes": ["路3"],
  "unit": "h",
  "size_variants": null,
  "outline": {"shape": "rect", "width": "5.6h", "height": "4.1h", "corner_radius": null},
  "chains": [
    {"side": "top", "total": "5.6h",
     "values": ["0.1h", "0.1h", "0.5h", "1h", "0.8h", "1h", "0.4h", "1h", "0.5h", "0.1h", "0.1h"]},
    {"side": "left", "total": "4.1h",
     "values": ["0.1h", "0.1h", "0.4h", "1h", "0.4h", "0.1h", "0.4h", "1h", "0.4h", "0.1h", "0.1h"]},
    {"side": "right", "total": null, "values": ["0.35h", "1.5h"],
     "note": "从白边框内沿量起：0.35h 后为直行箭头顶端，箭头高 1.5h"},
    {"side": "bottom", "total": null,
     "values": ["0.7h", "1h", "0.4h", "1h", "0.4h", "1.5h", "0.6h"],
     "note": "第二行：两个字格 → 向右箭头"}
  ],
  "dims": [],
  "elements": [
    "两行版面，行之间有一条白色分隔线",
    "第一行：左侧直行箭头（竖向），右侧两个汉字字格",
    "第二行：左侧两个汉字字格，右侧向右箭头（横向）"
  ],
  "colors": null,
  "confidence": "high",
  "uncertain": []
}
```

（上例为节选，完整写法见 `docs/gb5768/examples/drawing-E169.json`。数值以你看到的页面为准。）

| 字段 | 说明 |
| --- | --- |
| figure | `E.169` 格式，分图字母放 sub |
| caption | 照抄图题（如 `对应路3的制作图例`、`箭头的制作图例`） |
| sign_codes | 图题里的标志编号，如 `["路3"]`；图题写“对应路 9、路 18”就写两个；非标志图（箭头、地名信息等）写 `[]` |
| unit | 尺寸单位：标注带 h 写 `h`；带 a（箭头尺寸变量）写 `a`；图例用厘米标注写 `cm`；毫米写 `mm` |
| size_variants | cm 图例常给多档尺寸，如外径 `(120),100,(80),(60)`，按原样拆成数组 `["(120)","100","(80)","(60)"]`；没有写 `null` |
| outline | 外形：shape 取 `rect` / `circle` / `triangle` / `octagon` / `inverted-triangle` / `other`；width、height 照抄外侧总长标注；corner_radius 照抄标注。矩形版面没有总长标注时写 `null`，并在 uncertain 写“无总长标注” |
| chains | **尺寸链**：一排首尾相接的连续标注。每条链按顺序抄录每一段 |
| dims | 不成链的单个标注（箭头杆宽、半径、角度、单独的高度、编号牌的厘米尺寸等），每项 `{label, value, where}`；单位与 unit 不同时加 `"unit": "cm"` |
| elements | 用几句话描述版面元素和排列（几行、每行有什么、箭头方向、编号牌、分隔线） |
| colors | 图中或图注写明的颜色，如 `{"background": "蓝", "text": "白", "border": "白"}`；没写明就 `null` |

chains 的规则：

- `side`：`top` 上方、`bottom` 下方、`left` 左侧、`right` 右侧、`inner-h` 图内横向、`inner-v` 图内竖向。
- 一条链 = 一根连续的尺寸线。分开画的尺寸线是不同的链（或写进 dims），不能拼在一起。
- 顺序：横向链**从左到右**，竖向链**从上到下**。顺序决定元素位置，必须和刻度一一对应。
- `values`：段数 = 尺寸线上的刻度数 − 1。每段的标注照抄，带单位（`0.4h`）。看不清的段写 `"?"`，并在 uncertain 说明。
- 太窄的段（多为 0.1h），标注写在尺寸线外侧并用箭头指入，也算一段；**图上没有刻度的段不能加**。不是每条链两端都有 0.1h。
- h 单位的图里，不带 h 的数（如 `100(70)`，厘米）不能放进链，写进 dims。
- `total`：这条链外侧有总长标注（如上方的 `5.6h`、左侧的 `4.1h`）就写上，没有写 `null`。
- 同一侧有两排链（例如 E.169 b) 下方有两排）：各写一条，用 `note` 说明是哪一排。
- 写了 total 时，check.py 会自动检查各段之和是否等于总长；没有 total 的链，各段之和也不能超过版面宽或高。不相等时**先回去重看**，常见原因是漏了或多加了一段 `0.1h`，或把 `0.4h` 看成 `0.1h`。用 zoom 放大后仍确认原图如此，再写 `"sum_note": "原图标注之和为 x，与总长不符"`。

## sign：标志总表（kind = index）

索引里每个条目一条记录。

```json
{"id": "T05-001", "type": "sign", "page": 368, "printed_page": 356,
 "name": "百米牌", "code": "路64", "clause": "9.4.5", "figure": "图287",
 "confidence": "high", "uncertain": []}
```

| 字段 | 说明 |
| --- | --- |
| name | 条目名称，括号里的编号不要放进来 |
| code | 括号里的编号，如 `路64`、`警1-1`；没有编号写 `null` |
| clause | 条款号，如 `9.4.5` |
| figure | 图号照抄，如 `图287`、`图271c`、`图119a)和b)` 写成 `图119a,b` |
