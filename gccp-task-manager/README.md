<!-- AI-Generated: Qoder Agent 2026-12-17 -->
# GCCP TaskHub · 项目任务管理系统

面向 GCCP 项目群的轻量任务管理系统 V1.0（MVP）：以「项目 → 任务 → 子任务」三级拆解，覆盖「工作台 → 项目 → 我的任务 → 团队」四大场景与全局搜索、新建任务、Toast、URL 深链。界面遵循 Manulife 官网风格设计令牌。

- 形态：零依赖纯静态 HTML / CSS / JS（零构建、可直接打开）
- 数据：`prototype/data.js` 内置演示数据（基准日 2026-12-17：8 位成员 / 6 个项目 / 36 个任务 / 7 条动态）；写操作即时持久化到浏览器 `localStorage`（key: `gccp-taskhub:v1`，清除该 key 即恢复演示数据）
- 文档：需求与验收见 [docs/requirement-spec.md](docs/requirement-spec.md)，完整 PRD 见 [docs/需求文档.md](docs/需求文档.md)，实现与验证计划见 [docs/implementation-plan.md](docs/implementation-plan.md)

## 目录结构

```
gccp-task-manager/
├── README.md
├── package.json               # 仅测试/检查脚本，无第三方依赖
├── docs/
│   ├── 需求文档.md             # PRD v1.0 评审稿
│   ├── requirement-spec.md    # 需求与验收规格（本期定稿）
│   └── implementation-plan.md # 实现、数据持久化/接口设计、测试与验收说明
├── prototype/
│   ├── index.html             # 页面入口
│   ├── style.css              # Manulife 风格设计系统（含响应式/可访问性规则）
│   ├── data.js                # 演示种子数据（window.TODAY / USERS / PROJECTS / TASKS / ACTIVITY）
│   ├── core.js                # 纯领域逻辑（规则、模型、状态操作、深链解析）
│   ├── views.js               # 纯 HTML 构建函数（工作台/项目/看板/列表/时间线/我的任务/团队/抽屉/搜索）
│   └── app.js                 # 浏览器胶水层（事件委托、拖拽、抽屉/弹窗、Toast、localStorage 持久化、hash 路由）
└── tests/                     # Node 内置 test runner 测试源码（隔离 VM 沙箱，无真实请求）
```

## 运行

方式一（推荐）：在 `prototype/` 目录启动本地静态服务后访问 `http://127.0.0.1:8899/`

```bash
cd gccp-task-manager/prototype
python3 -m http.server 8899
```

方式二：直接用浏览器打开 `prototype/index.html`。

> 演示基准日固定为 2026-12-17（`data.js` 中 `window.TODAY`），逾期/临期/「今天线」均以此日期计算，保证验收口径可复现。

## 页面与深链

| 页面 / 浮层 | 深链 | 说明 |
| --- | --- | --- |
| 工作台 | `#page=dashboard` | Hero 概览、4 张 KPI、项目进度、我的待办、团队负载、最近动态 |
| 项目列表 | `#page=projects` | 项目卡片、筛选标签（全部 / 进行中 / 规划中 / 已完成 / 有风险）、关键词搜索 |
| 项目详情 · 看板 | `#project=p1` | 4 列看板（待办 / 进行中 / 评审中 / 已完成），支持拖拽换列 |
| 项目详情 · 列表 | `#project=p1&view=list` | 任务表格视图 |
| 项目详情 · 时间线 | `#project=p1&view=timeline` | 9 周甘特图、今天线、逾期红框 |
| 我的任务 | `#page=my-tasks` | 概览卡、状态筛选、分组列表、一键完成 / 恢复 |
| 团队 | `#page=team` | 成员负荷卡片（负荷条 + 进行中 / 已完成 / 已逾期） |
| 任务详情抽屉 | `#task=T-101` 或 `#task=T-101&page=my-tasks` | 内联改状态 / 优先级 / 负责人 / 截止日、子任务、评论、活动记录 |
| 全局搜索 | 顶部放大镜 | 按标题 / 编号 / 标签 / 项目 / 负责人检索，最多 12 条 |

## 关键规则

- 逾期：状态 ≠ 已完成 且 `due < today`；逾期天数 = today − due
- 临期：未完成且 `0 ≤ due − today ≤ 7`（0 天「今天到期」，1 天「明天到期」）
- 完成度：按状态加权平均（done=1、review=0.75、doing=0.5、todo=0），四舍五入百分比
- 健康度：0 项逾期 good；1 项逾期 warn；≥ 2 项逾期或存在 P0 逾期 ≥ 2 天 risk
- 成员负荷：在办任务数 / 5 × 100%（上限 100%）；< 70% 正常、70~99% 偏高、≥ 100% 过高
- 排序：看板列内按截止日升序；我的任务分组（进行中 → 待办 → 评审中 → 已完成）组内截止日升序；团队按在办数降序；工作台待办截止日升序最多 5 条
- 安全：所有用户输入（标题 / 描述 / 标签 / 子任务 / 评论 / 搜索词等）在渲染时统一 HTML 转义

## 测试

```bash
cd gccp-task-manager
npm test                 # node --test tests（单元 + 组件/Mock + 真实数据验收，隔离沙箱无真实请求）
npm run test:coverage    # Node 内置覆盖率统计
npm run check            # 原型脚本语法检查
```

## 已知限制

- 附件未提供 `assets/fonts/ManulifeJHSans-*.ttf` 字体文件；`style.css` 已声明中文回退字体 `PingFang SC`，无字体文件时按回退渲染。
- 本期按无数据库 / 无需部署配置交付静态前端，数据保存在浏览器本地；生产后端（React + TypeScript + FastAPI）、SSO 登录与 RBAC 的实现与迁移方案见 `docs/implementation-plan.md`。
