# Road Sign Generator — User Guide

English (US) · Lightweight offline edition · Version 0.2.1 · Updated December 6, 2026

[简体中文教程](../zh_CN/README.md)

Create Chinese road guide signs in your browser and export them as SVG or PNG. Templates follow the construction drawings in GB 5768.2—2022: **8 categories and 63 templates**, with runtime files and fonts supplied locally.

**For everyday use, double-click `一键启动.bat` in the main program folder. You do not need to rebuild the application or install development dependencies.**

The application interface is currently in Chinese. This guide includes the Chinese labels so you can find the corresponding controls; the English guide does not change the interface language.

## Contents

1. [Setting up a new computer](#1-setting-up-a-new-computer)
2. [Starting and stopping the application](#2-starting-and-stopping-the-application)
3. [Create your first sign](#3-create-your-first-sign)
4. [Interface and common controls](#4-interface-and-common-controls)
5. [Template categories](#5-template-categories)
6. [Exporting and using your files](#6-exporting-and-using-your-files)
7. [Automatic saving, backups, and migration](#7-automatic-saving-backups-and-migration)
8. [Start versus rebuild](#8-start-versus-rebuild)
9. [Files and folders](#9-files-and-folders)
10. [Troubleshooting](#10-troubleshooting)
11. [Advanced helpers and developer commands](#11-advanced-helpers-and-developer-commands)

## 1. Setting up a new computer

### 1.1 Copy the complete application

Copy the entire `SignGenerator` folder to a local drive. If you received a ZIP archive, extract all files before starting the application. Do not run it from inside the archive preview.

You may use a different drive or folder from the original computer; for example, `D:\SignGenerator` is fine. Keep the launcher beside the application files, and do not move the folder while the server is running.

Normal operation requires at least these items together:

```text
SignGenerator/
├─ 一键启动.bat          ← Everyday launcher
├─ server.mjs
└─ out/                 ← Complete prebuilt application and fonts
```

Keeping the entire supplied folder is recommended so that the source code, maintenance tools, and documentation remain available.

### 1.2 Windows and a browser

- Use a Windows computer supported by your chosen Node.js release. The supplied launchers target Windows 10/11.
- Use a modern browser. The Microsoft Edge already installed on the computer is a suitable starting point; Chrome is another option.
- Maximize the browser for a more comfortable desktop layout. On narrower windows, settings may appear below the preview.

### 1.3 Install Node.js once

Node.js is the runtime that starts the local application. You do not need to learn programming to use it.

1. Visit the [official Node.js download page](https://nodejs.org/en/download).
2. Choose a currently supported **LTS** release, select **Windows**, and download the **Windows Installer (`.msi`)**.
3. Select the correct architecture: **x64** for most Intel/AMD computers, or **ARM64** for Windows ARM devices. Check **Windows Settings → System → About → System type** if unsure.
4. Run the installer and complete its setup. Keep the default Node.js, npm, and PATH-related options. If an optional additional native-module build-tools installation is offered, those extra tools are not required for ordinary use of this application.
5. Close any old launcher window and start the application again so it can detect the newly installed environment.

The launcher requires **Node.js 20.9 or later**. This is the minimum version check, not a recommendation to install an unsupported old release. On a new computer, choose an LTS release still supported on the official website.

Skip this step if a suitable Node.js version is already installed. Optionally run `node --version` in a terminal to check it; an output such as `v24.x.x` identifies the installed version.

### 1.4 What you do not need

Everyday use does not require pnpm, a code editor, Python, a database, separately installed traffic-sign fonts, or a `node_modules` directory. Do not run the rebuild launcher just to prepare for first use.

Downloading the Node.js installer requires internet access. Once the runtime is installed and the complete application is present, normal startup, editing, and SVG export work offline. For an offline target computer, obtain the correct installer from the official website on another computer and transfer it first.

## 2. Starting and stopping the application

### Start

1. Open the main `SignGenerator` folder containing `一键启动.bat`.
2. Double-click **`一键启动.bat`** (“One-click start”).
3. Wait for **`Road Sign Generator is ready`** in the launcher window.
4. Your browser will normally open [http://127.0.0.1:3000](http://127.0.0.1:3000). If it does not, enter this address yourself.

`127.0.0.1` refers to your own computer. This is a local application address, not an external website. Opening `out/index.html` directly is not a substitute for starting the launcher.

### While working

Keep the launcher window open; you can minimize it. The browser handles editing, while the local server supplies the page files and fonts.

Only one server is needed. Before launching again, check whether the previous instance is still running.

### Stop

Close the launcher window, or press **Ctrl+C** in that window and follow any termination prompt. Closing only the browser tab does not stop the local server.

To continue later, start the application again using the same browser, browser profile, and address to access its saved workspace.

## 3. Create your first sign

Example: a route shield for the Shenyang–Haikou Expressway, G15.

1. Click **新建标志** (New sign) in the top bar, or press `N`, to open the template library.
2. Type `高速` or `路36` in the search box and click **高速公路编号牌** (expressway route shield).
3. In the settings panel on the right, set **高速类型** (expressway type) to **国家高速** (national), enter `15` in **道路编号** (route number; digits only, the prefix is added for you), and enter `沈海高速` in **高速名称** (expressway name).
4. The canvas in the middle updates as you type. Scroll to zoom, drag to pan, and press `F` or double-click the canvas to fit the sign to the window.
5. Click **下载 SVG** (Download SVG) at the top right of the canvas, or press `Ctrl+S`. The small arrow next to it also offers PNG and “copy SVG code”.

Edits are saved automatically in the browser; there is no Save button. **Automatic saving is not the same as exporting.** Export finished signs as files, and export a JSON backup of your workspace regularly (see section 7).

> Tip: route shields on intersection, distance, and exit signs are *references*. Create the shields you need first; they then appear in the selectors of other signs, and editing a shield updates every sign that uses it.

## 4. Interface and common controls

| Area | Purpose |
| --- | --- |
| Top bar | Undo/redo, **新建标志** (new sign), the `⋯` project menu (batch export, JSON import/export, shortcuts), the color palette, and light/dark interface |
| Left: **我的标志** (My signs) | All your signs: search, filter by category, drag to reorder, rename, duplicate, delete |
| Middle: canvas | Live preview of the selected sign; zoom, fit, background, download |
| Right: settings | The sign's name, its GB 5768.2 reference, and every option of its template |

In narrower windows the settings panel moves below the canvas. At phone width, **我的标志** moves into the list button at the left of the top bar.

### Template library

Click **新建标志** to open it. Categories are on the left: road names, intersections, destinations and distances, interchanges, entrances and exits, start/end and kilometer markers, service facilities, and free layout. Each template is shown as a live thumbnail with its GB reference number.

Search by name, GB number (`路52` or just `52`), or purpose (e.g. `服务区` service area, `出口预告` exit advance sign). Separate several words with spaces. Press Enter to create the first result.

### My signs

- **Select**: click an entry, or use `↑` / `↓`.
- **Filter and search**: the number after each category chip is how many signs it contains. The search box matches sign names, numbers, and template types.
- **Reorder**: drag an entry; a blue line shows where it will land.
- **Rename**: double-click the name or press `F2`; Enter confirms, `Esc` cancels.
- **Duplicate**: the `⋯` menu on the entry, or `Ctrl+D`.
- **Delete**: the `⋯` menu or the `Delete` key. A notice appears at the bottom with an **撤销** (Undo) button, and `Ctrl+Z` also works. If the shield you are deleting is referenced by other signs, they are listed for you to confirm first.

### Undo and redo

Every edit can be undone (`Ctrl+Z`) and redone (`Ctrl+Y` or `Ctrl+Shift+Z`), up to 80 steps. Continuous typing in one field counts as a single step.

### Canvas controls

| Action | How |
| --- | --- |
| Zoom | Mouse wheel (centered on the pointer), the `−` / `+` toolbar buttons, or the `-` / `+` keys |
| Pan | Drag with the left or middle mouse button |
| Fit to window | The fit button, `F`, or double-click the canvas |
| Background | Light, dark, or checkerboard, for checking white borders and transparent areas; your choice is remembered |
| Download | **下载 SVG**; the small arrow offers PNG (1024 / 2048 / 4096 px) and copy SVG code |

Zoom ranges from 25% to 1200%. It only affects the view, not the size or quality of exported files.

### Keyboard shortcuts

Choose **键盘快捷键** (keyboard shortcuts) in the `⋯` menu, or press `?`, to see the full list. Single-letter shortcuts are ignored while you are typing in a field.

## 5. Template categories

There are 63 templates, drawn from the construction drawings in GB 5768.2—2022 *Road traffic signs and markings — Part 2: Road traffic signs*. Dimensions are computed in units of the character height h; borders, corner radii, line spacing, and arrow shapes follow the standard, and the layout adapts to the amount of text. The top of the settings panel shows each sign's GB number, clause, and figure so you can check it against the standard.

Options vary by template; the settings panel is the authority. The main templates in each category:

| Category | Main templates |
| --- | --- |
| 道路名称 Road names | Expressway shield (路36), ordinary road shield (路5), urban road name (路6), unnumbered expressway name (路37), place name (路9), administrative boundary (路10), road-authority boundary (路11), cardinal direction (路27) |
| 交叉路口 Intersections | Diagrammatic intersection advance sign (路1, including crossroads), roundabout (路2), stacked (路3), lane-based (路4), detour (路24) |
| 地点与距离 Destinations and distances | Destination distance (路8), destination direction (路33–35), multiple urban exits (路39), destinations on the road ahead (路40), distance to tunnel exit (路26) |
| 立交枢纽 Interchanges | Direction guidance, interchange exit direction (路47), road fork advance sign (路49), dual-exit interchange advance sign (路50), two-lane ramp exit direction (路51) |
| 出入口 Entrances and exits | Entrance advance signs (路29–32), exit number (路41), exit advance / exit direction signs (路42/43 numbered road, 路44/45 unnumbered road; choose no distance for the exit-direction version), ordinary-road exit advance / direction, 300/200/100 m exit advance (路52), next exit (路54), through-lane exit (路48), exit (路53) |
| 起终点与里程 Start, end, and markers | Start (路55, 路56), end advance (路57, 路58), end (路59, 路60), kilometer posts (路28, 路62, 路63), 100 m posts (路64) |
| 服务设施 Service facilities | Traffic information (路61), take a ticket (路65), weather speed advisory (路66), emergency and rescue telephone (路67–69), ETC and manual toll lanes, green lane (路70–74), service and parking area advance signs (路75, 路76), climbing lane (路77) |
| 自由排版 Free layout | Combine text, shields, and arrows freely, for layouts the standard templates do not cover |

Notes:

- **Shield references**: the **道路编号牌** (route shield) selectors list the shields and road-name signs in **我的标志**. Choose **不显示编号牌** to show none. New signs are pre-filled with your existing shields, which you can change.
- **English text** must be typed manually; the program does not translate.
- **Pictograms** such as service areas, telephones, and ETC are simplified drawings. Check them against the standard before production.
- **Exit numbers** may carry letters, such as `133A` or `133A-B`; with two or three letters the number plate switches to the wide version.
- **Exit distances** take up to 4 digits with one decimal place (e.g. `1.5`), in km or m; the standard commonly uses 2 km, 1 km, and 500 m.
- **Merged legacy templates**: the old 出口方向（出口后道路有编号） and 无编号快速路出口预告 templates were merged into the matching exit advance templates and no longer appear in the library. Existing signs that use them still display and can be edited; the settings panel says which template they were merged into.
- **Templates without a direct GB drawing** (such as 分向指路标志 direction guidance and 普通道路出口 ordinary-road exit) are kept and drawn by the closest rule; the settings panel shows “参照 路N” (based on 路N).
- **Free layout**: choose the layout and background first, then the exit information, then add text, shields, or arrows row by row. A disabled button usually means a limit has been reached or at least one item must remain.

## 6. Exporting and using your files

| Export | Where | Notes |
| --- | --- | --- |
| Single SVG | **下载 SVG** at the top right of the canvas, or `Ctrl+S` | Vector file with real width and height, so it opens at the right size in vector editors |
| Single PNG | Small arrow next to **下载 SVG** | Long side 1024 / 2048 / 4096 px, transparent background |
| Copy SVG code | Same menu | Copies to the clipboard for pasting into SVG-capable software |
| Batch ZIP | Top bar `⋯` → **批量导出** (batch export) | All signs, or the signs in the current category filter, one SVG each |

- File names come from sign names, with illegal characters replaced; duplicates get a number. Files go to the browser's download folder.
- Text is converted to vector outlines, so viewing the files needs no traffic fonts. In vector editors the lettering is outlines, not editable text.
- SVG files cannot be imported back as editable signs. Use a JSON backup (section 7) to keep editable work.

## 7. Automatic saving, backups, and migration

### Where edits are saved

Edits are saved automatically in local storage for **this computer, this browser, this browser profile, and this exact address**. There is no cloud account or sync.

`http://127.0.0.1:3000` and `http://localhost:3000`, different ports, Edge and Chrome, and different browser profiles each have separate storage. Use the same browser and address every day.

If the saved data is damaged or unrecognized, a notice appears at the top of the page and **automatic saving is paused** so nothing is overwritten. Download the raw data from the notice first, then decide whether to start over.

### JSON backup and import

In the top bar's `⋯` menu:

- **导出为 JSON 备份** (export JSON backup): saves all signs, including shield references, to one `.json` file.
- **导入 JSON（追加）** (import, append): adds the signs from a backup after your current list; conflicting IDs are handled automatically.
- **导入 JSON（替换全部）** (import, replace all): replaces all current signs with the backup. You can undo it with `Ctrl+Z`.

### Moving to another computer

1. On the old computer, export a JSON backup, and export important signs as SVG as well.
2. Copy the whole program folder to the new computer, install Node.js as described in section 1, and start the program.
3. On the new computer, choose **导入 JSON（替换全部）**.

**Copying the program folder does not copy the browser's records.** Always migrate with a JSON backup. Clearing site data, resetting the browser profile, or using private browsing loses the records stored in the browser.

## 8. Start versus rebuild

| Task | What to run |
| --- | --- |
| Open the app, create signs, edit text, export SVG | **一键启动.bat** — One-click start |
| Use a complete copy on another computer | Install Node.js, then run **一键启动.bat** |
| Apply changes made to application source code, interface, or functionality | **重新构建.bat** — Rebuild |
| Recover missing `out` files from the complete source | **重新构建.bat**, or copy the complete application again |

Rebuilding temporarily installs development dependencies, checks the code, generates the offline application, and tests the local server. After all steps succeed, it removes development dependencies and build caches to restore the lightweight layout.

Rebuilding usually needs internet access and additional temporary disk space. Dependencies and build files can occupy hundreds of MB, so leave sufficient free space.

Close the running application first, double-click `重新构建.bat`, wait for completion, then use `一键启动.bat`. If rebuilding fails, read the error; do not assume partially generated output is a working release.

A rebuild is not a reset and does not intentionally clear browser sign records. **Editing these tutorial files does not require rebuilding.**

## 9. Files and folders

| Item | Purpose |
| --- | --- |
| `一键启动.bat` | Everyday launcher |
| `server.mjs` | Local server using only built-in Node.js capabilities |
| `out` | Prebuilt offline application and fonts; required for normal use |
| `src` | Complete application source, sign templates, and source fonts for rebuilding |
| `docs` | GB 5768.2 extraction data used to check sign dimensions during maintenance |
| `重新构建.bat`, `scripts` | Build, verification, and cleanup tools |
| `tests` | Automated offline-server checks |
| `package.json`, `pnpm-lock.yaml`, other configuration | Development dependencies and build configuration; retain for maintenance |
| `运行前阅读` | Chinese and English guides |
| `LICENSE.md` | Project license |

The absence of `node_modules`, `.next`, and `.next-webpack` is normal in this lightweight edition. You do not need to recreate them for ordinary use.

## 10. Troubleshooting

### “Node.js was not found”

Install Node.js with its PATH-related setup options enabled. Close the old launcher window and start again. If it still is not found, sign out of Windows and back in, then retry.

### “Node.js 20.9 or later is required”

The installed runtime is too old. Install a currently supported LTS release that meets the minimum requirement, then restart the application.

### “The offline build is missing”

`out` is missing or incomplete. Copy the complete application again, or rebuild if all source files are available. Copying only the launcher will not restore missing runtime files.

### “Port 3000 is already in use”

Open `http://127.0.0.1:3000` to check whether the application is already running. If so, use that instance. Otherwise, close your earlier server or identify the program using that port. Avoid changing ports casually: a different port uses a different browser storage location.

### The browser does not open automatically

Check for `is ready` in the launcher window, then enter `http://127.0.0.1:3000` manually. If the browser cannot connect, check that the launcher is still open and has not reported an error.

### Blank page, missing fonts, or an outdated interface

Use the local HTTP address rather than a `file://` path. Check that `out` is complete, restart the server, and press **Ctrl+F5** to refresh without using cached page files. Source-code changes require a rebuild before they appear in the offline version. Do not clear site data as your first troubleshooting step; that can remove saved signs.

### Previous signs are missing

Check the browser, profile, and exact address, as well as private-browsing mode or recently cleared site data. Having the program files does not mean the browser's editable records are also present. Return to the original environment first. A sign you just deleted can be restored with `Ctrl+Z`; if you have a JSON backup, restore it with **导入 JSON**. If a sign is merely hidden, clear the category filter and the search box in **我的标志**.

### I cannot find the downloaded file

Check the browser's configured download directory and download status. Look for a `.svg`, `.png`, or `.zip` extension. If the browser reports a blocked or incomplete download, review its message and the relevant file/download settings.

### I cannot add, delete, or enter more content

Check row, element, and character limits (text fields show used/maximum on the right), and whether a list is already at its minimum. Controls may be hidden or disabled by the current template or a switch. Follow the panel's hints.

### A route is missing from a reference selector

Create the shield first (template library, **道路名称** category), then return to the sign and select it. Each template lists only compatible shield types.

### The folder became larger after a failed rebuild

Rebuilding temporarily creates development dependencies and caches. Automatic cleanup happens only after the complete build and checks succeed. Resolve the error and rebuild again; do not delete files while a build is running.

## 11. Advanced helpers and developer commands

### Coordinate and measurement helpers — optional

Ordinary sign creation does not require these helpers. The current application exposes two switches in the browser developer console for this page:

```javascript
window.position
```

This toggles the canvas coordinate overlay. Enter it again to turn it off. Moving the pointer over the canvas displays its position.

```javascript
window.px
```

This toggles measurement mode. Drag between two points to inspect horizontal, vertical, and straight-line distances. Hold **Shift** to constrain measurement horizontally or vertically. While enabled, dragging measures instead of panning; enter `window.px` again to restore normal dragging. Values use the sign's internal SVG coordinates, not physical millimeters.

### Developer commands — optional

Run these from the main program folder. Ordinary users do not need them.

```powershell
# Run the prebuilt application without pnpm or node_modules
node server.mjs

# Verify the offline server; retain out, src, and tests
node --test tests/server.test.mjs

# Development mode: install pnpm first, then the project dependencies
pnpm install --frozen-lockfile
pnpm dev

# Check the code and generate the offline application
pnpm lint
pnpm build
```

Manual development/build commands create dependencies and caches. For a build followed by automatic cleanup, use `重新构建.bat` in the main folder.
