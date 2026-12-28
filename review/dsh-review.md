# DSH 落地审查（2026-12-28，headless 只读审查后落实）
判定：必须改=测试计数/墙体空转、弓手 LOS（旧 FOV）、种子 0 UI；
建议改=genFloor 兜底、补边界测试、LICENSE/运行环境、试玩记录；
不必改=populate 判空（已有守卫，仍加防御性 guard）。
DSH 额外发现：可越过第 10 层跳过 Boss（已封顶）、劣质装备日志与行为
不一致（已改 discarded）、R 键与种子输入脱节（已统一 readSeed）、
HUD 不显示种子（已加）。落实后 tests 29 passed, 0 failed。
