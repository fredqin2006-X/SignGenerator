# AGENTS.md

写给在本仓库工作的 AI 编码代理和新加入的开发者。动手前先读这一页，细节见 [MAINTENANCE.md](./MAINTENANCE.md)。

## 项目是什么

道路标牌生成器：在浏览器里制作中国道路指路标志，导出 SVG / PNG。模板按 GB 5768.2—2022 的制作图例绘制，尺寸以汉字字高 h 为单位。纯前端：Next.js 16 静态导出（`output: 'export'`），React 19 + React Compiler，TypeScript 5，Tailwind CSS 4，Radix UI。所有渲染都在浏览器中完成。`server.mjs` 只给离线包提供 `out/` 静态文件。

界面文字、代码注释、文档和提交说明都用简体中文。

## 常用命令

包管理器是 pnpm 10，通过 `corepack pnpm` 调用。Node.js 版本不低于 20.9，CI 使用 22。

```powershell
corepack pnpm install --frozen-lockfile   # 安装依赖
corepack pnpm dev                         # 开发服务器 http://localhost:3000
corepack pnpm lint                        # ESLint，必须 0 error
npx tsc --noEmit -p .                     # 类型检查
corepack pnpm build                       # 静态导出到 out/
corepack pnpm test                        # 离线服务器测试，需要先 build
```

`重新构建.bat` 在构建后会删除 `node_modules`。开发时不要用它，改用上面的命令。

## 目录速览

```
src/app/        仅 Next.js 路由：layout、[tab] 编辑器入口、gallery 页、fonts 静态路由
src/editor/     编辑器界面；settings/ 为设置面板
src/signs/      标志绘制
  render.tsx    SignSvg 分发：先查国标模板注册表，否则走旧版生成器
  gb/           国标模板（新模板）：kit.tsx 作图工具包，templates/<分组>/ 每个文件一个标志
  legacy/       旧版模板的生成器（交叉路口、立交、出入口、地点距离、自由排版）
  shared/       两类模板共用：文字转路径、色板取色、外框、编号牌 route-signs/
src/lib/        数据模型、模板目录 catalog.ts、导出、色板
src/state/      工作区状态（撤销重做、localStorage）
src/fonts/      字体文件与字体加载
src/components/ui/  Radix 封装的通用组件
docs/gb5768/    GB 5768.2 提取出的规范库，查尺寸用
scripts/        rebuild.ps1、clean.ps1；dev/screenshot.mjs 为开发截图工具
tests/          离线服务器测试
```

导入一律使用别名 `@/`，它指向 `src/`。同目录或子目录的文件用 `./` 相对导入。

## 必须遵守的规则

1. **新模板一律写成国标模板**：在 `src/signs/gb/templates/<分组>/` 下导出 `SpecDefinition`，加入该分组的 `index.ts`。设置面板和数据规范化按字段描述自动生成，不需要改数据模型。只有需要复杂交互编辑器时才走旧版流程，见 MAINTENANCE.md §6。
2. **不要删除旧模板或它的生成器**。被合并的模板（`catalog.ts` 里标了 `mergedInto`）仍要能显示和编辑旧数据。
3. **国标里没有对应图例的模板也要保留**，例如按实拍照片做的城市路名牌样式、京津冀高速编号牌、双方向出口预告、自由排版。只按最接近的国标条目统一外框、字高、间距和箭头，并在注释里写明借用了哪条规定。
4. **尺寸以 h 为单位**，注释写明出自哪张制作图例（如 E.167 d）。颜色从色板取（`useSignColors()`），不要在生成器里写死色值。
5. **数据向后兼容**：新增字段时在 `normalizeSign` / `normalize*Config` 补默认值，国标模板由 `normalizeSpecConfig` 自动补。不要提高 `WORKSPACE_STORAGE_VERSION`。
6. 静态资源地址用 `lib/public-url.ts` 的 `publicUrl()` 生成，不要写死以 `/` 开头的路径。GitHub Pages 部署在子路径下。
7. 文字要转成路径输出（`OutlinedText`、`Han`、`Latin`），导出的 SVG 不能依赖字体。字体里缺字会直接报错，添加生僻地名前先确认字体包含这些字。

## 代码风格

以 `eslint.config.mjs` 为准：不写分号，单引号，2 空格缩进，单行最长 100 字符，多行结构尾逗号，对象花括号内换行，`if` 必须带花括号，`import type` 写成内联形式。import 顺序的告警用 `npx eslint --fix <路径>` 修正。

## 验证

提交前至少完成以下检查：

1. `corepack pnpm lint` 和 `npx tsc --noEmit -p .` 均无错误。
2. 改动标志绘制时，打开 `/gallery`（`?set=gb`、`?set=legacy`、`?only=<template>&config=<URL 编码的 JSON>`），确认没有“渲染失败”，并核对版式。
3. 改动构建、字体、路由或服务器时，运行 `corepack pnpm build && corepack pnpm test`。
4. 需要截图核对时，先启动开发服务器，再运行 `node scripts/dev/screenshot.mjs <jobs.json>`。jobs 文件格式写在脚本开头；截图输出放在 `.shots/`，该目录已被 gitignore。

## 文档与版本

- 用户可见的改动写进 `CHANGELOG.md`。未发布的改动放在顶部的 `[未发布]` 一节，发布时改成版本号和日期。
- 目录结构、数据流或约定有变化时，同步更新 `MAINTENANCE.md` 和本文件。
- 版本号以 `package.json` 为准，编辑器界面显示的版本号也读取它。

## Git 与发布

- 仓库只保留 `main` 分支。较大的改动先开临时分支，合入 `main` 后删除本地和远端分支。
- 提交说明格式为 `feat: …`、`fix: …`、`docs: …`、`refactor: …`、`chore: …`，用中文描述。
- 不要提交国标 PDF（已 gitignore）、`out/`、`.next/`、`node_modules/`、`.shots/`。
- 推送 `main` 后，`.github/workflows/deploy-pages.yml` 会自动部署 GitHub Pages。
- 发布版本的步骤：修改 `package.json` 的版本号，整理 CHANGELOG，提交后打标签 `vX.Y.Z`，再建 GitHub Release，附上离线包 `SignGenerator-vX.Y.Z-offline.zip`。离线包内容为该标签的 `git archive` 加上构建好的 `out/`。

## 国标资料

- 国标 PDF 放在项目根目录，不入库。印刷页码 = PDF 页码 − 12。附录 E 指路标志制作图例在 PDF 第 274–336 页。
- `docs/gb5768/spec/` 是提取好的条款、表格、正文图和制作图例尺寸链，`signs/路N.json` 汇总了每个标志的资料。`spec/REVIEW.md` 记录了原图标注之和与总长不符等印刷问题，用到相关尺寸时要回 PDF 核对。
