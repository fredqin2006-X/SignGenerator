# 维护指南

这份文档写给接手维护道路标牌生成器的开发者，说明代码组织方式、常见修改的落点，以及提交前要做的检查。使用说明见 [运行前阅读/zh_CN/README.md](./运行前阅读/zh_CN/README.md)。

## 1. 技术栈

- Next.js 16（App Router，`output: 'export'` 纯静态导出，构建使用 webpack）
- React 19，开启 React Compiler（`babel-plugin-react-compiler`）
- TypeScript 5、Tailwind CSS 4、Radix UI
- `@pdf-lib/fontkit`：在浏览器中读取字体，把文字转成 SVG 路径。导出的 SVG 不依赖任何字体文件。
- 包管理器为 pnpm（通过 `corepack pnpm` 调用），Node.js 版本不低于 20.9

所有标牌都在浏览器里渲染。`server.mjs` 只用于离线包，负责提供 `out/` 下的静态文件。

## 2. 目录结构

```
src/app/
  [tab]/                 页面入口。/signs、/free-mode 等旧网址都进同一个编辑器，只是打开时的分类筛选不同
    TabPage.tsx          校验网址里的分类，渲染 EditorShell
    tab-meta.json        各分类网址与页面标题
    *Settings.tsx        旧版模板的专用设置面板（交叉路口、环岛、十字路口、地点距离、自由排版等）
    SignThumbnail.tsx    缩略图（可延迟到滚动可见时才渲染）
  editor/                编辑器界面
    EditorShell.tsx      顶栏 + 我的标志 | 画布 | 设置，快捷键、导入导出、删除确认
    MySigns.tsx          左栏：分类筛选、搜索、拖动排序、⋯ 菜单
    TemplatePicker.tsx   模板库对话框（按分类浏览、搜索名称 / 国标编号 / 别名）
    Canvas.tsx           画布：适合窗口、缩放平移、背景、SVG / PNG / 复制导出、测量工具
    Inspector.tsx        右栏：名称、国标出处，按模板分派设置面板
    SpecSettings.tsx     新模板的设置表单（按字段描述自动生成）
    OffscreenRenderer.tsx  批量导出时在屏幕外渲染标志
  gb/                    按国标新增的模板（“新模板”）
    kit.tsx              作图工具包：以字高 h 为单位的边框、文字、箭头、编号牌
    types.ts             SpecDefinition / FieldSpec
    registry.ts          模板注册表，prefillRoutes（新建时预填编号牌）
    normalize.ts         按字段描述规范化配置
    signs/<分组>/*.tsx    每个文件一个国标标志
  generators/            旧版模板的 SVG 生成器
    generator.tsx        模板 → 生成器的分发（新模板走 gb 注册表），以及下载文件名 signFilename
    svg-text.tsx         文字转路径（OutlinedText）
    intersection/ sign/ exit/ interchange/ ...
  lib/
    types.ts             Sign 数据模型
    sign-model.ts        默认值与数据规范化（normalizeSign 等）
    catalog.ts           全部模板的目录：分类、名称、国标编号、搜索别名
    export.ts            SVG 序列化、PNG 栅格化、无压缩 ZIP
    sign-display.ts      列表里的标题
  state/
    use-workspace.ts     工作区状态：增删改、撤销重做、导入、引用同步
    workspace-storage.ts localStorage 读写与首次打开的示例数据
  gallery/               /gallery 模板图库，用默认值渲染全部模板，供核对版式
  fonts/                 字体文件与静态字体路由（/fonts/a 等）
server.mjs               离线包使用的静态服务器
tests/server.test.mjs    离线服务器测试（需要先 build）
scripts/                 rebuild.ps1 / clean.ps1；gb5768/ 为国标提取脚本
docs/gb5768/             GB 5768.2 国标提取结果（条款、图、制作图例尺寸链），见其中 README.md
```

## 3. 常用命令

```powershell
corepack pnpm install --frozen-lockfile   # 安装依赖
corepack pnpm dev                         # 开发服务器 http://localhost:3000
corepack pnpm lint                        # ESLint（单行最长 100 字符，import 顺序有要求）
npx tsc --noEmit -p .                     # 类型检查
corepack pnpm build                       # 静态导出到 out/
corepack pnpm test                        # 离线服务器测试，依赖 out/
node server.mjs --open                    # 以离线方式运行 out/
```

import 顺序的告警可以用 `npx eslint --fix <路径>` 自动修正。

## 4. 数据流

1. 每块标牌是一个 `Sign` 对象（`lib/types.ts`）。旧版模板的配置放在 `Sign` 的各个字段和 `intersectionConfig`、`freeConfig` 等子对象里；新模板（`gb-*`）的配置统一放在 `specConfig`。
2. `state/use-workspace.ts` 持有全部标牌和当前选中项。所有修改都经过 reducer 的 `apply`，因此都能撤销；同一处的连续修改（如连续打字）在 0.8 秒内合并成一步。每次修改会经过 `normalizeUpdatedSign`，然后写入 localStorage。
3. `EditorShell` 把选中的标牌交给 `Canvas`（预览）和 `Inspector`（设置）。设置面板只调用 `onChange(partialSign)`。
4. `generator.tsx` 的 `SignSvg` 先查新模板注册表，找到就调用定义里的 `Render`，否则按 `sign.template` 分发到旧版生成器。
5. 生成器是纯函数组件：输入 `sign` 和 `roadSignList`，输出一个带 `role="img"` 的 `<svg>`。导出用 `lib/export.ts` 的 `serializeSvg`，会补上 `xmlns` 和按 viewBox 计算的固有尺寸。

`roadSignList` 是所有道路名称标识（编号牌、路名牌）。其他标牌按 id 引用它们，所以编号牌改了，引用处会跟着变。删除被引用的编号牌时编辑器会先提示。

## 5. 新增一种标牌模板

新增模板一律写成“新模板”，不需要改数据模型、存储或界面：

1. 在 `src/app/gb/signs/<分组>/` 下新建一个文件，导出一个 `SpecDefinition`：
   - `template`：以 `gb-` 开头的唯一名称；`label`、`category`（分类）、`gb`（国标编号、图号、制作图例、条款）、`keywords`（搜索别名）。
   - `plate`：底色取色板里的哪种颜色；需要用户选底色时用 `plateField` 指向配置里的字段。
   - `defaults` 和 `fields`：字段类型有 text、number、select、segmented、toggle、route（引用编号牌）、list、group。设置面板由 `editor/SpecSettings.tsx` 按字段自动生成，存储数据由 `gb/normalize.ts` 按字段规范化，旧数据缺字段时自动补默认值。
   - `Render`：用 `gb/kit.tsx` 作图，尺寸以字高 h 为单位，注释写明出自哪张制作图例。范例见 `gb/signs/exit-countdown.tsx`。
2. 把定义加到该分组 `index.ts` 的数组里。数组顺序就是模板库里同一分类内的顺序（模板库按国标编号排序）。
3. 打开 `/gallery?only=<template>` 核对版式，`&config=<URL 编码的 JSON>` 可覆盖配置检查其他选项。

只有确实需要复杂的交互编辑器时（如交叉路口、自由排版），才按旧方式新增：改 `lib/types.ts` 的 `SignTemplate` 和 `Sign`、`sign-model.ts` 的 `isTemplateParam` / `normalizeSign`、`generators/` 和 `generator.tsx`、在 `editor/Inspector.tsx` 接入设置面板，并在 `lib/catalog.ts` 的 `LEGACY_ENTRIES` 里登记。

## 6. 交叉路口模块的设计规格

依据是 GB 5768.2-2022：8.3.2 节（图 205、图 206）、4.6.5 节（图 3），以及附录 E 的制作图例 E.167 d)、E.168（印刷页第 263 页，对应 PDF 第 275 页）。国标 PDF 放在项目根目录，已加入 `.gitignore`，不随仓库提交。

所有尺寸都以汉字字高 h 的倍数表示。代码里的 `U` 表示 1h 对应多少 viewBox 单位，三个模板都取 100。

**共用部分**（`sign-frame.tsx`、`label-stack.tsx`）

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 颜色 | 从统一色板取：`useSignColors()` 的 `plate`（底色）、`border`（边框、方位框）、`text`（文字、图形），红色横杠用 `resolve('red')`。不要在生成器里写死色值 | 标题栏色板 |
| 衬边 / 白边框 | 各 0.1h | 图 3 |
| 圆角半径 | 底板 0.4h，白边外沿 0.3h，白边内沿 0.2h | 图 3 |
| 方位框 | 0.9h 白色方块，贴在白边框内角，与边框连成一体 | 图 205、E.167 |
| 字格 | 每字 1h×1h，字间距 0.2h（`CellText`） | E.167、E.168 |
| 行间距 | 0.3h（编号牌与地名之间、多行之间） | E.168 |
| 编号牌高度 | 普通公路 1.2h，国家高速 2h，城市道路 1.3h | E.168、图 205c |

**交叉路口指路标志**（`intersection-guidance.tsx`，对应 E.167 d）

- 版面大小随内容变化。三个三字路名时版面为 16h×7h，与制作图例一致。
- 箭头：杆宽 0.36h，箭头半宽 0.6h，头长 1.1h，边线都是 45°。直行箭头尖距路口中心 2.7h，左右箭头尖在六边形外角外 1.5h（三字路名时为 3.6h）。
- 中心路名：0.7h 字，放在高 1.5h、白边 0.2h、斜边 45° 的六边形里。超过 6 个字时分两行，字高改为 0.4h。
- 间距：版面外缘到左右文字 0.7h；左右文字到箭头尖 0.3h；直行文字到箭头尖 0.5h；白边框到直行文字 0.5h；下方路段末端到白边框 0.6h。
- 封闭方向保留路段，箭头头部换成红色横杠。

**环岛图形式**（`roundabout-guidance.tsx`，对应 E.168 与图 206）

- 横向版面是 E.168：9h×7.7h，路口中心在 (4.5h, 4.2h)。方形版面是图 206：9h×8.3h，路口中心在 (4.5h, 4.6h)。
- 环：白环外径 0.8h，中心蓝岛半径 0.4h。出口道路宽 0.4h（编号集散道路；干线 0.5h，地方 0.3h），与环之间用 0.4h 圆角过渡，末端为 45° 尖头。进口道路下方是平头，环左下有一道表示行车方向的蓝色缺口（`slitPolygon`）。
- 出口道路尖端距中心：左右 3h，斜向 2h。斜向出口按 E.168 取 60°。同时有直行出口时改为 45°，否则直行和斜向只差 30°，会挤在一起。
- 标签位置：左右出口的标签放在道路下方 0.3h 处，中心距路口 2.6h；斜向标签放在尖端上方 0.3h；与白边框保持上下 0.3h、左右 0.1h 的距离。标签碰到图形或其他标签时会被推开（`placeLabels`），实在放不下才统一缩小字高。
- 直行标签放不下时版面加高，不缩小文字。GB 4.6.4 规定标志大小按字高和字数确定。

**十字路口图形式**（`crossroads-guidance.tsx`，对应路1 图 205 c) 与 E.167 c)）

- 紧凑版（无中心路名）为 12h×5h，与制作图例一致：横向箭头总宽 3h，竖向总高 2h，杆宽 0.4h，下端距外缘 0.5h。E.167 c) 纵向尺寸链印作 21h，按 5h 总高反推为 2.1h。
- 有中心路名时借用 E.167 d) 的燕尾箭头和 45° 六边形，路名横排入框。
- 地名字格 1h、字间距 0.2h、行距 0.3h，距离字格 0.5h；版面随内容扩展。
- 继续读取旧字段 `crossroadsConfig`（方位、中心路名、上 / 左 / 右三向条目、两侧竖排道路与距离），旧数据不需要迁移。

**其他旧模板的国标重画**

立交枢纽（`generators/interchange/`）和出入口（`generators/exit/`）的旧模板已改为参数化绘制，不再依赖 SVG 底图。共用图元分别在 `interchange/_gb-shared.tsx`（方位框、E.207 附着出口编号牌、曲线箭头）和 `exit/_gb-shared.tsx`（地名行、反白路名带、入口底行）。各模板对应的国标条目见 `lib/catalog.ts` 的 `LEGACY_ENTRIES`；分向指路标志和普通道路出口方向没有直接图例，标了 `approximate: true`，界面显示“参照 路N”。

这些旧模板只拿到 `sign`，道路编号牌按工作区同步到 `leftRoute*` / `rightRoute*` 等字段的快照绘制（同步逻辑在 `state/use-workspace.ts`）。旧模板的出口编号是一个字符串，数字后可跟最多 3 位字母后缀（`cleanExitNumber`、`splitExitNumber`，在 `generators/generator.tsx`），附着牌在两三位字母时用 E.207 的 300 cm 宽版。出口距离 `exitDistance` 最多 4 位、可带一位小数，单位在 `exitDistanceUnit`（缺省 km，旧数据自动补上）。

**合并的模板**：同一版面的有预告 / 无预告模板只保留一个可新建。`lib/catalog.ts` 里给被合并的旧模板标 `mergedInto`，`pickableCatalog()` 把它们从模板库里去掉；生成器和设置面板保留，旧数据照常显示、编辑，`editor/Inspector.tsx` 会提示并入了哪个模板。目前：`standard-exit-sign` → `gb-exit-preview`（距离选“无”即路43），`urban-expressway-exit-preview` → `gb-exit-preview-unnumbered`。不要删掉被合并模板的生成器，否则旧数据无法显示。

## 7. 编辑器与预览画布

- **画布**（`editor/Canvas.tsx`）的视图状态是 `{ scale, x, y }`，`scale = 1` 表示“适合窗口”（SVG 按 `xMidYMid meet` 撑满画布内边距）。切换标牌时组件按 id 重新挂载，视图自动回到适合窗口。
- `view` 用于渲染，`viewRef` 始终保存最新值。滚轮和拖动读写 `viewRef`，快速连续触发也不会读到过期状态。不要改回 `setState(current => ...)` 再在外面改 ref 的写法，原来拖动失效就是这个原因。
- 滚轮缩放以光标为中心，范围 `MIN_SCALE`–`MAX_SCALE`（0.25–12）；左键或中键拖动平移；双击画布回到适合窗口。
- 调试工具：浏览器控制台输入 `position` 显示光标处的牌面坐标；输入 `px` 打开像素测量（按住 Shift 锁定水平或垂直）。
- **快捷键**在 `EditorShell` 里统一处理，焦点在输入框或有对话框、菜单打开时不生效。列表见界面“⋯ → 键盘快捷键”。
- **导出**：单个标牌从画布 DOM 序列化；批量 ZIP 由 `OffscreenRenderer` 在屏幕外渲染后读取，渲染失败的标牌会跳过并提示。PNG 通过 `<img>` + Canvas 栅格化，文字已经是路径，不依赖字体。

## 8. 字体

字体文件位于 `src/app/fonts/files/`，通过 `fonts/[font]/route.ts` 在构建时静态导出为 `/fonts/han`、`/fonts/a`、`/fonts/b`、`/fonts/c`。`tests/server.test.mjs` 会校验离线包中的字体与源文件逐字节一致。

启动时只加载交通标志字体 A、B、C（`fonts/loadFontBuffers.ts` 的 `STARTUP_FONTS`）。思源黑体（`han`，约 17 MB）目前没有标志使用，仍随离线包提供，但不预先下载；如果以后有生成器要用，需要先把它加回 `STARTUP_FONTS`。

`OutlinedText` 和 `gb/kit.tsx` 的 `Han` 遇到字体中没有的字符会抛出错误，预览区显示错误信息。添加生僻地名时，需要先确认字体包含这些字。

## 9. 本地存储与数据兼容

- 存储键为 `expressway-sign-generator:workspace`，版本号为 `WORKSPACE_STORAGE_VERSION = 1`。v0.2 沿用同一格式，v0.1 保存的数据可以直接打开。
- 给 `Sign` 或某个配置新增字段时，在 `normalizeSign` / `normalize*Config` 里补默认值；新模板的字段由 `normalizeSpecConfig` 自动补齐。
- 读取失败（数据损坏或版本不对）时，编辑器会暂停自动保存并提示用户下载原始数据，不会覆盖。不要轻易提高版本号。
- 用户可以删光所有标牌；只有本地完全没有数据时才会生成示例标牌。
- “导出 JSON”的文件格式与 localStorage 中的相同，导入时也接受只含标牌数组的 JSON。追加导入时，和现有标牌 id 冲突的会换新 id，并同步改掉导入数据内部的引用。

## 10. 构建与发布

- **在线版**：推送到 `main` 分支后，`.github/workflows/deploy-pages.yml` 会构建并部署到 GitHub Pages。工作流会设置 `NEXT_PUBLIC_BASE_PATH`，静态资源地址需要用 `lib/public-url.ts` 的 `publicUrl()` 生成，不要写死以 `/` 开头的路径。
- **离线包**：运行 `重新构建.bat`，它会依次执行 install、lint、build 和离线服务器测试，最后执行 `clean.ps1 -RemoveDependencies`。**这一步会删除 `node_modules`**，之后继续开发需要重新安装依赖。发布时至少打包 `out/`、`server.mjs` 和 `一键启动.bat`。
- `out/`、`.next/` 和 `node_modules/` 已在 `.gitignore` 中排除。

## 11. 提交前检查清单

1. `corepack pnpm lint` 和 `npx tsc --noEmit -p .` 均无报错。
2. 打开 `/gallery`（或 `?set=gb` / `?set=legacy`）确认没有“渲染失败”，再在 `corepack pnpm dev` 中逐个打开受影响的标牌，至少检查：
   - 默认示例数据；
   - 长名称（会触发缩小或换行）；
   - 引用编号牌的情况；
   - 环岛的方形和宽版两种版式，以及交叉路口的封闭方向（如有改动）。
3. 下载 SVG，用浏览器单独打开，确认没有依赖页面样式或字体。
4. 改动构建、字体或服务器相关代码时，运行 `corepack pnpm build && corepack pnpm test`。

## 12. 已知问题

- `CONTRIBUTION.md` 指向的 `docs/en_US/CONTRIBUTION.md` 不存在。
- 设施类标志（服务区、停车区、电话、ETC 等）中的图形符号是简化的几何图形，不是国标图形符号的精确复刻。
- 仓库中的文本文件使用 LF 换行，Windows 上的 Git 会提示 LF/CRLF 转换。如需统一，可以添加 `.gitattributes`（例如 `* text=auto eol=lf`）。
