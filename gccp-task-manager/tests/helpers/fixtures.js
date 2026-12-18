// AI-Generated: Qoder Agent 2026-12-17
'use strict';

function makeState(overrides = {}) {
  const users = overrides.users || {
    alan: { id: 'alan', name: 'Alan Chen', role: 'CIO · 项目群负责人', color: '#007a43', initials: 'AC' },
    grace: { id: 'grace', name: 'Grace Lin', role: '产品负责人', color: '#0e8fc7', initials: 'GL' },
    leo: { id: 'leo', name: 'Leo Zhang', role: '前端工程师', color: '#7c5cf0', initials: 'LZ' },
    mia: { id: 'mia', name: 'Mia Wu', role: '后端工程师', color: '#d98a12', initials: 'MW' }
  };
  const projects = overrides.projects || [
    {
      id: 'p1', code: 'MJ-2.0', name: 'Mahjong 云控制台 2.0', desc: '新一代云资源控制台',
      status: 'active', health: 'good', owner: 'grace', members: ['grace', 'leo', 'alan'],
      start: '2026-10-05', due: '2026-12-30', color: '#00a758'
    },
    {
      id: 'p2', code: 'CP-12', name: 'Certified Products 认证中心', desc: '认证产品向导与目录管理',
      status: 'active', health: 'risk', owner: 'mia', members: ['mia', 'leo', 'alan'],
      start: '2026-11-02', due: '2027-01-15', color: '#0e8fc7'
    },
    {
      id: 'p5', code: 'TF-05', name: 'Terraform 模块引擎 v2', desc: 'HCL 解析与模块编排',
      status: 'planning', health: 'good', owner: 'leo', members: ['leo'],
      start: '2026-12-14', due: '2027-02-28', color: '#d98a12'
    },
    {
      id: 'p6', code: 'WEB-03', name: 'GCCP 官网与品牌升级', desc: '品牌视觉焕新',
      status: 'done', health: 'good', owner: 'grace', members: ['grace'],
      start: '2026-09-01', due: '2026-11-28', color: '#5b66d6'
    }
  ];
  const tasks = overrides.tasks || [
    {
      id: 'T-101', projectId: 'p1', title: '资源画布拖拽交互优化', status: 'doing', priority: 'P1',
      assignee: 'leo', reporter: 'grace', start: '2026-12-08', due: '2026-12-19',
      tags: ['前端', '交互'], desc: '优化拖拽体验',
      subtasks: [{ text: '吸附参考线', done: true }, { text: '撤销重做', done: false }],
      comments: [{ who: 'grace', at: '今天 09:42', text: '对齐参考线偏移' }]
    },
    {
      id: 'T-102', projectId: 'p1', title: '审批工作台批量审批', status: 'done', priority: 'P1',
      assignee: 'alan', reporter: 'grace', start: '2026-12-09', due: '2026-12-22',
      completed: '2026-12-12', tags: ['后端'], desc: '批量审批',
      subtasks: [], comments: []
    },
    {
      id: 'T-201', projectId: 'p2', title: '参数表单 JSON Schema 动态渲染', status: 'doing', priority: 'P1',
      assignee: 'leo', reporter: 'mia', start: '2026-12-02', due: '2026-12-15',
      tags: ['前端', '表单'], desc: '动态表单',
      subtasks: [{ text: '基础字段', done: true }], comments: []
    },
    {
      id: 'T-202', projectId: 'p2', title: '认证产品向导第 3 步校验规则', status: 'review', priority: 'P0',
      assignee: 'mia', reporter: 'grace', start: '2026-12-04', due: '2026-12-16',
      tags: ['后端', '校验'], desc: '服务端校验',
      subtasks: [], comments: []
    },
    {
      id: 'T-203', projectId: 'p2', title: '产品目录搜索与分类筛选', status: 'todo', priority: 'P2',
      assignee: 'mia', reporter: 'mia', start: '2026-12-01', due: '2026-12-20',
      tags: ['前端'], desc: '目录搜索', subtasks: [], comments: []
    },
    {
      id: 'T-204', projectId: 'p2', title: '模板导入 / 导出接口', status: 'todo', priority: 'P2',
      assignee: 'mia', reporter: 'leo', start: '2026-12-22', due: '2026-12-28',
      tags: ['后端'], desc: '模板导入导出', subtasks: [], comments: []
    },
    {
      id: 'T-301', projectId: 'p5', title: 'HCL 变量解析器重构', status: 'todo', priority: 'P1',
      assignee: 'leo', reporter: 'leo', start: '2026-12-22', due: '2027-01-08',
      tags: ['架构'], desc: '解析器重构', subtasks: [], comments: []
    },
    {
      id: 'T-601', projectId: 'p6', title: '品牌视觉规范与设计令牌', status: 'done', priority: 'P1',
      assignee: 'grace', reporter: 'alan', start: '2026-09-10', due: '2026-11-10',
      completed: '2026-11-10', tags: ['设计'], desc: '视觉规范', subtasks: [], comments: []
    }
  ];
  const activity = overrides.activity || [
    { who: 'leo', type: 'move', text: '将「资源画布拖拽交互优化」移动到 进行中', at: '10 分钟前', projectId: 'p1' }
  ];
  return {
    today: overrides.today || '2026-12-17',
    currentUser: overrides.currentUser || 'alan',
    users,
    projects,
    tasks,
    activity
  };
}

module.exports = { makeState };
