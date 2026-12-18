// AI-Generated: Qoder Agent 2026-12-17
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { loadBrowserScripts } = require('./helpers/sandbox');
const Core = require('../prototype/core');
const Views = require('../prototype/views');

const DATA = path.join(__dirname, '..', 'prototype', 'data.js');
const count = (html, pattern) => (html.match(pattern) || []).length;
const freshWindow = () => loadBrowserScripts([DATA]);

test('AC-1 baseline dataset and dashboard numbers match the PRD', () => {
  const win = freshWindow();
  assert.equal(Object.keys(win.USERS).length, 8);
  assert.equal(win.PROJECTS.length, 6);
  assert.equal(win.TASKS.length, 36);
  assert.equal(win.ACTIVITY.length, 7);
  assert.equal(win.TODAY, '2026-12-17');
  assert.equal(win.CURRENT_USER, 'alan');

  const state = Core.createState(win);
  const stats = Core.dashboardStats(state);
  assert.equal(stats.active, 14);
  assert.equal(stats.todoCount, 13);
  assert.equal(stats.overdue, 3);
  assert.equal(stats.dueSoon, 15);
  assert.equal(stats.dueToday, 0);
  assert.equal(stats.done, 9);
  assert.equal(stats.overall, 47);
  assert.deepEqual(Array.from(stats.myOpen.map(t => t.id)), ['T-108', 'T-307', 'T-207', 'T-406']);

  const html = Views.dashboardHTML(state);
  assert.equal(count(html, /class="proj-row"/g), 6);
  assert.equal(count(html, /class="todo-item"/g), 4);
  assert.equal(count(html, /class="load-row"/g), 6);
  assert.equal(count(html, /class="feed-item"/g), 7);
  assert.match(html, /Good afternoon, Alan/);
  assert.match(html, /共 36 个任务 · 6 个项目/);
  assert.match(html, /另有 <b>13<\/b> 项待办排队中/);
  assert.match(html, /其中今天到期 <b>0<\/b> 项/);
  assert.match(html, /需要尽快处理/);
  assert.match(html, /<div class="hero-panel-num">47%<\/div>/);
  assert.match(html, /未来 7 天有 <b>15<\/b> 项任务到期，<b>3<\/b> 项已逾期/);
});

test('AC-2 project risk filter shows 2 projects and SSO search matches SSO projects', () => {
  const state = Core.createState(freshWindow());
  assert.deepEqual(Array.from(Core.filteredProjects(state, 'risk', '').map(p => p.id)), ['p2', 'p4']);
  assert.equal(Core.projectFilterCounts(state).risk, 2);
  const riskCards = Views.projectCardsHTML(state, 'risk', '');
  assert.equal(count(riskCards, /class="proj-card"/g), 2);
  assert.match(riskCards, /Certified Products 认证中心/);
  assert.match(riskCards, /SSO 统一登录接入/);

  assert.deepEqual(Array.from(Core.filteredProjects(state, 'all', 'SSO').map(p => p.id)), ['p4']);
  const ssoCards = Views.projectCardsHTML(state, 'all', 'SSO');
  assert.equal(count(ssoCards, /class="proj-card"/g), 1);
  assert.match(ssoCards, /SSO-11/);

  const page = Views.projectsPageHTML(state, { filter: 'all', search: 'SSO' });
  assert.match(page, /有风险<span class="n">2<\/span>/);
  assert.equal(count(page, /class="proj-card"/g), 1);
});

test('AC-3 moving T-104 from todo to doing updates columns, progress, toast and feed', () => {
  const state = Core.createState(freshWindow());
  const before = Views.projectDetailHTML(state, 'p1', 'board');
  assert.match(before, /data-status="todo"[\s\S]*<span class="col-n">2<\/span>/);
  assert.match(before, /data-status="doing"[\s\S]*<span class="col-n">3<\/span>/);
  assert.match(before, /53%/);

  const result = Core.moveTask(state, 'T-104', 'doing');
  assert.equal(result.changed, true);
  assert.equal(result.toast, '「我的申请列表筛选与分页」已移至 进行中');
  assert.deepEqual(state.activity[0], {
    who: 'alan', type: 'move', text: '将「我的申请列表筛选与分页」移动到 进行中', at: '刚刚', projectId: 'p1'
  });

  const after = Views.projectDetailHTML(state, 'p1', 'board');
  assert.match(after, /data-status="todo"[\s\S]*<span class="col-n">1<\/span>/);
  assert.match(after, /data-status="doing"[\s\S]*<span class="col-n">4<\/span>/);
  assert.match(after, /59%/);
  const feed = Views.dashboardHTML(state);
  assert.match(feed, /刚刚 · MJ-2\.0[\s\S]*|将「我的申请列表筛选与分页」移动到 进行中/);
  assert.match(feed, /<b>Alan Chen<\/b> 将「我的申请列表筛选与分页」移动到 进行中/);
  assert.match(feed, /刚刚 · MJ-2\.0/);
});

test('AC-4 drawer status change to done moves the card and refreshes stats', () => {
  const state = Core.createState(freshWindow());
  const result = Core.updateTaskField(state, 'T-101', 'status', 'done');
  assert.equal(result.changed, true);
  assert.equal(result.toast, '「资源画布拖拽交互优化」已更新为 已完成');
  const task = Core.findTask(state, 'T-101');
  assert.equal(task.status, 'done');
  assert.equal(task.completed, '2026-12-17');

  const board = Views.boardHTML(state, 'p1');
  const todoCol = board.slice(board.indexOf('data-status="todo"'), board.indexOf('data-status="doing"'));
  const doneCol = board.slice(board.indexOf('data-status="done"'));
  assert.ok(!todoCol.includes('data-task="T-101"'));
  assert.match(doneCol, /data-task="T-101"/);
  assert.match(doneCol, /T-107[\s\S]*T-106[\s\S]*T-101/);
  const detail = Views.projectDetailHTML(state, 'p1', 'board');
  assert.match(detail, /59%/);
  assert.match(detail, /data-status="done"[\s\S]*<span class="col-n">3<\/span>/);
  const drawer = Views.drawerBodyHTML(state, 'T-101');
  assert.match(drawer, /<option value="done" selected>已完成<\/option>/);
});

test('AC-5 subtask toggle and add sync progress in drawer and cards', () => {
  const state = Core.createState(freshWindow());
  const task = Core.findTask(state, 'T-101');
  assert.deepEqual(Core.subtaskStats(task), { done: 2, total: 3, pct: 67 });
  assert.match(Views.drawerBodyHTML(state, 'T-101'), /子任务 <span class="count">2\/3<\/span>/);
  assert.match(Views.drawerBodyHTML(state, 'T-101'), /<span class="pct">67%<\/span>/);
  assert.match(Views.taskCardHTML(state, task), /<span>2\/3<\/span>/);

  const toggled = Core.toggleSubtask(state, 'T-101', 2, true);
  assert.equal(toggled.changed, true);
  assert.deepEqual(Core.subtaskStats(task), { done: 3, total: 3, pct: 100 });
  assert.match(Views.drawerBodyHTML(state, 'T-101'), /子任务 <span class="count">3\/3<\/span>/);
  assert.match(Views.taskCardHTML(state, task), /width:100%[\s\S]*<span>3\/3<\/span>/);
  assert.match(Views.listHTML(state, 'p1'), /3\/3/);

  const added = Core.addSubtask(state, 'T-101', '新增验收子项');
  assert.equal(added.added, true);
  assert.deepEqual(Core.subtaskStats(task), { done: 3, total: 4, pct: 75 });
  assert.match(Views.drawerBodyHTML(state, 'T-101'), /子任务 <span class="count">3\/4<\/span>/);
  assert.match(Views.taskCardHTML(state, task), /<span>3\/4<\/span>/);
});

test('AC-6 sending a comment increments the count and prepends a 刚刚 activity', () => {
  const state = Core.createState(freshWindow());
  const task = Core.findTask(state, 'T-101');
  assert.equal(task.comments.length, 2);
  const result = Core.addComment(state, 'T-101', '验收评论 <script>alert(1)</script>');
  assert.equal(result.added, true);
  assert.equal(result.toast, '评论已发送');
  assert.equal(task.comments.length, 3);
  assert.equal(task.comments[2].who, 'alan');
  assert.equal(task.comments[2].at, '刚刚');
  const drawer = Views.drawerBodyHTML(state, 'T-101');
  assert.match(drawer, /评论 <span class="count">3<\/span>/);
  assert.ok(drawer.includes('验收评论 &lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!drawer.includes('验收评论 <script>alert(1)</script>'));
  assert.equal(state.activity[0].type, 'comment');
  assert.equal(state.activity[0].at, '刚刚');
  const feed = Views.dashboardHTML(state);
  assert.match(feed, /<b>Alan Chen<\/b> 在「资源画布拖拽交互优化」中发表了评论/);
  assert.match(feed, /刚刚 · MJ-2\.0/);
});

test('AC-7 creating a task shows 已创建 toast, increments id and appears on the board', () => {
  const state = Core.createState(freshWindow());
  const result = Core.createTask(state, {
    title: '验收新建任务', projectId: 'p1', assignee: 'leo', priority: 'P1',
    status: 'todo', due: '2026-12-24', tags: '前端, 验收', desc: '验收脚本创建'
  });
  assert.equal(result.ok, true);
  assert.equal(result.task.id, 'T-604');
  assert.equal(result.toast, '任务「验收新建任务」已创建');
  assert.equal(state.activity[0].type, 'create');
  assert.equal(state.activity[0].at, '刚刚');
  assert.equal(state.activity[0].text, '创建了任务「验收新建任务」');

  const board = Views.boardHTML(state, 'p1');
  const todoCol = board.slice(board.indexOf('data-status="todo"'), board.indexOf('data-status="doing"'));
  assert.match(todoCol, /data-task="T-604"/);
  assert.match(todoCol, /T-604[\s\S]*T-104[\s\S]*T-105/);
  assert.match(Views.projectDetailHTML(state, 'p1', 'board'), /data-status="todo"[\s\S]*<span class="col-n">3<\/span>/);

  const second = Core.createTask(state, {
    title: '第二个任务', projectId: 'p1', assignee: 'alan', due: '2026-12-25'
  });
  assert.equal(second.ok, true);
  assert.equal(second.task.id, 'T-605');
});

test('AC-8 my tasks toggle moves rows between groups and updates overview then restores', () => {
  const state = Core.createState(freshWindow());
  assert.equal(state.currentUser, 'alan');
  const groups = Core.myTasksGroups(state, 'all');
  assert.deepEqual(groups.map(g => g.status), ['doing', 'todo', 'done']);
  assert.deepEqual(groups.map(g => Array.from(g.items.map(t => t.id))), [['T-108', 'T-406'], ['T-307', 'T-207'], ['T-407']]);
  const before = Views.myTasksHTML(state, 'all');
  assert.match(before, /<div class="kpi-num">4<\/div>/);
  assert.match(before, /历史累计完成/);

  const done = Core.toggleMine(state, 'T-108');
  assert.equal(done.changed, true);
  assert.equal(done.toast, '已完成「评审 Mahjong 迭代范围与排期」');
  assert.equal(Core.findTask(state, 'T-108').completed, '2026-12-17');
  const afterGroups = Core.myTasksGroups(state, 'all');
  assert.deepEqual(afterGroups.map(g => g.status), ['doing', 'todo', 'done']);
  assert.deepEqual(afterGroups.map(g => Array.from(g.items.map(t => t.id))), [['T-406'], ['T-307', 'T-207'], ['T-407', 'T-108']]);
  const after = Views.myTasksHTML(state, 'all');
  assert.match(after, /<div class="kpi-num">3<\/div>/);
  assert.match(after, /待办 2 · 进行中 1 · 评审中 0/);
  assert.match(after, /my-row done[\s\S]*data-task="T-108"/);

  const restored = Core.toggleMine(state, 'T-108');
  assert.equal(restored.changed, true);
  assert.equal(Core.findTask(state, 'T-108').status, 'doing');
  assert.equal('completed' in Core.findTask(state, 'T-108'), false);
  assert.match(Views.myTasksHTML(state, 'all'), /<div class="kpi-num">4<\/div>/);
});

test('AC-9 reassigning a task updates team page and dashboard workloads', () => {
  const state = Core.createState(freshWindow());
  const teamBefore = Views.teamHTML(state);
  const dashBefore = Views.dashboardHTML(state);
  assert.match(teamBefore, /Leo Zhang[\s\S]*任务负荷 · 在办 6 项/);
  assert.match(teamBefore, /Mia Wu[\s\S]*任务负荷 · 在办 6 项/);
  assert.match(dashBefore, /Leo Zhang<span>前端工程师<\/span>[\s\S]*?<span class="load-num">6 项<\/span>/);

  const result = Core.updateTaskField(state, 'T-101', 'assignee', 'mia');
  assert.equal(result.changed, true);
  assert.equal(result.toast, '已分配给 Mia Wu');
  assert.equal(state.activity[0].text, '将「资源画布拖拽交互优化」分配给 Mia Wu');

  const teamAfter = Views.teamHTML(state);
  const dashAfter = Views.dashboardHTML(state);
  assert.match(teamAfter, /Leo Zhang[\s\S]*任务负荷 · 在办 5 项/);
  assert.match(teamAfter, /Mia Wu[\s\S]*任务负荷 · 在办 7 项/);
  assert.match(dashAfter, /Mia Wu<span>后端工程师<\/span>[\s\S]*?<span class="load-num">7 项<\/span>/);
  assert.match(dashAfter, /Leo Zhang<span>前端工程师<\/span>[\s\S]*?<span class="load-num">5 项<\/span>/);
  assert.notEqual(teamBefore, teamAfter);
  assert.notEqual(dashBefore, dashAfter);
});
