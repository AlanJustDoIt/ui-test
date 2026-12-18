// AI-Generated: Qoder Agent 2026-12-17
/* ============================================================
   GCCP TaskHub · 核心领域逻辑（纯函数，无 DOM 依赖）
   浏览器：window.TaskHubCore；Node：require('./core.js')
   ============================================================ */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TaskHubCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PROJ_STATUS = {
    active: { label: '进行中', cls: 'st-active' },
    planning: { label: '规划中', cls: 'st-planning' },
    done: { label: '已完成', cls: 'st-finished' }
  };
  const HEALTH = {
    good: { label: '正常', cls: 'health-good' },
    warn: { label: '需关注', cls: 'health-warn' },
    risk: { label: '有风险', cls: 'health-risk' }
  };
  const STATUS_META = {
    todo: { label: '待办', color: '#8fa096' },
    doing: { label: '进行中', color: '#00a758' },
    review: { label: '评审中', color: '#7c5cf0' },
    done: { label: '已完成', color: '#007a43' }
  };
  const STATUS_ORDER = ['todo', 'doing', 'review', 'done'];
  const PRIORITY_META = {
    P0: { label: '紧急', cls: 'p0' },
    P1: { label: '高', cls: 'p1' },
    P2: { label: '中', cls: 'p2' },
    P3: { label: '低', cls: 'p3' }
  };
  const CAPACITY = 5;
  const TL_START = '2026-12-01';
  const TL_WEEKS = 9;
  const TL_DAYS = TL_WEEKS * 7;
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, c => ESC_MAP[c]);
  }

  /* ---------------- 日期工具 ---------------- */
  function d2n(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return Date.UTC(y, m - 1, d) / 86400000;
  }
  function daysBetween(a, b) { return d2n(b) - d2n(a); }
  function addDays(iso, n) {
    const d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function fmtMD(iso) { return iso ? iso.slice(5) : ''; }
  function dateCN(today) {
    const d = new Date(today + 'T00:00:00');
    const wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 · ${wd}`;
  }

  /* ---------------- 状态字典与查找 ---------------- */
  function createState(source) {
    const src = source || {};
    const state = {
      today: src.TODAY || src.today || '2026-12-17',
      currentUser: src.CURRENT_USER || src.currentUser || 'alan',
      users: src.USERS || src.users || {},
      projects: src.PROJECTS || src.projects || [],
      tasks: src.TASKS || src.tasks || [],
      activity: src.ACTIVITY || src.activity || []
    };
    state.status = src.STATUS || src.status || STATUS_META;
    state.statusOrder = src.STATUS_ORDER || src.statusOrder || STATUS_ORDER;
    state.priority = src.PRIORITY || src.priority || PRIORITY_META;
    return state;
  }
  function findUser(state, id) {
    return state.users[id] || { id, name: id || '—', initials: '?', color: '#8fa096', role: '' };
  }
  function findProject(state, id) {
    return state.projects.find(p => p.id === id) || { id, name: '—', code: '—', color: '#8fa096', members: [] };
  }
  function findTask(state, id) {
    return state.tasks.find(t => t.id === id);
  }
  function statusOf(state, s) {
    return (state.status && state.status[s]) || STATUS_META[s] || STATUS_META.todo;
  }
  function priorityOf(state, p) {
    return (state.priority && state.priority[p]) || PRIORITY_META[p] || PRIORITY_META.P2;
  }
  function statusOrderOf(state) {
    return state.statusOrder || STATUS_ORDER;
  }

  /* ---------------- 逾期 / 临期 / 完成度 / 健康度 ---------------- */
  function isOverdue(state, task) {
    return task.status !== 'done' && task.due < state.today;
  }

  function dueInfo(state, task) {
    if (task.status === 'done') {
      const d = task.completed || task.due;
      return { cls: '', text: `完成于 ${fmtMD(d)}`, short: `${fmtMD(d)} 完成` };
    }
    const diff = daysBetween(state.today, task.due);
    if (diff < 0) return { cls: 'overdue', text: `${fmtMD(task.due)} · 逾期 ${-diff} 天`, short: `逾期 ${-diff} 天` };
    if (diff === 0) return { cls: 'soon', text: '今天到期', short: '今天' };
    if (diff === 1) return { cls: 'soon', text: '明天到期', short: '明天' };
    if (diff <= 7) return { cls: 'soon', text: `${fmtMD(task.due)} · ${diff} 天后`, short: `${diff} 天后` };
    return { cls: '', text: fmtMD(task.due), short: fmtMD(task.due) };
  }

  function statusWeight(task) {
    if (task.status === 'done') return 1;
    if (task.status === 'review') return 0.75;
    if (task.status === 'doing') return 0.5;
    return 0;
  }
  function projectTasks(state, projectId) {
    return state.tasks.filter(t => t.projectId === projectId);
  }
  function projectProgress(state, projectId) {
    const ts = projectTasks(state, projectId);
    if (!ts.length) return 0;
    return Math.round(ts.reduce((s, t) => s + statusWeight(t), 0) / ts.length * 100);
  }
  function overallProgress(state) {
    if (!state.tasks.length) return 0;
    return Math.round(state.tasks.reduce((s, t) => s + statusWeight(t), 0) / state.tasks.length * 100);
  }
  function computeHealth(state, projectId) {
    const overdue = projectTasks(state, projectId).filter(t => isOverdue(state, t));
    const p0Serious = overdue.some(t => t.priority === 'P0' && daysBetween(t.due, state.today) >= 2);
    if (p0Serious || overdue.length >= 2) return 'risk';
    if (overdue.length === 1) return 'warn';
    return 'good';
  }
  function projectStats(state, projectId) {
    const ts = projectTasks(state, projectId);
    const counts = { todo: 0, doing: 0, review: 0, done: 0 };
    ts.forEach(t => { counts[t.status] = (counts[t.status] || 0) + 1; });
    return {
      total: ts.length,
      todo: counts.todo,
      doing: counts.doing,
      review: counts.review,
      done: counts.done,
      open: ts.length - counts.done,
      overdue: ts.filter(t => isOverdue(state, t)).length,
      pct: projectProgress(state, projectId),
      health: computeHealth(state, projectId)
    };
  }

  function memberWorkload(state, userId) {
    const open = state.tasks.filter(t => t.assignee === userId && t.status !== 'done');
    const active = open.filter(t => t.status === 'doing' || t.status === 'review').length;
    const done = state.tasks.filter(t => t.assignee === userId && t.status === 'done').length;
    const overdue = open.filter(t => isOverdue(state, t)).length;
    const pct = Math.min(100, Math.round(open.length / CAPACITY * 100));
    const level = pct >= 100 ? 'high' : pct >= 70 ? 'warn' : 'ok';
    const levelLabel = level === 'high' ? '负荷过高' : level === 'warn' ? '负荷偏高' : '负荷正常';
    return { open: open.length, active, done, overdue, pct, level, levelLabel };
  }

  /* ---------------- 列表 / 看板 / 时间线模型 ---------------- */
  function filteredProjects(state, filter, search) {
    let list = state.projects.slice();
    const f = filter || 'all';
    if (f === 'active' || f === 'planning' || f === 'done') list = list.filter(p => p.status === f);
    else if (f === 'risk') list = list.filter(p => computeHealth(state, p.id) !== 'good');
    const q = String(search || '').trim().toLowerCase();
    if (q) list = list.filter(p => (p.name + ' ' + p.code + ' ' + p.desc).toLowerCase().includes(q));
    return list;
  }
  function projectFilterCounts(state) {
    return {
      all: state.projects.length,
      active: state.projects.filter(p => p.status === 'active').length,
      planning: state.projects.filter(p => p.status === 'planning').length,
      done: state.projects.filter(p => p.status === 'done').length,
      risk: state.projects.filter(p => computeHealth(state, p.id) !== 'good').length
    };
  }
  function boardColumns(state, projectId) {
    const ts = projectTasks(state, projectId);
    return statusOrderOf(state).map(st => {
      const meta = statusOf(state, st);
      return {
        status: st,
        label: meta.label,
        color: meta.color,
        tasks: ts.filter(t => t.status === st).sort((a, b) => a.due.localeCompare(b.due))
      };
    });
  }
  function projectListTasks(state, projectId) {
    return projectTasks(state, projectId).slice().sort((a, b) => a.due.localeCompare(b.due));
  }
  function timelineModel(state, projectId) {
    const ts = projectTasks(state, projectId).slice().sort((a, b) => {
      const rank = t => (t.status === 'done' ? 1 : 0);
      return rank(a) - rank(b) || a.start.localeCompare(b.start) || a.due.localeCompare(b.due);
    });
    const weeks = [];
    for (let i = 0; i < TL_WEEKS; i++) weeks.push(fmtMD(addDays(TL_START, i * 7)));
    const todayPct = Math.max(0, Math.min(1, daysBetween(TL_START, state.today) / TL_DAYS));
    const tlEnd = addDays(TL_START, TL_DAYS);
    const rows = ts.map(t => {
      const start = t.start < TL_START ? TL_START : t.start;
      const end = t.due > tlEnd ? tlEnd : t.due;
      const left = daysBetween(TL_START, start) / TL_DAYS * 100;
      const width = Math.max((daysBetween(start, end) + 1) / TL_DAYS * 100, 3.5);
      return {
        task: t,
        left: Number(left.toFixed(2)),
        width: Number(width.toFixed(2)),
        overdue: isOverdue(state, t),
        due: dueInfo(state, t)
      };
    });
    return { weeks, todayPct, rows, start: TL_START, end: tlEnd };
  }

  /* ---------------- 工作台 / 我的任务 / 团队 / 搜索 ---------------- */
  function dashboardStats(state) {
    const active = state.tasks.filter(t => t.status === 'doing' || t.status === 'review');
    const todoCount = state.tasks.filter(t => t.status === 'todo').length;
    const overdue = state.tasks.filter(t => isOverdue(state, t));
    const dueSoon = state.tasks.filter(t => t.status !== 'done' && t.due >= state.today && daysBetween(state.today, t.due) <= 7);
    const dueToday = state.tasks.filter(t => t.status !== 'done' && t.due === state.today);
    const doneCount = state.tasks.filter(t => t.status === 'done').length;
    const myOpen = state.tasks
      .filter(t => t.assignee === state.currentUser && t.status !== 'done')
      .sort((a, b) => a.due.localeCompare(b.due));
    return {
      active: active.length,
      todoCount,
      overdue: overdue.length,
      dueSoon: dueSoon.length,
      dueToday: dueToday.length,
      done: doneCount,
      overall: overallProgress(state),
      myOpen
    };
  }
  function dashboardProjects(state) {
    const rank = p => (p.status === 'done' ? 2 : p.status === 'planning' ? 1 : 0);
    return state.projects.slice().sort((a, b) => rank(a) - rank(b));
  }
  function dashboardLoads(state) {
    return Object.values(state.users).map(u => {
      const open = state.tasks.filter(t => t.assignee === u.id && t.status !== 'done').length;
      return { user: u, open, pct: Math.min(100, Math.round(open / CAPACITY * 100)) };
    }).sort((a, b) => b.open - a.open).slice(0, 6);
  }
  function myTasksData(state, filter) {
    const mine = state.tasks.filter(t => t.assignee === state.currentUser);
    const open = mine.filter(t => t.status !== 'done');
    const overdue = mine.filter(t => isOverdue(state, t));
    const done = mine.filter(t => t.status === 'done');
    const dueSoon = open.filter(t => t.due >= state.today && daysBetween(state.today, t.due) <= 7);
    const counts = {
      all: mine.length,
      todo: mine.filter(t => t.status === 'todo').length,
      doing: mine.filter(t => t.status === 'doing').length,
      review: mine.filter(t => t.status === 'review').length,
      done: done.length
    };
    return { mine, open, overdue, done, dueSoon, counts };
  }
  function myTasksGroups(state, filter) {
    const data = myTasksData(state, filter);
    const f = filter || 'all';
    const list = f === 'all' ? data.mine.slice() : data.mine.filter(t => t.status === f);
    if (!list.length) return [];
    const order = f === 'all' ? ['doing', 'todo', 'review', 'done'] : [f];
    return order.map(st => {
      const meta = statusOf(state, st);
      return {
        status: st,
        label: meta.label,
        color: meta.color,
        items: list.filter(t => t.status === st).sort((a, b) => a.due.localeCompare(b.due))
      };
    }).filter(g => g.items.length);
  }
  function teamMembers(state) {
    return Object.values(state.users).map((u, idx) => {
      const w = memberWorkload(state, u.id);
      return { user: u, idx, ...w };
    }).sort((a, b) => b.open - a.open || a.idx - b.idx)
      .map(({ idx, ...rest }) => rest);
  }
  function searchTasks(state, raw) {
    const q = String(raw || '').trim().toLowerCase();
    if (!q) return state.tasks.slice(0, 8);
    const matched = state.tasks.filter(t => {
      const p = findProject(state, t.projectId);
      const assignee = findUser(state, t.assignee);
      return (t.title + ' ' + t.id + ' ' + (t.tags || []).join(' ') + ' ' + p.name + ' ' + p.code + ' ' + assignee.name)
        .toLowerCase().includes(q);
    });
    return matched.slice(0, 12);
  }
  function subtaskStats(task) {
    const subs = task.subtasks || [];
    const done = subs.filter(s => s.done).length;
    return { done, total: subs.length, pct: subs.length ? Math.round(done / subs.length * 100) : 0 };
  }
  function nextTaskId(state) {
    const nextNum = state.tasks.reduce((max, t) => {
      const n = parseInt(String(t.id).split('-')[1], 10);
      return Number.isFinite(n) ? Math.max(max, n) : max;
    }, 600) + 1;
    return 'T-' + nextNum;
  }

  /* ---------------- 写操作与深链 ---------------- */
  function logActivity(state, who, type, text, projectId) {
    state.activity.unshift({ who, type, text, at: '刚刚', projectId });
    if (state.activity.length > 20) state.activity.length = 20;
  }

  function moveTask(state, taskId, newStatus) {
    const t = findTask(state, taskId);
    if (!t || !statusOrderOf(state).includes(newStatus) || t.status === newStatus) return { changed: false };
    t.status = newStatus;
    if (newStatus === 'done') t.completed = state.today;
    else delete t.completed;
    const label = statusOf(state, newStatus).label;
    logActivity(state, state.currentUser, newStatus === 'done' ? 'done' : 'move',
      `将「${t.title}」移动到 ${label}`, t.projectId);
    return { changed: true, task: t, toast: `「${t.title}」已移至 ${label}` };
  }

  function toggleMine(state, taskId) {
    const t = findTask(state, taskId);
    if (!t) return { changed: false };
    if (t.status === 'done') {
      t.status = 'doing';
      delete t.completed;
      logActivity(state, state.currentUser, 'move', `将「${t.title}」恢复到 进行中`, t.projectId);
      return { changed: true, task: t, toast: `「${t.title}」已恢复为 进行中` };
    }
    t.status = 'done';
    t.completed = state.today;
    logActivity(state, state.currentUser, 'done', `完成了「${t.title}」`, t.projectId);
    return { changed: true, task: t, toast: `已完成「${t.title}」` };
  }

  function completeQuick(state, taskId) {
    const t = findTask(state, taskId);
    if (!t || t.status === 'done') return { changed: false };
    t.status = 'done';
    t.completed = state.today;
    logActivity(state, state.currentUser, 'done', `完成了「${t.title}」`, t.projectId);
    return { changed: true, task: t, toast: `已完成「${t.title}」` };
  }

  function updateTaskField(state, taskId, field, value) {
    const t = findTask(state, taskId);
    if (!t) return { changed: false };
    if (field === 'status') {
      if (!statusOrderOf(state).includes(value) || t.status === value) return { changed: false };
      t.status = value;
      if (value === 'done') t.completed = state.today;
      else delete t.completed;
      const label = statusOf(state, value).label;
      logActivity(state, state.currentUser, value === 'done' ? 'done' : 'move',
        `将「${t.title}」移动到 ${label}`, t.projectId);
      return { changed: true, task: t, toast: `「${t.title}」已更新为 ${label}` };
    }
    if (field === 'priority') {
      const prioDict = state.priority || PRIORITY_META;
      if (!Object.prototype.hasOwnProperty.call(prioDict, value)) return { changed: false };
      t.priority = value;
      return { changed: true, task: t, toast: '优先级已更新' };
    }
    if (field === 'assignee') {
      if (!state.users[value] || t.assignee === value) return { changed: false };
      t.assignee = value;
      const name = findUser(state, value).name;
      logActivity(state, state.currentUser, 'move', `将「${t.title}」分配给 ${name}`, t.projectId);
      return { changed: true, task: t, toast: `已分配给 ${name}` };
    }
    if (field === 'due') {
      if (!value || t.due === value) return { changed: false };
      t.due = value;
      return { changed: true, task: t, toast: '截止日期已更新' };
    }
    return { changed: false };
  }

  function toggleSubtask(state, taskId, index, done) {
    const t = findTask(state, taskId);
    if (!t || !t.subtasks || !t.subtasks[index]) return { changed: false };
    t.subtasks[index].done = Boolean(done);
    return { changed: true, task: t };
  }

  function addSubtask(state, taskId, text) {
    const t = findTask(state, taskId);
    if (!t) return { added: false };
    const clean = String(text == null ? '' : text).trim();
    if (!clean) return { added: false, focus: true };
    t.subtasks = t.subtasks || [];
    t.subtasks.push({ text: clean, done: false });
    return { added: true, task: t };
  }

  function addComment(state, taskId, text) {
    const t = findTask(state, taskId);
    if (!t) return { added: false };
    const clean = String(text == null ? '' : text).trim();
    if (!clean) return { added: false, focus: true };
    t.comments = t.comments || [];
    t.comments.push({ who: state.currentUser, at: '刚刚', text: clean });
    logActivity(state, state.currentUser, 'comment', `在「${t.title}」中发表了评论`, t.projectId);
    return { added: true, task: t, toast: '评论已发送' };
  }

  function createTask(state, form) {
    const input = form || {};
    const errors = {};
    const title = String(input.title == null ? '' : input.title).trim();
    if (!title) errors.title = '请输入任务标题';
    else if (title.length > 60) errors.title = '任务标题不能超过 60 字';
    const projectId = String(input.projectId == null ? '' : input.projectId);
    if (!state.projects.some(p => p.id === projectId)) errors.projectId = '请选择有效的所属项目';
    const assignee = String(input.assignee == null ? '' : input.assignee);
    if (!state.users[assignee]) errors.assignee = '请选择有效的负责人';
    const due = String(input.due == null ? '' : input.due).trim();
    if (!due) errors.due = '请选择截止日期';
    if (Object.keys(errors).length) return { ok: false, errors };
    const prioDict = state.priority || PRIORITY_META;
    const priority = input.priority && Object.prototype.hasOwnProperty.call(prioDict, input.priority)
      ? input.priority : 'P2';
    const status = input.status === 'doing' ? 'doing' : 'todo';
    const rawTags = Array.isArray(input.tags)
      ? input.tags
      : String(input.tags == null ? '' : input.tags).split(/[,，]/);
    const tags = rawTags.map(s => String(s).trim()).filter(Boolean);
    const nt = {
      id: nextTaskId(state),
      projectId,
      title,
      status,
      priority,
      assignee,
      reporter: state.currentUser,
      start: state.today,
      due,
      tags,
      desc: String(input.desc == null ? '' : input.desc).trim(),
      subtasks: [],
      comments: []
    };
    state.tasks.unshift(nt);
    logActivity(state, state.currentUser, 'create', `创建了任务「${title}」`, nt.projectId);
    return { ok: true, task: nt, toast: `任务「${title}」已创建` };
  }

  function defaultTaskDraft(state, projectId, status) {
    const proj = projectId && state.projects.some(p => p.id === projectId)
      ? projectId
      : ((state.projects.find(p => p.status === 'active') || state.projects[0] || {}).id || '');
    return {
      projectId: proj,
      assigneeId: state.currentUser,
      priority: 'P2',
      status: status === 'doing' ? 'doing' : 'todo',
      due: addDays(state.today, 5)
    };
  }

  function parseHash(hash, state) {
    const raw = String(hash || '').replace(/^#/, '');
    if (!raw) return null;
    const parts = {};
    raw.split('&').forEach(kv => {
      const idx = kv.indexOf('=');
      const k = idx >= 0 ? kv.slice(0, idx) : kv;
      const v = idx >= 0 ? kv.slice(idx + 1) : 'true';
      parts[k] = v || 'true';
    });
    const pages = ['dashboard', 'projects', 'my-tasks', 'team'];
    const projectViews = ['board', 'list', 'timeline'];
    if (parts.project && state.projects.some(p => p.id === parts.project)) {
      return {
        view: 'project',
        projectId: parts.project,
        projectView: projectViews.includes(parts.view) ? parts.view : 'board'
      };
    }
    if (parts.task && findTask(state, parts.task)) {
      const route = { taskId: parts.task };
      if (pages.includes(parts.page)) route.view = parts.page;
      return route;
    }
    if (pages.includes(parts.page)) return { view: parts.page };
    return null;
  }

  function activityFor(state, t) {
    const items = [];
    items.push({ text: `${findUser(state, t.reporter).name} 创建了任务，计划 ${t.start} 开始`, at: t.start });
    if (t.status === 'doing') items.push({ text: `${findUser(state, t.assignee).name} 开始处理任务`, at: '进行中' });
    if (t.status === 'review') items.push({ text: '已提交评审，等待确认', at: '评审中' });
    if (t.status === 'done') items.push({ text: '任务已完成', at: t.completed || t.due });
    if (isOverdue(state, t)) items.push({ text: `已超过截止日期 ${t.due}`, at: state.today });
    return items.reverse();
  }

  const api = {
    PROJ_STATUS, HEALTH, CAPACITY, TL_START, TL_WEEKS, TL_DAYS,
    STATUS_META, PRIORITY_META,
    esc, d2n, daysBetween, addDays, fmtMD, dateCN, isOverdue, dueInfo,
    statusWeight, projectTasks, projectProgress, overallProgress, computeHealth, projectStats,
    memberWorkload, filteredProjects, projectFilterCounts, boardColumns, projectListTasks,
    timelineModel, dashboardStats, dashboardProjects, dashboardLoads, myTasksData,
    myTasksGroups, teamMembers, searchTasks, subtaskStats, nextTaskId,
    createState, findUser, findProject, findTask, statusOf, priorityOf,
    logActivity, moveTask, toggleMine, completeQuick, updateTaskField, toggleSubtask,
    addSubtask, addComment, createTask, defaultTaskDraft, parseHash, activityFor
  };
  return api;
});
