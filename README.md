# 道路标牌生成器
项目地址：https://github.com/fredqin2006-X/SignGenerator
一个在浏览器中制作中国道路标牌、并导出 SVG / PNG 的工具。模板按 GB 5768.2—2022《道路交通标志和标线 第 2 部分：道路交通标志》的制作图例绘制，尺寸以字高 h 为单位计算，版面随内容自动调整。

- **63 种指路标志模板**：道路名称与编号、交叉路口、地点与距离、立交枢纽、出入口、起终点与里程、服务设施，以及自由排版。模板库可按名称、国标编号（如“路52”）或用途搜索。
- **编号牌引用**：先建好高速 / 国道编号牌，其他标志直接引用，改一处处处更新。
- **编辑**：撤销 / 重做、创建副本、拖动排序、分类筛选与搜索、键盘快捷键。
- **导出**：单个 SVG、PNG（1024–4096 px）、复制 SVG 代码，或把全部标志打包成 ZIP；工作区可导出 / 导入 JSON 备份。
- 统一色板，可按各地反光膜色差调整颜色；浅色 / 深色界面。

## 在线使用

请复制以下链接：
https://fredqin2006-x.github.io/SignGenerator/
在线版无需安装软件；编辑内容仅保存在访问者当前浏览器中，不会上传或同步到服务器。

## 本地运行
安装包下载链接：https://ug.link/fredqin2006/filemgr/share-download/?id=c9e6557918fb457f82d8d39e909072a9
需要 Node.js 20.9 或更高版本。

```powershell
corepack pnpm install --frozen-lockfile
corepack pnpm build
node server.mjs --open
```

开发调试可运行：

```powershell
corepack pnpm dev
```

Windows 用户也可以使用仓库中的“重新构建.bat”生成离线文件，再双击“一键启动.bat”。完整使用说明见 [简体中文教程](./运行前阅读/zh_CN/README.md)。

## 参与开发

代码结构、新增模板和发布流程见 [维护报告](./MAINTENANCE.md)，开发约定见 [AGENTS.md](./AGENTS.md)。源码在 `src/`：`app/` 是页面路由，`editor/` 是编辑器界面，`signs/` 是各类标志的绘制代码。

## 离线发行包

如果要让非开发者下载后直接使用，建议在 GitHub 的 **Releases** 中上传完整离线压缩包（至少包含 `out/`、`server.mjs` 和“一键启动.bat”）。`out/` 是构建产物，源码仓库默认不提交它。

## 许可

请参阅 [LICENSE.md](./LICENSE.md)。

## 致谢
本项目参照NanGua-QWQ/SignGenerator进行搭建，基础ui及部分页面功能来自此处。
