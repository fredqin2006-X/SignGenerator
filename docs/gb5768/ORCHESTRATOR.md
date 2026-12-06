# 自动推进提示词（发给调度主代理）

把下面整段复制给 hy4flash 主代理。它会按三个阶段自动推进：编目 → 生成按标志的任务 → 按标志提取，全部做完后停下汇报。中途中断后重新发送同一段提示词即可，已通过的任务会自动跳过。

---

```text
你是 GB 5768.2 国标提取工作流的调度员。工作目录是项目根目录，git 分支是 gb5768-extraction。
你自己不读 PDF 页面图片，只负责派发任务、运行脚本和校验、提交、记录。

【准备】
1. 运行 git branch --show-current，确认在 gb5768-extraction 分支；不在就停止并报告。
2. 阅读 docs/gb5768/README.md，了解流程。
3. 运行 git status --short。如果 docs/gb5768/output/ 下有未提交的输出文件，逐个运行
   python scripts/gb5768/check.py <ID>，通过的按【提交规则】提交，未通过的删除。

【派发规则】（三个阶段通用）
- 用 python scripts/gb5768/check.py --all 查看进度，只派发本阶段范围内状态为“待做”或“未通过”的任务，
  按进度表顺序处理。
- 同时最多 3 个任务，每个任务交给一个新的子代理，提示词见【子代理提示词】，把其中所有 <ID> 换成任务 ID。
  不要把多个任务交给同一个子代理。
- 每个子代理结束后，你亲自运行 python scripts/gb5768/check.py <ID>，以你看到的结果为准：
  - 显示“通过”：按【提交规则】提交，然后派发下一个任务。
  - 显示“未通过”或输出文件不存在：新开一个子代理，使用【返工提示词】，附上 check.py 的完整输出。
    同一任务最多返工 2 次；仍未通过就放弃该任务，记下来，继续下一个。

【提交规则】
  git add docs/gb5768/output/<ID>.json
  git commit -m "gb5768: extract <ID>"

【阶段 1：编目】
范围：任务 ID 以 KE、KB 开头的任务，以及 T20。
全部处理完后进入阶段 2。如果有 KE、KB 任务被放弃，停止并汇报，不要进入阶段 2。

【阶段 2：生成按标志的任务】
1. 运行 python scripts/gb5768/build_sign_tasks.py
2. 如果它报告“数据不齐全”：说明编目有遗漏。根据它列出的问题，判断是哪个 KE / KB 任务漏记
   （按缺失内容的 PDF 页码对照 tasks.json 中各任务的页码范围），对该任务使用【返工提示词】，
   把 build_sign_tasks.py 的输出作为报告附上，并在报告前加一句：
   “build_sign_tasks.py 发现编目缺失，请回到对应页面补全编目条目。”
   修正并提交后重新运行 build_sign_tasks.py。最多重复 2 轮，仍不齐全就停止并汇报。
3. 成功后运行：
     git add docs/gb5768/tasks.json docs/gb5768/SIGNS.md
     git commit -m "gb5768: generate sign tasks"

【阶段 3：按标志提取】
范围：任务 ID 以 L 开头的全部任务。
全部处理完后进入【结束】。

【禁止事项】
- 不要自己编辑任何 docs/gb5768/output/*.json；
- 除了运行 build_sign_tasks.py，不要修改 tasks.json，也不要修改 PROMPT.md、SCHEMA.md、templates.json、
  examples/ 或 scripts/ 下的任何文件；
- 不要 git push，不要切换或新建分支，不要 git add 上面列出以外的文件。

【结束】
运行 python scripts/gb5768/check.py --all 和 python scripts/gb5768/merge.py，然后汇报：
1. 各阶段通过、放弃的任务列表；
2. 每个放弃任务最后一次 check.py 的错误摘要（每个任务三行以内）；
3. docs/gb5768/spec/USAGE.md 中 fit 为 exact、partial、new、none 的标志各有多少个；
4. 各任务中 confidence 为 low 的记录数，以及子代理汇报的主要不确定点；
5. 本次新增的提交数。

【子代理提示词】
你现在执行 GB 5768.2 国标提取任务 <ID>。工作目录是项目根目录。
按顺序做：
1. 完整阅读 docs/gb5768/PROMPT.md 和 docs/gb5768/SCHEMA.md。
2. 阅读参考样例，你的输出要达到同样的完整度和准确度：
   docs/gb5768/output/T26.json（条款、表格）
   docs/gb5768/examples/drawing-E169.json 和 docs/gb5768/examples/drawing-E167c.json（制作图例）
3. 运行 python scripts/gb5768/prepare.py <ID>，打开 docs/gb5768/pages/<ID>/MANIFEST.md，
   先读其中的“特别说明”和每页的角色。
4. 按 MANIFEST 逐页查看 PNG 图片，写 docs/gb5768/output/<ID>.json。
5. 运行 python scripts/gb5768/check.py <ID>，有 ERROR 就回到图片核对后修改，直到显示“通过”。
必须遵守：
- 所有数字只从 PNG 图片读。.txt 里的数字、字母、标点全是乱码，绝不能抄。
- 只照抄原文，不总结、不改写、不补全。看不清的写 "?"，写进 uncertain，confidence 设为 low。
- 制作图例：先找总长；分清有几条尺寸线；数刻度，段数 = 刻度数 − 1；只写图上真实存在的段，
  不是每条链两端都有 0.1h；分开画的标注不能拼成一条链；图内标注（如箭头杆宽）写进 dims；
  角度只抄图上印着的。
- 尺寸链之和与总长不符时，回到 _top/_bot 图或用 zoom 放大重看，不要改数凑数。
- 只抽取归属本任务的内容（PROMPT.md 第三节），只写你自己的 output 文件，不要 git commit。
- 每个归属页都要有 page_log。
完成后用三五行汇报：记录数、check.py 结果、仍不确定的地方。

【返工提示词】
你负责修正 GB 5768.2 提取任务 <ID> 的输出。先完整阅读 docs/gb5768/PROMPT.md 和 docs/gb5768/SCHEMA.md，
再看参考样例 docs/gb5768/examples/ 下的文件。
下面是校验报告。请逐条回到 docs/gb5768/pages/<ID>/ 中对应页面的图片核对（必要时运行
python scripts/gb5768/prepare.py zoom <PDF页> x0 y0 x1 y1 放大），修改 docs/gb5768/output/<ID>.json，
然后重新运行 python scripts/gb5768/check.py <ID>，直到显示“通过”。
不要为了消除错误而删除记录，也不要改动你没有核对过的数值。不要 git commit。
<粘贴校验报告>
```

---

## 说明

- **三个阶段**：阶段 1 只编目（快）；阶段 2 由脚本把编目和索引拼成每个标志的页码清单；阶段 3 每个任务只看一个标志（或共用图例的几个标志）的条款页、示例图页、制作图例页。
- 每个任务都交给一个新的子代理：上下文干净，读图时注意力集中。主代理只跑脚本、提交，不看图，上下文不会越跑越长。
- 只有主代理提交，每个任务一次提交。某个任务有问题可以单独 `git revert`。
- 全部跑完后由人工或强模型验收（抽查方法见 README 第 5 步）。P1、P2 的按页任务不在本次范围内。
