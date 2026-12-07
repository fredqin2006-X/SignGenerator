# 维护报告

这份文档写给接手维护道路标牌生成器的开发者，说明项目的当前状态、代码组织、常见修改的落点和提交前的检查。使用说明见 [运行前阅读/zh_CN/README.md](./运行前阅读/zh_CN/README.md)。给 AI 代理的简明规则见 [AGENTS.md](./AGENTS.md)。

## 1. 当前状态（2026-12-06）

| 项目 | 状态 |
| --- | --- |
| 当前版本 | v1.0.0（2026-12-06）：`package.json` 为 1.0.0，标签 `v1.0.0`，GitHub Release 附离线包，GitHub Pages 随 `main` 部署 |
| 上一版本 | v0.2.1（2026-12-06） |
| 分支 | 只保留 `main` |
| 模板 | 共 65 种：国标模板 46 种（`src/signs/gb/templates/`），旧版模板 19 种（`src/signs/legacy/`）。其中 2 种旧模板已并入国标模板，模板库实际显示 63 种 |
| 检查 | `lint`、`tsc`、`build`、`test` 全部通过 |
| 在线版 | <https://fredqin2006-x.github.io/SignGenerator/> |

v1.0.0 相对 v0.2.1 没有改动模板和数据格式，主要是整理项目结构，具体做法见第 15 节：

- `src/app/` 只保留路由文件，其余代码按职责移到 `src/` 下的独立目录。
- 删除已完成的国标提取流程留下的过程文件。
- 新增 `AGENTS.md` 和 `.gitattributes`。
- 补合了遗漏在分支上的色板修改单改动。

## 2. 技术栈

- Next.js 16（App Router，`output: 'export'` 纯静态导出，构建使用 webpack）
- React 19，开启 React Compiler（`babel-plugin-react-compiler`）
- TypeScript 5、Tailwind CSS 4、Radix UI
- `@pdf-lib/fontkit`：在浏览器中读取字体，把文字转成 SVG 路径。导出的 SVG 不依赖任何字体文件。
- 包管理器为 pnpm 10（通过 `corepack pnpm` 调用），Node.js 版本不低于 20.9，CI 使用 Node 22。

所有标牌都在浏览器里渲染。`server.mjs` 只用于离线包，负责提供 `out/` 下的静态文件。

## 3. 目录结构

```
├─ src/
│  ├─ app/                    Next.js 路由，只放页面入口
│  │  ├─ layout.tsx           根布局：字体、色板 Provider，深色模式脚本
│  │  ├─ page.tsx             首页，等同 /signs
│  │  ├─ [tab]/               /signs、/free-mode 等旧网址，都进同一个编辑器，只是初始分类筛选不同
│  │  │  ├─ TabPage.tsx       校验网址里的分类，渲染 EditorShell
│  │  │  └─ tab-meta.json     各分类网址与页面标题（离线服务器测试也读取它）
│  │  ├─ gallery/page.tsx     /gallery 模板图库页
│  │  ├─ fonts/[font]/route.ts  构建时把字体静态导出为 /fonts/a 等
│  │  ├─ globals.css、applyDarkmode.raw.ts、declares.d.ts、favicon.ico
│  ├─ editor/                 编辑器界面
│  │  ├─ EditorShell.tsx      顶栏 + 我的标志 | 画布 | 设置，快捷键、导入导出、删除确认
│  │  ├─ MySigns.tsx          左栏：分类筛选、搜索、拖动排序、⋯ 菜单
│  │  ├─ TemplatePicker.tsx   模板库对话框（按分类浏览、搜索名称 / 国标编号 / 别名）
│  │  ├─ Canvas.tsx           画布：适合窗口、缩放平移、背景、SVG / PNG / 复制导出、测量工具
│  │  ├─ Inspector.tsx        右栏：名称、国标出处，按模板分派设置面板
│  │  ├─ SignThumbnail.tsx    缩略图（可延迟到滚动可见时才渲染）
│  │  ├─ OffscreenRenderer.tsx  批量导出时在屏幕外渲染标志
│  │  ├─ PaletteMenu.tsx、ThemeToggle.tsx、Toast.tsx
│  │  └─ settings/            设置面板
│  │     ├─ SpecSettings.tsx  国标模板的设置表单（按字段描述自动生成）
│  │     └─ *Settings.tsx     旧版模板的专用面板（交叉路口、环岛、十字路口、地点距离、自由排版、通用）
│  ├─ signs/                  标志绘制
│  │  ├─ render.tsx           SignSvg：先查国标模板注册表，否则按 template 分发到旧版生成器；
│  │  │                       另有下载文件名 signFilename、出口编号 / 距离等字段清洗函数
│  │  ├─ gb/                  国标模板（“新模板”）
│  │  │  ├─ kit.tsx           作图工具包：以字高 h 为单位的边框、文字、箭头、编号牌
│  │  │  ├─ types.ts          SpecDefinition / FieldSpec
│  │  │  ├─ registry.ts       模板注册表，prefillRoutes（新建时预填编号牌）
│  │  │  ├─ normalize.ts      按字段描述规范化配置
│  │  │  └─ templates/<分组>/  每个文件一个国标标志；分组为 general、guidance、exits、
│  │  │                       facilities、route-markers，另有 exit-countdown.tsx
│  │  ├─ legacy/              旧版模板的生成器
│  │  │  ├─ intersection/     交叉路口、环岛、十字路口
│  │  │  ├─ interchange/      分向、分岔、双出口、入口预告等立交模板
│  │  │  ├─ exit/             出口方向、普通道路出口、2 车道匝道等
│  │  │  ├─ destination-distance.tsx、free-mode-sign.tsx
│  │  └─ shared/              两类模板共用的图元
│  │     ├─ svg-text.tsx      文字转路径（OutlinedText）
│  │     ├─ sign-colors.tsx   useSignColors()：从统一色板取底色、边框、文字色
│  │     ├─ sign-frame.tsx    外框（衬边、白边框、圆角）与方位框
│  │     ├─ label-stack.tsx   地名 / 编号牌堆叠与 Shield
│  │     └─ route-signs/      编号牌、路名牌（高速、普通公路、城市道路、城市快速路）
│  ├─ lib/
│  │  ├─ types.ts             Sign 数据模型
│  │  ├─ sign-model.ts        默认值与数据规范化（normalizeSign 等）
│  │  ├─ catalog.ts           全部模板的目录：分类、名称、国标编号、搜索别名、合并关系
│  │  ├─ export.ts            SVG 序列化、PNG 栅格化、无压缩 ZIP
│  │  ├─ palette*.ts(x)       统一色板：颜色定义、存储、Context
│  │  └─ sign-display.ts、sign-options.ts、public-url.ts、utils.ts 等
│  ├─ state/
│  │  ├─ use-workspace.ts     工作区状态：增删改、撤销重做、导入、引用同步
│  │  └─ workspace-storage.ts localStorage 读写与首次打开的示例数据
│  ├─ gallery/GalleryView.tsx 模板图库：用默认值渲染全部模板，供核对版式
│  ├─ fonts/                  FontContext、FontsProvider、loadFontBuffers，files/ 为字体文件
│  └─ components/ui/          Radix 封装的通用组件（button、dialog、select 等）
├─ docs/gb5768/               GB 5768.2 规范库（条款、表格、制作图例尺寸链），见其中 README.md
├─ scripts/
│  ├─ rebuild.ps1、clean.ps1  “重新构建.bat”调用的构建与清理脚本
│  └─ dev/screenshot.mjs      开发截图工具（无头 Chrome，见第 13 节）
├─ tests/server.test.mjs      离线服务器测试（需要先 build）
├─ 运行前阅读/                 中英文使用教程（随离线包分发）
├─ server.mjs                 离线包使用的静态服务器
├─ 一键启动.bat、重新构建.bat   离线包入口
├─ AGENTS.md、MAINTENANCE.md、CHANGELOG.md、README.md、LICENSE.md
```

导入路径使用别名 `@/`，它指向 `src/`（见 `tsconfig.json`）。同目录或子目录的文件用 `./` 相对导入。

**依赖方向**：`app → editor → signs → lib`。`signs/gb` 和 `signs/legacy` 都依赖 `signs/shared`。`signs/shared/sign-colors.tsx` 需要查国标模板的底色定义，所以反向引用了 `signs/gb/registry`。不要再增加其他反向依赖。

## 4. 常用命令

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

## 5. 数据流

1. 每块标牌是一个 `Sign` 对象（`lib/types.ts`）。旧版模板的配置放在 `Sign` 的各个字段和 `intersectionConfig`、`freeConfig` 等子对象里；国标模板（`gb-*`）的配置统一放在 `specConfig`。
2. `state/use-workspace.ts` 持有全部标牌和当前选中项。所有修改都经过 reducer 的 `apply`，因此都能撤销；同一处的连续修改（如连续打字）在 0.8 秒内合并成一步。每次修改会经过 `normalizeUpdatedSign`，然后写入 localStorage。
3. `EditorShell` 把选中的标牌交给 `Canvas`（预览）和 `Inspector`（设置）。设置面板只调用 `onChange(partialSign)`。
4. `signs/render.tsx` 的 `SignSvg` 先查国标模板注册表，找到就调用定义里的 `Render`，否则按 `sign.template` 分发到旧版生成器。
5. 生成器是纯函数组件：输入 `sign` 和 `roadSignList`，输出一个带 `role="img"` 的 `<svg>`。导出用 `lib/export.ts` 的 `serializeSvg`，会补上 `xmlns` 和按 viewBox 计算的固有尺寸。

`roadSignList` 是所有道路名称标识（编号牌、路名牌）。其他标牌按 id 引用它们，所以编号牌改了，引用处会跟着变。删除被引用的编号牌时编辑器会先提示。

## 6. 新增一种标牌模板

新增模板一律写成国标模板，不需要改数据模型、存储或界面：

1. 在 `src/signs/gb/templates/<分组>/` 下新建一个文件，导出一个 `SpecDefinition`：
   - `template`：以 `gb-` 开头的唯一名称；`label`、`category`（分类）、`gb`（国标编号、图号、制作图例、条款）、`keywords`（搜索别名）。
   - `plate`：底色取色板里的哪种颜色；需要用户选底色时用 `plateField` 指向配置里的字段。
   - `defaults` 和 `fields`：字段类型有 text、number、select、segmented、toggle、route（引用编号牌）、list、group。设置面板由 `editor/settings/SpecSettings.tsx` 按字段自动生成，存储数据由 `signs/gb/normalize.ts` 按字段规范化，旧数据缺字段时自动补默认值。
   - `Render`：用 `signs/gb/kit.tsx` 作图，尺寸以字高 h 为单位，注释写明出自哪张制作图例。范例见 `signs/gb/templates/exit-countdown.tsx`。
2. 把定义加到该分组 `index.ts` 的数组里。数组顺序就是模板库里同一分类内的顺序（模板库按国标编号排序）。
3. 打开 `/gallery?only=<template>` 核对版式，`&config=<URL 编码的 JSON>` 可覆盖配置检查其他选项。
4. 制作图例尺寸查 `docs/gb5768/spec/signs/路N.json`。

只有确实需要复杂的交互编辑器时（如交叉路口、自由排版），才按旧方式新增。需要改的位置如下：

- `lib/types.ts` 的 `SignTemplate` 和 `Sign`
- `lib/sign-model.ts` 的 `isTemplateParam` / `normalizeSign`
- `signs/legacy/` 下的生成器和 `signs/render.tsx`
- `editor/settings/` 里新增面板，并在 `editor/Inspector.tsx` 接入
- `lib/catalog.ts` 的 `LEGACY_ENTRIES` 里登记

**保留原则**：国标中没有直接对应图例的模板要保留，不能删除，例如按实拍照片做的城市路名牌样式、京津冀高速编号牌、双方向出口预告、自由排版。这类模板只按最接近的国标条目统一外框、字高、间距和箭头，并在注释里写明借用了哪条规定。

## 7. 交叉路口模块的设计规格

依据是 GB 5768.2-2022：8.3.2 节（图 205、图 206）、4.6.5 节（图 3），以及附录 E 的制作图例 E.167 d)、E.168（印刷页第 263 页，对应 PDF 第 275 页）。

所有尺寸都以汉字字高 h 的倍数表示。代码里的 `U` 表示 1h 对应多少 viewBox 单位，三个模板都取 100。

**共用部分**（`signs/shared/sign-frame.tsx`、`signs/shared/label-stack.tsx`）

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 颜色 | 从统一色板取：`useSignColors()` 的 `plate`（底色）、`border`（边框、方位框）、`text`（文字、图形），红色横杠用 `resolve('red')`。不要在生成器里写死色值 | 标题栏色板 |
| 衬边 / 白边框 | 各 0.1h | 图 3 |
| 圆角半径 | 底板 0.4h，白边外沿 0.3h，白边内沿 0.2h | 图 3 |
| 方位框 | 0.9h 白色方块，贴在白边框内角，与边框连成一体 | 图 205、E.167 |
| 字格 | 每字 1h×1h，字间距 0.2h（`CellText`） | E.167、E.168 |
| 行间距 | 0.3h（编号牌与地名之间、多行之间） | E.168 |
| 编号牌高度 | 普通公路 1.2h，国家高速 2h，城市道路 1.3h | E.168、图 205c |

**交叉路口指路标志**（`signs/legacy/intersection/intersection-guidance.tsx`，对应 E.167 d）

- 版面大小随内容变化。三个三字路名时版面为 16h×7h，与制作图例一致。
- 箭头：杆宽 0.36h，箭头半宽 0.6h，头长 1.1h，边线都是 45°。直行箭头尖距路口中心 2.7h，左右箭头尖在六边形外角外 1.5h（三字路名时为 3.6h）。
- 中心路名：0.7h 字，放在高 1.5h、白边 0.2h、斜边 45° 的六边形里。超过 6 个字时分两行，字高改为 0.4h。
- 间距：版面外缘到左右文字 0.7h；左右文字到箭头尖 0.3h；直行文字到箭头尖 0.5h；白边框到直行文字 0.5h；下方路段末端到白边框 0.6h。
- 封闭方向保留路段，箭头头部换成红色横杠。

**环岛图形式**（`signs/legacy/intersection/roundabout-guidance.tsx`，对应 E.168 与图 206）

- 横向版面是 E.168：9h×7.7h，路口中心在 (4.5h, 4.2h)。方形版面是图 206：9h×8.3h，路口中心在 (4.5h, 4.6h)。
- 环：白环外径 0.8h，中心蓝岛半径 0.4h。出口道路宽 0.4h（编号集散道路；干线 0.5h，地方 0.3h），与环之间用 0.4h 圆角过渡，末端为 45° 尖头。进口道路下方是平头，环左下有一道表示行车方向的蓝色缺口（`slitPolygon`）。
- 出口道路尖端距中心：左右 3h，斜向 2h。斜向出口按 E.168 取 60°。同时有直行出口时改为 45°，否则直行和斜向只差 30°，会挤在一起。
- 标签位置：左右出口的标签放在道路下方 0.3h 处，中心距路口 2.6h；斜向标签放在尖端上方 0.3h；与白边框保持上下 0.3h、左右 0.1h 的距离。标签碰到图形或其他标签时会被推开（`placeLabels`），实在放不下才统一缩小字高。
- 直行标签放不下时版面加高，不缩小文字。GB 4.6.4 规定标志大小按字高和字数确定。

**十字路口图形式**（`signs/legacy/intersection/crossroads-guidance.tsx`，对应路1 图 205 c) 与 E.167 c)）

- 紧凑版（无中心路名）为 12h×5h，与制作图例一致：横向箭头总宽 3h，竖向总高 2h，杆宽 0.4h，下端距外缘 0.5h。E.167 c) 纵向尺寸链印作 21h，按 5h 总高反推为 2.1h。
- 有中心路名时借用 E.167 d) 的燕尾箭头和 45° 六边形，路名横排入框。
- 地名字格 1h、字间距 0.2h、行距 0.3h，距离字格 0.5h；版面随内容扩展。
- 继续读取旧字段 `crossroadsConfig`（方位、中心路名、上 / 左 / 右三向条目、两侧竖排道路与距离），旧数据不需要迁移。

## 8. 旧模板的国标重画与合并

立交枢纽（`signs/legacy/interchange/`）和出入口（`signs/legacy/exit/`）的旧模板已改为参数化绘制，不再依赖 SVG 底图。共用图元分别在 `interchange/_gb-shared.tsx`（方位框、E.207 附着出口编号牌、曲线箭头）和 `exit/_gb-shared.tsx`（地名行、反白路名带、入口底行）。各模板对应的国标条目见 `lib/catalog.ts` 的 `LEGACY_ENTRIES`。分向指路标志和普通道路出口方向没有直接图例，标了 `approximate: true`，界面显示“参照 路N”。

这些旧模板只拿到 `sign`，道路编号牌按工作区同步到 `leftRoute*` / `rightRoute*` 等字段的快照绘制，同步逻辑在 `state/use-workspace.ts`。

旧模板的出口编号是一个字符串，数字后可跟最多 3 位字母后缀。处理函数是 `signs/render.tsx` 里的 `cleanExitNumber`、`splitExitNumber`。附着牌在两三位字母时用 E.207 的 300 cm 宽版。出口距离 `exitDistance` 最多 4 位、可带一位小数，单位在 `exitDistanceUnit`（缺省 km，旧数据自动补上）。

**合并的模板**：同一版面的有预告 / 无预告模板只保留一个可新建。

- `lib/catalog.ts` 里给被合并的旧模板标 `mergedInto`，`pickableCatalog()` 把它们从模板库里去掉。
- 生成器和设置面板保留，旧数据照常显示、编辑，`editor/Inspector.tsx` 会提示并入了哪个模板。
- 目前合并了两组：`standard-exit-sign` → `gb-exit-preview`（距离选“无”即路43），`urban-expressway-exit-preview` → `gb-exit-preview-unnumbered`。
- 不要删掉被合并模板的生成器，否则旧数据无法显示。

## 9. 编辑器与预览画布

- **画布**（`editor/Canvas.tsx`）的视图状态是 `{ scale, x, y }`，`scale = 1` 表示“适合窗口”（SVG 按 `xMidYMid meet` 撑满画布内边距）。切换标牌时组件按 id 重新挂载，视图自动回到适合窗口。
- `view` 用于渲染，`viewRef` 始终保存最新值。滚轮和拖动读写 `viewRef`，快速连续触发也不会读到过期状态。不要改回 `setState(current => ...)` 再在外面改 ref 的写法，原来拖动失效就是这个原因。
- 滚轮缩放以光标为中心，范围 `MIN_SCALE`–`MAX_SCALE`（0.25–12）；左键或中键拖动平移；双击画布回到适合窗口。
- 调试工具：浏览器控制台输入 `position` 显示光标处的牌面坐标；输入 `px` 打开像素测量（按住 Shift 锁定水平或垂直）。
- **快捷键**在 `EditorShell` 里统一处理，焦点在输入框或有对话框、菜单打开时不生效。列表见界面“⋯ → 键盘快捷键”。
- **导出**：单个标牌从画布 DOM 序列化；批量 ZIP 由 `OffscreenRenderer` 在屏幕外渲染后读取，渲染失败的标牌会跳过并提示。PNG 通过 `<img>` + Canvas 栅格化，文字已经是路径，不依赖字体。

## 10. 色板

- 颜色定义在 `lib/palette.ts`，按 GB 5768.2—2022 表 1 分类，每种颜色可挂多个色值。用户的选择存在 localStorage，由 `lib/palette-store.ts` 读写。
- 第 1 号修改单（2026-01-01 实施）把“粉红色 / 荧光粉红色”改为“荧光火红色”`fluorescentFireRed`，默认 `#EE3D5B`。存储层会把旧的 `pink`、`fluorescentPink` 键读进来并入新颜色，见 `palette.ts` 末尾的别名表。
- 生成器一律通过 `useSignColors()` 取色，不写死色值。

## 11. 字体

字体文件位于 `src/fonts/files/`，通过 `src/app/fonts/[font]/route.ts` 在构建时静态导出为 `/fonts/han`、`/fonts/a`、`/fonts/b`、`/fonts/c`。路由按 `process.cwd()/src/fonts/files` 读取文件，移动字体目录时要同步修改。`tests/server.test.mjs` 会校验离线包中的字体与源文件逐字节一致。

启动时只加载交通标志字体 A、B、C（`fonts/loadFontBuffers.ts` 的 `STARTUP_FONTS`）。思源黑体（`han`，约 17 MB）目前没有标志使用，仍随离线包提供，但不预先下载。以后有生成器要用它时，先把它加回 `STARTUP_FONTS`。

`OutlinedText` 和 `signs/gb/kit.tsx` 的 `Han` 遇到字体中没有的字符会抛出错误，预览区显示错误信息。添加生僻地名时，需要先确认字体包含这些字。

## 12. 本地存储与数据兼容

- 存储键为 `expressway-sign-generator:workspace`，版本号为 `WORKSPACE_STORAGE_VERSION = 1`。v0.2 沿用同一格式，v0.1 保存的数据可以直接打开。
- 给 `Sign` 或某个配置新增字段时，在 `normalizeSign` / `normalize*Config` 里补默认值；国标模板的字段由 `normalizeSpecConfig` 自动补齐。
- 读取失败（数据损坏或版本不对）时，编辑器会暂停自动保存并提示用户下载原始数据，不会覆盖。不要轻易提高版本号。
- 用户可以删光所有标牌；只有本地完全没有数据时才会生成示例标牌。
- “导出 JSON”的文件格式与 localStorage 中的相同，导入时也接受只含标牌数组的 JSON。追加导入时，和现有标牌 id 冲突的会换新 id，并同步改掉导入数据内部的引用。

## 13. 构建、发布与开发工具

- **在线版**：推送到 `main` 分支后，`.github/workflows/deploy-pages.yml` 会构建并部署到 GitHub Pages。工作流会设置 `NEXT_PUBLIC_BASE_PATH`，静态资源地址需要用 `lib/public-url.ts` 的 `publicUrl()` 生成，不要写死以 `/` 开头的路径。
- **离线包**：运行 `重新构建.bat`，它会依次执行 install、lint、build 和离线服务器测试，最后执行 `clean.ps1 -RemoveDependencies`。**这一步会删除 `node_modules`**，之后继续开发需要重新安装依赖。发布时至少打包 `out/`、`server.mjs` 和 `一键启动.bat`。
- **发布版本**：
  1. 修改 `package.json` 版本号，把 CHANGELOG 的 `[未发布]` 改成版本号和日期。
  2. 提交并推送 `main`，再打标签 `vX.Y.Z`。
  3. 新建 GitHub Release，附上 `SignGenerator-vX.Y.Z-offline.zip`。离线包内容为该标签的 `git archive` 加上构建好的 `out/`。
- **截图工具**：`node scripts/dev/screenshot.mjs <jobs.json>` 用无头 Chrome 打开开发服务器的页面，截图并收集控制台错误。jobs 文件格式写在脚本开头，可以预置 localStorage、等待选择器、执行脚本。Chrome 路径可用环境变量 `CHROME_PATH` 覆盖。截图和 jobs 文件放在 `.shots/`，该目录已被 gitignore。
- **换行符**：`.gitattributes` 规定仓库内文本文件一律用 LF，`.bat` / `.cmd` 在工作区用 CRLF。
- `out/`、`.next/`、`node_modules/`、国标 PDF 已在 `.gitignore` 中排除。

## 14. 提交前检查清单

1. `corepack pnpm lint` 和 `npx tsc --noEmit -p .` 均无报错。
2. 打开 `/gallery`（或 `?set=gb` / `?set=legacy`），确认没有“渲染失败”。再在 `corepack pnpm dev` 中逐个打开受影响的标牌，至少检查：
   - 默认示例数据；
   - 长名称（会触发缩小或换行）；
   - 引用编号牌的情况；
   - 环岛的方形和宽版两种版式，以及交叉路口的封闭方向（如有改动）。
3. 下载 SVG，用浏览器单独打开，确认没有依赖页面样式或字体。
4. 改动构建、字体、路由或服务器相关代码时，运行 `corepack pnpm build && corepack pnpm test`。
5. 用户可见的改动写进 `CHANGELOG.md`；结构或约定有变化时同步更新本文件和 `AGENTS.md`。

## 15. v1.0.0 结构整理记录

**源码目录**：原来所有代码都在 `src/app/` 下，路由和普通模块混在一起，现在 `src/app/` 只保留路由。对照表：

| 原位置 | 现位置 |
| --- | --- |
| `src/app/components/` | `src/components/ui/` |
| `src/app/editor/` | `src/editor/`（`SpecSettings.tsx` 移入 `settings/`） |
| `src/app/[tab]/*Settings.tsx` | `src/editor/settings/` |
| `src/app/[tab]/SignThumbnail.tsx` | `src/editor/SignThumbnail.tsx` |
| `src/app/gallery/GalleryView.tsx` | `src/gallery/GalleryView.tsx` |
| `src/app/gb/` | `src/signs/gb/`（`signs/` 子目录改名为 `templates/`） |
| `src/app/generators/generator.tsx` | `src/signs/render.tsx` |
| `src/app/generators/svg-text.tsx`、`sign-colors.tsx` | `src/signs/shared/` |
| `src/app/generators/intersection/label-stack.tsx`、`sign-frame.tsx` | `src/signs/shared/` |
| `src/app/generators/sign/` | `src/signs/shared/route-signs/` |
| `src/app/generators/` 其余 | `src/signs/legacy/` |
| `src/app/fonts/`（路由以外） | `src/fonts/` |
| `src/app/lib/`、`src/app/state/` | `src/lib/`、`src/state/` |

路径别名 `@/` 从 `src/app/` 改为 `src/`，全部 import 已改写。字体路由、离线测试中的字体路径已同步修改。

**删除的文件**（需要时可从标签 `v0.2.1` 取回）：

- 国标提取流程的过程文件：`docs/gb5768/output/`（90 个原始抄录结果）、`tasks.json`、`templates.json`、`PROMPT.md`、`ORCHESTRATOR.md`、`examples/`、`spec/USAGE.md`（对应的是 v0.2 之前的模板，已过期），以及 `scripts/gb5768/` 下的四个脚本。合并后的规范库 `docs/gb5768/spec/` 保留。
- `CONTRIBUTION.md`：只有一行，指向不存在的 `docs/en_US/CONTRIBUTION.md`。
- 本地未入库的过程文件：`.shots/` 中的截图、jobs 文件和浏览器配置目录，`docs/gb5768/pages/` 中的页面渲染图（约 290 MB），`.dev.log`、`kb2-contact.jpg`，以及构建缓存。截图脚本保留为 `scripts/dev/screenshot.mjs`。

**分支**：`fix-v0.2.1`、`redesign-v0.2`、`gb5768-extraction` 已全部合入 `main`，已删除。`palette-fluorescent-fire-red` 上有一个色板修改单的提交此前没有合入，已先挑选（cherry-pick）到 `main`，再删除该分支。

## 16. 已知问题与后续建议

- 设施类标志（服务区、停车区、电话、ETC 等）中的图形符号是简化的几何图形，不是国标图形符号的精确复刻。
- GitHub Pages 上的分类网址只能用不带结尾斜杠的形式（`/signs` 可用，`/signs/` 不可用）。这是静态导出的文件命名方式造成的，v0.2 之前就存在。
- 旧版模板引用编号牌时使用同步到字段里的快照，而不是像国标模板那样直接按 id 读取。今后重写旧模板时，可以改为与国标模板相同的方式。
- `docs/gb5768/spec/REVIEW.md` 列出的制作图例存在印刷不一致（如 E.167 c) 的“21h”）。用到相关尺寸时要回 PDF 核对。
