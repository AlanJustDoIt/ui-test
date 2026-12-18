<!-- AI-Generated: Qoder Agent 2026-12-17 -->
# GCCP TaskHub 实现与验证计划

## 1. 实现方案与取舍

- 仓库 `test01` 初始仅含占位文件，无既有构建/框架；职责约束不自动安装依赖软件。
- 因此 V1.0 以零依赖静态单页应用实现（原生 HTML/CSS/JS，零构建），复用附件原型的视觉与交互，并将其重构为三层可测试结构：`core.js`（纯领域逻辑）→ `views.js`（纯 HTML 构建）→ `app.js`（浏览器胶水）。
- 所有 P0/P1 功能与 AC-1~AC-10 已覆盖；生产级 React + TypeScript + FastAPI、SSO、RBAC 为 PRD 演进方向（V2.0），本期不阻塞、不安装依赖，迁移方案见第 4 章。

## 2. 模块架构

| 文件 | 职责 | 依赖 |
| --- | --- | --- |
| `prototype/data.js` | 演示种子数据（TODAY、CURRENT_USER、USERS、STATUS、PRIORITY、PROJECTS、TASKS、ACTIVITY） | 无 |
| `prototype/core.js` | 纯领域逻辑（UMD：浏览器 `window.TaskHubCore` / Node `require`）：日期与逾期/临期、加权完成度、健康度、负荷、看板/列表/时间线/工作台/我的任务/团队模型、搜索、编号生成、状态与字段变更、评论/子任务、创建任务校验、深链解析、HTML 转义 | 无 |
| `prototype/views.js` | 纯 HTML 字符串构建：工作台、项目列表/卡片、项目详情（看板/列表/时间线）、任务卡、我的任务、团队、抽屉、搜索、表单选项、徽章/头像组件；全部用户输入经 `Core.esc` 转义 | `core.js` |
| `prototype/app.js` | 浏览器胶水：状态装载与 `localStorage` 持久化、视图切换与渲染、事件委托、看板拖拽、抽屉/弹窗、Toast、Esc/遮罩、hash 深链路由 | `core.js`、`views.js`、`data.js` |
| `prototype/index.html` | 页面骨架与容器（导航、五个视图、遮罩、抽屉、新建任务弹窗、搜索弹窗、Toast 区） | `style.css`、四个脚本 |
| `prototype/style.css` | Manulife 官网风格设计系统（设计令牌、组件、响应式 1180/760px、focus-visible、prefers-reduced-motion） | 无 |

数据流：`state`（`Core.createState` 由 seed 或 localStorage 载入）→ 用户交互 → `Core` 纯函数返回 `{changed, toast, ...}` → `persist()` 写入 localStorage → `render()` 用 `Views` 重新生成 HTML → 抽屉打开时 `refreshDrawer()` 同步刷新。

## 3. 数据持久化方案

- **本期（静态前端）**：写操作（移动/完成/恢复/内联改属性/子任务/评论/新建任务）后立即序列化 `{version:1, projects, tasks, activity}` 到 `localStorage['gccp-taskhub:v1']`；页面刷新或重新打开时优先读取该快照，读取/存储异常时回退到 `data.js` 种子数据。清除该 key 即重置为演示基线（2026-12-17）。
- **演示基准日**：`window.TODAY = '2026-12-17'` 保持与 PRD/AC 一致（今日日期即 2026-12-17）；生产接入真实时间后以服务端/客户端当前日期计算。
- **无数据库**：按 dev_implement 与 QA 绑定配置「本项目不使用数据库」，本期不涉及数据库变更、迁移脚本、备份与恢复。

## 4. 接口设计（生产演进方案，未在本期实现）

当接入生产后端（FastAPI + 数据库）时，建议 REST 资源（与 `core.js` 函数一一对应，便于替换数据源）：

| 方法与路径 | 说明 | 对应能力 |
| --- | --- | --- |
| `GET /api/users` | 成员列表与容量基准 | 团队/负责人下拉/负荷 |
| `GET /api/projects?filter=&q=` | 项目列表、筛选与搜索 | 项目页/工作台 |
| `POST /api/projects` | 新建项目（校验名称必填、编号唯一大写+数字，初始 planning） | FR-2.3（V1.1） |
| `GET /api/projects/{id}` | 项目详情（含统计/完成度/健康度） | 项目详情 |
| `GET /api/projects/{id}/tasks?view=board|list|timeline` | 任务视图模型 | 看板/列表/时间线 |
| `POST /api/tasks` | 新建任务（校验标题 ≤60、项目/负责人/截止日必填，编号自增，写活动） | AC-7 / FR-3.5 |
| `PATCH /api/tasks/{id}` | 内联更新 `status/priority/assignee/due`（状态机维护 completedAt 并写活动） | AC-3/4/9 / FR-3.6 |
| `POST /api/tasks/{id}/subtasks` / `PATCH /api/tasks/{id}/subtasks/{index}` | 新增/勾选子任务 | AC-5 / FR-3.7 |
| `POST /api/tasks/{id}/comments` | 发表评论并写活动 | AC-6 / FR-3.8 |
| `GET /api/activities?limit=20` | 全局动态流 | FR-1.6 |
| `GET /api/search?q=` | 全局搜索（标题/编号/标签/项目/负责人，默认 8 条、最多 12 条） | FR-6.1 |

生产化要点（PRD 非功能需求）：GCCP SSO 登录 + 按角色 RBAC（管理层/项目负责人/团队成员/观察者）；服务端同样执行状态机、健康度、负荷与编号规则；写操作审计与软删除/恢复；真实时间替代固定演示基准日；输入服务端校验 + 输出转义。

## 5. 测试策略

- 框架：Node.js 内置 `node:test` + `node:assert/strict`（零第三方依赖，无安装）；命令见 `package.json`。
- 隔离：`tests/helpers/sandbox.js` 在独立 VM 上下文加载浏览器风格脚本（`data.js`），屏蔽 `fetch`/`XMLHttpRequest`/`WebSocket`，每次加载状态独立；用例不发起真实请求、不连数据库、不共享状态。
- 测试层次：
  1. 单元测试 `tests/core-rules.test.js`（17 用例）：转义、日期、逾期/临期、加权完成度、健康度（含 P0 逾期 ≥2 天）、负荷等级、项目筛选/搜索、看板列排序、列表排序、时间线窗口裁剪与今天线、工作台指标与排序、我的任务分组、团队排序、全局搜索上限、编号递增。
  2. 单元测试 `tests/core-actions.test.js`（13 用例）：活动记录与 20 条上限、拖拽/完成/恢复/内联改属性、子任务勾选与新增、评论与空输入、新建任务校验/默认值/编号/活动、弹窗默认草稿、hash 深链解析、抽屉活动里程碑。
  3. 组件/Mock 测试 `tests/views.test.js`（11 用例）：工作台/项目页/详情三视图/我的任务/团队/抽屉/搜索/表单选项/徽章的渲染与交互后重渲染、XSS 转义、空状态与上限。
  4. 真实数据验收 `tests/acceptance.test.js`（9 用例）：用 `data.js` 基线逐一验证 AC-1~AC-9 的数字与 DOM 结果。
  5. 应用壳检查 `tests/app-shell.test.js`（3 用例）：脚本顺序与容器 ID、`app.js` 无网络调用且包含关键交互绑定、CSS 响应式/可访问性规则。
  6. 测试底座自检 `tests/harness.test.js`（3 用例）。
- 浏览器验证（可选、非 npm test 依赖）：使用本机 Google Chrome 无头 + 独立临时 profile + 本地静态服务，通过 CDP 验证真实 DOM 交互与 533px 布局，结束后清理进程与临时目录。该验证属于验证步骤证据，不引入第三方依赖。
- 覆盖率：`npm run test:coverage` 使用 Node 内置 `--experimental-test-coverage` 如实输出；默认设置未规定最低阈值，不伪造数据。核心逻辑为主要统计对象，`data.js`/`views.js` 模板字符串的覆盖率由实际测试运行决定。

## 6. 验证与验收

| 验收项 | 自动化覆盖 | 浏览器/人工验证 |
| --- | --- | --- |
| AC-1 工作台数据一致 | `acceptance.test.js` AC-1 + `views.test.js` | 无头 Chrome 检查 proj-row=6、todo-item=4、load-row=6、nav 计数 4 |
| AC-2 筛选/搜索 | AC-2 + `views.test.js` | 点击「有风险」=2 卡片；输入 SSO=1 卡片且保持焦点 |
| AC-3 看板拖拽 T-104 | AC-3 + `core-actions` | 无头 Chrome drop 事件：待办 2→1、进行中 3→4、完成度 53%→59%、Toast、动态「刚刚」 |
| AC-4 抽屉改状态 | AC-4 + `views.test.js` | 无头 Chrome change 事件：卡片移入已完成列、统计刷新 |
| AC-5 子任务同步 | AC-5 + `core-actions` | 无头 Chrome 勾选/新增：进度 67%→100%→75% |
| AC-6 评论与动态 | AC-6 + `views.test.js` | 无头 Chrome 发送评论：评论数 +1、HTML 转义、Toast |
| AC-7 新建任务 | AC-7 + `core-actions` | 无头 Chrome 表单提交：Toast、T-604 出现、刷新后仍持久化 |
| AC-8 我的任务完成/恢复 | AC-8 + `views.test.js` | 无头 Chrome 勾选/恢复 |
| AC-9 负责人联动 | AC-9 + `views.test.js` | 无头 Chrome 改负责人后团队与工作台负载同步 |
| AC-10 关闭与 533px 布局 | `app-shell.test.js` 静态规则 | 无头 Chrome Esc/遮罩关闭弹窗、深链 `#task=T-101&page=my-tasks`、533px 无横向溢出 |

## 7. 部署与验收说明

- 部署适用性：按 QA 绑定配置（AW_AUTO_QA 10059 / 版本 2 / SDLC 10028 步骤 10085、10091）「无需合并」「无需部署」；本项目无数据库。交付物为仓库内静态源码与测试/文档，由 QA/人工在本地静态服务或直接以浏览器打开 `prototype/index.html` 验收。
- 验收方式：`cd gccp-task-manager && npm test`（全部通过）→ `cd prototype && python3 -m http.server 8899` 打开 `http://127.0.0.1:8899/` 按 AC-1~AC-10 走查；必要时清除浏览器 localStorage key `gccp-taskhub:v1` 恢复演示基线。
- 已知缺口：字体文件 `Manulife JH Sans` 未随附件提供（按 PingFang SC 回退）；通知入口与新建项目为原型占位（Toast）；SSO/RBAC/后端持久化未在本期实现（方案见第 4 章）；真实 Safari/Edge 与对比度/读屏未在本轮自动化验证，留待 QA/人工验收。

## 8. 迭代规划（承接 PRD）

- V1.0（本期）：工作台、项目列表/详情三视图、看板/列表、任务抽屉、新建任务、我的任务、团队、全局搜索、活动记录、URL 深链、本地持久化。
- V1.1：时间线拖拽改期、新建/编辑项目表单、通知中心、附件、批量操作、任务依赖。
- V2.0：自动化规则（逾期升级/提醒）、周报/导出、跨项目依赖与里程碑、SSO + RBAC 完整实现、移动端增强、后端持久化与接口上线。
