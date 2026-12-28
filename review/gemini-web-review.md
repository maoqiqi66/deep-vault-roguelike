# Gemini 网页版审查意见（原文要点转存）

- 对话：https://gemini.google.com/app/96fb70d75c4d6eaa
- 审查对象：ClawHunt #16310《Deep Vault》交付包（提示词见 gemini-web-prompt.txt）
- 说明：父级转交的要点清单如下，逐项落实状态见 review/dsh-review.md 与 DESIGN-LOG.md。

## 要点
1. 测试计数不一致：文档称 19 项，实际断言数与运行数对不上（条件跳过的墙体测试），须让计数真实、测试无条件执行。
2. populate() 判空：pick() 在 cells 为空时可能返回 undefined 并被展开/赋值，须判空兜底。
3. genFloor() 兜底：房间生成失败/过少时 start/far 可能 undefined，须有兜底保证可玩与楼梯存在。
4. 补边界测试：种子 0、远程弓手 LOS（视线被墙挡不射）、陷阱、升级、装备拾取、胜利条件等。
5. style.css / LICENSE / 运行环境：补齐 LICENSE 文件、运行环境说明（Node/浏览器版本、启动方式）。
6. 试玩记录：补真实试玩记录（种子、操作、结果），不能只有 rubric。
7. 远程 LOS：弓手射击须校验视线，隔墙不应命中。
8. 种子 0：mulberry32(0) 与 UI 输入 0 时不应被当作随机/失效，须可复现。
