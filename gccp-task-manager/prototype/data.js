// AI-Generated: Qoder Agent 2026-12-17
/* ============================================================
   GCCP TaskHub · 模拟数据（演示基准日：2026-12-17）
   ============================================================ */
window.TODAY = '2026-12-17';
window.CURRENT_USER = 'alan';

window.USERS = {
  alan:   { id: 'alan',   name: 'Alan Chen',   role: 'CIO · 项目群负责人', color: '#007a43', initials: 'AC' },
  grace:  { id: 'grace',  name: 'Grace Lin',   role: '产品负责人',         color: '#0e8fc7', initials: 'GL' },
  leo:    { id: 'leo',    name: 'Leo Zhang',   role: '前端工程师',         color: '#7c5cf0', initials: 'LZ' },
  mia:    { id: 'mia',    name: 'Mia Wu',      role: '后端工程师',         color: '#d98a12', initials: 'MW' },
  ryan:   { id: 'ryan',   name: 'Ryan Xu',     role: '测试工程师',         color: '#dd5a48', initials: 'RX' },
  sophie: { id: 'sophie', name: 'Sophie Zhao', role: '平台工程师 · SRE',   color: '#0f9e8f', initials: 'SZ' },
  eric:   { id: 'eric',   name: 'Eric Huang',  role: '交付经理',           color: '#5b66d6', initials: 'EH' },
  kevin:  { id: 'kevin',  name: 'Kevin Tan',   role: '架构师',             color: '#a8711f', initials: 'KT' }
};

/* 任务状态 / 优先级字典 */
window.STATUS = {
  todo:   { label: '待办',   color: '#8fa096' },
  doing:  { label: '进行中', color: '#00a758' },
  review: { label: '评审中', color: '#7c5cf0' },
  done:   { label: '已完成', color: '#007a43' }
};
window.STATUS_ORDER = ['todo', 'doing', 'review', 'done'];

window.PRIORITY = {
  P0: { label: '紧急', cls: 'p0' },
  P1: { label: '高',   cls: 'p1' },
  P2: { label: '中',   cls: 'p2' },
  P3: { label: '低',   cls: 'p3' }
};

/* GCCP 项目群 */
window.PROJECTS = [
  {
    id: 'p1', code: 'MJ-2.0', name: 'Mahjong 云控制台 2.0',
    desc: '新一代云资源控制台，覆盖资源画布、申请流程与审批工作台的全新体验。',
    status: 'active', health: 'good', owner: 'grace',
    members: ['grace', 'leo', 'mia', 'ryan', 'alan'],
    start: '2026-10-05', due: '2026-12-30', color: '#00a758'
  },
  {
    id: 'p2', code: 'CP-12', name: 'Certified Products 认证中心',
    desc: '认证产品向导与目录管理，统一云产品的标准化接入与发布流程。',
    status: 'active', health: 'risk', owner: 'mia',
    members: ['mia', 'leo', 'ryan', 'kevin', 'alan'],
    start: '2026-11-02', due: '2027-01-15', color: '#0e8fc7'
  },
  {
    id: 'p3', code: 'AW-08', name: 'AutoWonder Agent 工作流',
    desc: 'Agent 编排与执行平台，支持工作流模板、执行器管理与运行时观测。',
    status: 'active', health: 'good', owner: 'sophie',
    members: ['sophie', 'mia', 'kevin', 'alan'],
    start: '2026-11-16', due: '2027-01-20', color: '#7c5cf0'
  },
  {
    id: 'p4', code: 'SSO-11', name: 'SSO 统一登录接入',
    desc: '对接 Manulife 统一身份认证，完成登录、回调与登出全链路。',
    status: 'active', health: 'warn', owner: 'leo',
    members: ['leo', 'sophie', 'ryan', 'eric', 'alan'],
    start: '2026-11-23', due: '2026-12-24', color: '#0f9e8f'
  },
  {
    id: 'p5', code: 'TF-05', name: 'Terraform 模块引擎 v2',
    desc: 'HCL 解析、模块化编排与 terraform plan 预览能力升级。',
    status: 'planning', health: 'good', owner: 'kevin',
    members: ['kevin', 'mia', 'sophie'],
    start: '2026-12-14', due: '2027-02-28', color: '#d98a12'
  },
  {
    id: 'p6', code: 'WEB-03', name: 'GCCP 官网与品牌升级',
    desc: '品牌视觉焕新、产品流程介绍页与 CIO 演示导览。',
    status: 'done', health: 'good', owner: 'grace',
    members: ['grace', 'leo', 'eric'],
    start: '2026-09-01', due: '2026-11-28', color: '#5b66d6'
  }
];

/* 任务（status: todo / doing / review / done） */
window.TASKS = [
  /* ---------- p1 Mahjong 云控制台 2.0 ---------- */
  {
    id: 'T-101', projectId: 'p1', title: '资源画布拖拽交互优化',
    status: 'doing', priority: 'P1', assignee: 'leo', reporter: 'grace',
    start: '2026-12-08', due: '2026-12-19', tags: ['前端', '交互'],
    desc: '优化资源创建画布中节点拖拽、对齐参考线与删除后的撤销体验，降低误操作率。',
    subtasks: [
      { text: '拖拽时的吸附与对齐参考线', done: true },
      { text: '删除节点后的撤销 / 重做', done: true },
      { text: '触摸板手势适配与回归', done: false }
    ],
    comments: [
      { who: 'grace', at: '今天 09:42', text: '对齐参考线在缩放 50% 以下会偏移，麻烦一起看一下。' },
      { who: 'leo',   at: '今天 10:15', text: '收到，已定位到 transform 计算问题，下午提测。' }
    ]
  },
  {
    id: 'T-102', projectId: 'p1', title: '审批工作台批量审批',
    status: 'doing', priority: 'P1', assignee: 'mia', reporter: 'grace',
    start: '2026-12-09', due: '2026-12-22', tags: ['后端', '审批'],
    desc: '支持审批人勾选多条申请后批量通过 / 驳回，并记录批量操作审计日志。',
    subtasks: [
      { text: '批量审批接口与事务处理', done: true },
      { text: '审计日志与失败明细返回', done: false }
    ],
    comments: [
      { who: 'alan', at: '昨天 16:30', text: '批量驳回一定要保留单条驳回理由，别丢掉。' }
    ]
  },
  {
    id: 'T-103', projectId: 'p1', title: '请求详情页时间线组件',
    status: 'review', priority: 'P2', assignee: 'leo', reporter: 'grace',
    start: '2026-12-03', due: '2026-12-18', tags: ['前端'],
    desc: '以时间线形式展示请求从提交、审批、部署到完成的完整流转记录。',
    subtasks: [
      { text: '时间线组件与状态配色', done: true },
      { text: '折叠长日志与懒加载', done: true }
    ],
    comments: []
  },
  {
    id: 'T-104', projectId: 'p1', title: '我的申请列表筛选与分页',
    status: 'todo', priority: 'P2', assignee: 'ryan', reporter: 'grace',
    start: '2026-12-18', due: '2026-12-26', tags: ['前端', '测试'],
    desc: '按状态、云厂商、时间范围筛选我的申请，并支持分页与空状态。',
    subtasks: [], comments: []
  },
  {
    id: 'T-105', projectId: 'p1', title: '控制台首页性能优化（首屏 < 1.5s）',
    status: 'todo', priority: 'P2', assignee: 'mia', reporter: 'alan',
    start: '2026-12-21', due: '2026-12-29', tags: ['性能'],
    desc: '拆分首屏依赖、图片懒加载与接口聚合，将首页 LCP 降到 1.5s 以内。',
    subtasks: [], comments: []
  },
  {
    id: 'T-106', projectId: 'p1', title: '设计系统组件对齐 Manulife 规范',
    status: 'done', priority: 'P2', assignee: 'grace', reporter: 'alan',
    start: '2026-11-18', due: '2026-12-12', tags: ['设计'], completed: '2026-12-12',
    desc: '校验按钮、输入框、卡片、标签等基础组件的颜色、圆角与间距，对齐 Manulife 品牌规范。',
    subtasks: [], comments: []
  },
  {
    id: 'T-107', projectId: 'p1', title: '资源列表批量操作',
    status: 'done', priority: 'P1', assignee: 'mia', reporter: 'grace',
    start: '2026-11-24', due: '2026-12-10', tags: ['后端', '前端'], completed: '2026-12-10',
    desc: '资源列表支持多选后批量关机、打标签与导出。',
    subtasks: [], comments: []
  },
  {
    id: 'T-108', projectId: 'p1', title: '评审 Mahjong 迭代范围与排期',
    status: 'doing', priority: 'P1', assignee: 'alan', reporter: 'grace',
    start: '2026-12-15', due: '2026-12-18', tags: ['管理', '排期'],
    desc: '确认 12 月迭代范围，冻结需求清单并对齐各角色排期。',
    subtasks: [
      { text: '收集各角色排期反馈', done: true },
      { text: '输出迭代范围确认邮件', done: false }
    ],
    comments: []
  },

  /* ---------- p2 Certified Products 认证中心 ---------- */
  {
    id: 'T-201', projectId: 'p2', title: '参数表单 JSON Schema 动态渲染',
    status: 'doing', priority: 'P1', assignee: 'leo', reporter: 'mia',
    start: '2026-12-02', due: '2026-12-15', tags: ['前端', '表单'],
    desc: '根据产品参数 Schema 动态生成表单项，支持嵌套对象与必填校验。',
    subtasks: [
      { text: '基础字段渲染器', done: true },
      { text: '嵌套对象与数组字段', done: false },
      { text: '校验错误提示', done: false }
    ],
    comments: [
      { who: 'mia', at: '昨天 11:05', text: '嵌套对象字段的默认值规则在 schema 里已补充，请参考 model 定义。' }
    ]
  },
  {
    id: 'T-202', projectId: 'p2', title: '认证产品向导第 3 步校验规则',
    status: 'doing', priority: 'P0', assignee: 'mia', reporter: 'grace',
    start: '2026-12-04', due: '2026-12-16', tags: ['后端', '校验'],
    desc: '补齐认证产品向导第 3 步的服务端校验：必填项、命名规范与重复提交拦截。',
    subtasks: [
      { text: '字段级校验规则', done: true },
      { text: '重复提交幂等处理', done: false }
    ],
    comments: [
      { who: 'grace', at: '昨天 18:20', text: '这个已经逾期一天了，是否今天能给出联调版本？' },
      { who: 'mia', at: '昨天 18:44', text: '规则还剩幂等处理，明天中午前给到。' }
    ]
  },
  {
    id: 'T-203', projectId: 'p2', title: '产品目录搜索与分类筛选',
    status: 'review', priority: 'P2', assignee: 'leo', reporter: 'mia',
    start: '2026-12-01', due: '2026-12-20', tags: ['前端'],
    desc: '认证产品目录支持关键词搜索、云厂商与分类筛选。',
    subtasks: [], comments: []
  },
  {
    id: 'T-204', projectId: 'p2', title: '模板导入 / 导出接口',
    status: 'todo', priority: 'P2', assignee: 'mia', reporter: 'kevin',
    start: '2026-12-22', due: '2026-12-28', tags: ['后端'],
    desc: '支持认证产品模板以 JSON 批量导入导出，导出内容需脱敏。',
    subtasks: [], comments: []
  },
  {
    id: 'T-205', projectId: 'p2', title: '认证中心端到端测试用例',
    status: 'todo', priority: 'P1', assignee: 'ryan', reporter: 'mia',
    start: '2026-12-21', due: '2026-12-27', tags: ['测试'],
    desc: '覆盖向导全流程的端到端测试：创建、校验、发布、下架。',
    subtasks: [], comments: []
  },
  {
    id: 'T-206', projectId: 'p2', title: '向导步骤条与草稿自动保存',
    status: 'done', priority: 'P1', assignee: 'leo', reporter: 'grace',
    start: '2026-11-25', due: '2026-12-09', tags: ['前端', '体验'], completed: '2026-12-09',
    desc: '向导步骤条支持回退，页面每 30 秒自动保存草稿到本地与服务端。',
    subtasks: [], comments: []
  },
  {
    id: 'T-207', projectId: 'p2', title: '认证中心里程碑评审',
    status: 'todo', priority: 'P1', assignee: 'alan', reporter: 'mia',
    start: '2026-12-17', due: '2026-12-19', tags: ['管理', '评审'],
    desc: '对认证中心第一阶段里程碑进行评审，确认是否进入提测阶段。',
    subtasks: [], comments: []
  },

  /* ---------- p3 AutoWonder Agent 工作流 ---------- */
  {
    id: 'T-301', projectId: 'p3', title: '工作流画布节点连线校验',
    status: 'doing', priority: 'P1', assignee: 'sophie', reporter: 'kevin',
    start: '2026-12-07', due: '2026-12-21', tags: ['前端', '编排'],
    desc: '节点连线时校验拓扑合法性：环路检测、孤立节点提示与必填端口。',
    subtasks: [
      { text: '环路检测算法', done: true },
      { text: '孤立节点与必填端口提示', done: false }
    ],
    comments: []
  },
  {
    id: 'T-302', projectId: 'p3', title: '执行器 TLS 证书轮换方案',
    status: 'doing', priority: 'P0', assignee: 'kevin', reporter: 'alan',
    start: '2026-12-05', due: '2026-12-19', tags: ['安全', '基础设施'],
    desc: '解决执行器 TLS 报错问题，设计证书自动轮换与告警方案。',
    subtasks: [
      { text: '根因分析报告', done: true },
      { text: '轮换操作手册', done: true },
      { text: '自动化轮换脚本评审', done: false }
    ],
    comments: [
      { who: 'kevin', at: '今天 08:50', text: '证书有效期检查已加入健康探针，轮换脚本评审本周完成。' }
    ]
  },
  {
    id: 'T-303', projectId: 'p3', title: 'Agent 运行日志实时推送',
    status: 'todo', priority: 'P2', assignee: 'mia', reporter: 'sophie',
    start: '2026-12-23', due: '2027-01-06', tags: ['后端'],
    desc: '通过 SSE 将 Agent 运行日志实时推送到前端控制台。',
    subtasks: [], comments: []
  },
  {
    id: 'T-304', projectId: 'p3', title: '工作流模板市场列表',
    status: 'review', priority: 'P2', assignee: 'sophie', reporter: 'grace',
    start: '2026-12-01', due: '2026-12-20', tags: ['前端'],
    desc: '展示可复用工作流模板，支持分类、搜索与一键复用。',
    subtasks: [], comments: []
  },
  {
    id: 'T-305', projectId: 'p3', title: '多租户工作空间隔离',
    status: 'todo', priority: 'P1', assignee: 'kevin', reporter: 'alan',
    start: '2026-12-28', due: '2027-01-10', tags: ['架构', '安全'],
    desc: '按工作空间隔离数据与执行资源，确保跨租户不可见。',
    subtasks: [], comments: []
  },
  {
    id: 'T-306', projectId: 'p3', title: '运行状态看板 v1',
    status: 'done', priority: 'P2', assignee: 'sophie', reporter: 'kevin',
    start: '2026-11-20', due: '2026-12-11', tags: ['前端'], completed: '2026-12-11',
    desc: '展示工作流运行成功率、平均耗时与失败原因分布。',
    subtasks: [], comments: []
  },
  {
    id: 'T-307', projectId: 'p3', title: '审批 AutoWonder 资源扩容申请',
    status: 'todo', priority: 'P2', assignee: 'alan', reporter: 'sophie',
    start: '2026-12-16', due: '2026-12-18', tags: ['管理', '审批'],
    desc: '审批 AutoWonder 测试环境执行器扩容申请（+4 节点）。',
    subtasks: [], comments: []
  },

  /* ---------- p4 SSO 统一登录接入 ---------- */
  {
    id: 'T-401', projectId: 'p4', title: '登录回调票据校验',
    status: 'doing', priority: 'P0', assignee: 'leo', reporter: 'kevin',
    start: '2026-12-08', due: '2026-12-18', tags: ['安全', '后端'],
    desc: '严格校验 SSO 回调票据签名、有效期与一次性消费，防止重放。',
    subtasks: [
      { text: '票据签名校验', done: true },
      { text: '重放拦截与日志', done: true },
      { text: '异常分支单元测试', done: false }
    ],
    comments: []
  },
  {
    id: 'T-402', projectId: 'p4', title: '登出后本地会话清理',
    status: 'review', priority: 'P1', assignee: 'sophie', reporter: 'leo',
    start: '2026-12-04', due: '2026-12-16', tags: ['后端'],
    desc: 'SSO 触发登出时，同步清理本地会话与刷新令牌。',
    subtasks: [], comments: []
  },
  {
    id: 'T-403', projectId: 'p4', title: '未授权访问的 401 跳转',
    status: 'todo', priority: 'P1', assignee: 'leo', reporter: 'kevin',
    start: '2026-12-19', due: '2026-12-21', tags: ['前端', '安全'],
    desc: '未登录访问受保护页面时自动跳转 SSO 登录页并保留回跳地址。',
    subtasks: [], comments: []
  },
  {
    id: 'T-404', projectId: 'p4', title: 'SSO 接入联调测试',
    status: 'todo', priority: 'P1', assignee: 'ryan', reporter: 'leo',
    start: '2026-12-21', due: '2026-12-22', tags: ['测试'],
    desc: '与身份团队联调登录、回调、登出与异常场景。',
    subtasks: [], comments: []
  },
  {
    id: 'T-405', projectId: 'p4', title: '旧账号迁移与映射表',
    status: 'done', priority: 'P2', assignee: 'eric', reporter: 'alan',
    start: '2026-11-26', due: '2026-12-12', tags: ['数据'], completed: '2026-12-12',
    desc: '整理旧账号与 SSO 账号映射表，完成一次性数据迁移。',
    subtasks: [], comments: []
  },
  {
    id: 'T-406', projectId: 'p4', title: '确认 SSO 上线窗口',
    status: 'doing', priority: 'P1', assignee: 'alan', reporter: 'leo',
    start: '2026-12-16', due: '2026-12-22', tags: ['管理', '发布'],
    desc: '与运维、安全团队确认 SSO 切换的上线窗口与回滚预案。',
    subtasks: [], comments: []
  },
  {
    id: 'T-407', projectId: 'p4', title: '完成 SSO 安全评审签字',
    status: 'done', priority: 'P2', assignee: 'alan', reporter: 'kevin',
    start: '2026-12-08', due: '2026-12-15', tags: ['管理', '安全'], completed: '2026-12-15',
    desc: '组织安全评审并完成签字确认。',
    subtasks: [], comments: []
  },

  /* ---------- p5 Terraform 模块引擎 v2 ---------- */
  {
    id: 'T-501', projectId: 'p5', title: 'HCL 变量解析器重构',
    status: 'todo', priority: 'P1', assignee: 'kevin', reporter: 'kevin',
    start: '2026-12-22', due: '2027-01-08', tags: ['架构', '解析'],
    desc: '重构 HCL 变量解析器，支持变量引用与默认值继承。',
    subtasks: [], comments: []
  },
  {
    id: 'T-502', projectId: 'p5', title: '模块依赖图可视化',
    status: 'todo', priority: 'P2', assignee: 'sophie', reporter: 'kevin',
    start: '2027-01-04', due: '2027-01-15', tags: ['前端'],
    desc: '将 Terraform 模块依赖关系以有向图形式展示。',
    subtasks: [], comments: []
  },
  {
    id: 'T-503', projectId: 'p5', title: 'terraform plan 预览接口',
    status: 'todo', priority: 'P1', assignee: 'mia', reporter: 'kevin',
    start: '2027-01-05', due: '2027-01-20', tags: ['后端'],
    desc: '提供 plan 预览接口，返回资源变更摘要。',
    subtasks: [], comments: []
  },
  {
    id: 'T-504', projectId: 'p5', title: 'v2 技术方案评审',
    status: 'doing', priority: 'P2', assignee: 'kevin', reporter: 'alan',
    start: '2026-12-14', due: '2026-12-19', tags: ['评审'],
    desc: '组织 Terraform 模块引擎 v2 技术方案评审会。',
    subtasks: [], comments: []
  },

  /* ---------- p6 GCCP 官网与品牌升级 ---------- */
  {
    id: 'T-601', projectId: 'p6', title: '品牌视觉规范与设计令牌',
    status: 'done', priority: 'P1', assignee: 'grace', reporter: 'alan',
    start: '2026-09-10', due: '2026-11-10', tags: ['设计'], completed: '2026-11-10',
    desc: '输出 GCCP 品牌视觉规范与设计令牌（颜色、字体、圆角、阴影）。',
    subtasks: [], comments: []
  },
  {
    id: 'T-602', projectId: 'p6', title: '产品流程介绍页',
    status: 'done', priority: 'P1', assignee: 'leo', reporter: 'grace',
    start: '2026-10-12', due: '2026-11-20', tags: ['前端'], completed: '2026-11-20',
    desc: '以流程图形式介绍 GCCP 从申请到交付的完整流程。',
    subtasks: [], comments: []
  },
  {
    id: 'T-603', projectId: 'p6', title: 'CIO 演示导览脚本',
    status: 'done', priority: 'P2', assignee: 'eric', reporter: 'grace',
    start: '2026-11-10', due: '2026-11-26', tags: ['文档'], completed: '2026-11-26',
    desc: '编写 CIO 演示导览脚本与演示路径说明。',
    subtasks: [], comments: []
  }
];

/* 全局动态流 */
window.ACTIVITY = [
  { who: 'leo',    type: 'move',    text: '将「资源画布拖拽交互优化」移动到 进行中',        at: '10 分钟前',  projectId: 'p1' },
  { who: 'mia',    type: 'comment', text: '在「认证产品向导第 3 步校验规则」中发表了评论',  at: '32 分钟前',  projectId: 'p2' },
  { who: 'grace',  type: 'create',  text: '创建了任务「评审 Mahjong 迭代范围与排期」',      at: '1 小时前',   projectId: 'p1' },
  { who: 'sophie', type: 'done',    text: '完成了「运行状态看板 v1」',                         at: '2 小时前',   projectId: 'p3' },
  { who: 'kevin',  type: 'comment', text: '在「执行器 TLS 证书轮换方案」中更新了进展',        at: '昨天 17:20', projectId: 'p3' },
  { who: 'ryan',   type: 'move',    text: '领取了「SSO 接入联调测试」',                        at: '昨天 15:02', projectId: 'p4' },
  { who: 'alan',   type: 'done',    text: '完成了「完成 SSO 安全评审签字」',                   at: '12-15',      projectId: 'p4' }
];
