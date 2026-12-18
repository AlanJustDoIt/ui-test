// AI-Generated: Qoder Agent 2026-12-17
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../prototype/core');
const Views = require('../prototype/views');
const { makeState } = require('./helpers/fixtures');

const count = (html, pattern) => (html.match(pattern) || []).length;

test('dashboardHTML renders hero, KPIs, project progress, todos, loads and feed', () => {
  const state = makeState();
  const html = Views.dashboardHTML(state);
  assert.match(html, /Good afternoon, Alan/);
  assert.match(html, /2026年12月17日 · 周四/);
  assert.match(html, /未来 7 天有 <b>2<\/b> 项任务到期，<b>2<\/b> 项已逾期/);
  assert.match(html, /GCCP 整体完成度/);
  assert.match(html, /<div class="hero-panel-num">47%<\/div>/);
  assert.match(html, /共 8 个任务 · 4 个项目/);
  assert.match(html, /需要尽快处理/);
  assert.equal(count(html, /class="proj-row"/g), 4);
  assert.equal(count(html, /class="kpi"/g), 4);
  assert.match(html, /Leo Zhang<span>前端工程师<\/span>/);
  assert.match(html, /Mia Wu<span>后端工程师<\/span>/);
  assert.match(html, /Leo Zhang<\/b> 将「资源画布拖拽交互优化」移动到 进行中/);
  assert.match(html, /全部项目 →/);
  assert.match(html, /全部处理完毕|data-complete/);
  const p2Row = html.slice(html.indexOf('data-project="p2"'), html.indexOf('data-project="p5"'));
  assert.match(p2Row, /有风险/);
  assert.match(p2Row, /4\/4 在办/);
});

test('dashboardHTML escapes unsafe task titles in todo items', () => {
  const state = makeState({
    currentUser: 'alan',
    activity: [],
    tasks: [{
      id: 'T-950', projectId: 'p1', title: '<img src=x onerror="alert(1)">', status: 'doing', priority: 'P0',
      assignee: 'alan', reporter: 'grace', start: '2026-12-10', due: '2026-12-18', tags: [], subtasks: [], comments: []
    }]
  });
  const html = Views.dashboardHTML(state);
  assert.ok(html.includes('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;'));
  assert.ok(!html.includes('<img src=x onerror="alert(1)">'));
});

test('projectsPageHTML and projectCardsHTML render counts, filters, search and empty state', () => {
  const state = makeState();
  const full = Views.projectsPageHTML(state, { filter: 'all', search: '' });
  assert.match(full, /全部<span class="n">4<\/span>/);
  assert.match(full, /进行中<span class="n">2<\/span>/);
  assert.match(full, /规划中<span class="n">1<\/span>/);
  assert.match(full, /已完成<span class="n">1<\/span>/);
  assert.match(full, /有风险<span class="n">1<\/span>/);
  assert.equal(count(Views.projectCardsHTML(state, 'all', ''), /class="proj-card"/g), 4);
  const risk = Views.projectCardsHTML(state, 'risk', '');
  assert.equal(count(risk, /class="proj-card"/g), 1);
  assert.match(risk, /Certified Products 认证中心/);
  const terraform = Views.projectCardsHTML(state, 'all', 'terraform');
  assert.equal(count(terraform, /class="proj-card"/g), 1);
  assert.match(terraform, /Terraform 模块引擎 v2/);
  const none = Views.projectCardsHTML(state, 'active', '官网');
  assert.match(none, /没有匹配的项目/);
  const escaped = Views.projectsPageHTML(state, { filter: 'all', search: '"><b>x' });
  assert.ok(escaped.includes('value="&quot;&gt;&lt;b&gt;x"'));
  assert.ok(!escaped.includes('value=""><b>x'));
});

test('projectDetailHTML renders header, stats, view hints and switches three views', () => {
  const state = makeState();
  const board = Views.projectDetailHTML(state, 'p2', 'board');
  assert.match(board, /Certified Products 认证中心/);
  assert.match(board, /参数表单 JSON Schema 动态渲染/);
  assert.match(board, /31%/);
  assert.match(board, /拖拽卡片可变更任务状态 · 点击卡片查看详情/);
  assert.match(board, /2 项任务已逾期/);
  assert.equal(count(board, /class="col"/g), 4);
  const boardHtml = Views.boardHTML(state, 'p2');
  assert.equal(count(boardHtml, /class="task-card/g), 4);
  assert.match(boardHtml, /data-status="todo"[\s\S]*T-203[\s\S]*T-204/);
  assert.match(boardHtml, /class="task-card is-overdue"/);

  const list = Views.projectDetailHTML(state, 'p2', 'list');
  assert.match(list, /点击任意行查看任务详情/);
  assert.equal(count(list, /<tr class="clickable"/g), 4);
  assert.match(list, /T-201[\s\S]*T-202[\s\S]*T-203[\s\S]*T-204/);

  const timeline = Views.projectDetailHTML(state, 'p2', 'timeline');
  assert.match(timeline, /按计划展示任务起止区间 · 绿色竖线为今天/);
  assert.equal(count(timeline, /class="tl-week"/g), 9);
  assert.equal(count(timeline, /class="tl-row"/g), 4);
  assert.match(timeline, /tl-bar st-review is-overdue[^>]*data-task="T-202"/);
});

test('view re-renders reflect task moves and inline status changes', () => {
  const state = makeState();
  const before = Views.boardHTML(state, 'p2');
  assert.match(before, /data-status="todo"[\s\S]*<span class="col-n">2<\/span>/);
  const moved = Core.moveTask(state, 'T-201', 'review');
  assert.equal(moved.changed, true);
  const after = Views.projectDetailHTML(state, 'p2', 'board');
  assert.match(after, /38%/);
  assert.match(after, /data-status="doing"[\s\S]*<span class="col-n">0<\/span>/);
  assert.match(after, /data-status="review"[\s\S]*<span class="col-n">2<\/span>/);

  const updated = Core.updateTaskField(state, 'T-201', 'status', 'done');
  assert.equal(updated.changed, true);
  const doneBoard = Views.boardHTML(state, 'p2');
  const doneCol = doneBoard.slice(doneBoard.indexOf('data-status="done"'));
  assert.match(doneCol, /T-201/);
  assert.match(Views.projectDetailHTML(state, 'p2', 'board'), /1 项任务已逾期/);
});

test('myTasksHTML and myTasksListHTML group, filter and update completion state', () => {
  const state = makeState({ currentUser: 'leo' });
  const html = Views.myTasksHTML(state, 'all');
  assert.match(html, /未完成/);
  assert.match(html, /<div class="kpi-num">3<\/div>/);
  assert.match(html, /待办 1 · 进行中 2 · 评审中 0/);
  assert.equal(count(html, /class="my-row/g), 3);
  const list = Views.myTasksListHTML(state, 'all');
  const doingBlock = list.slice(list.indexOf('进行中 · 2'), list.indexOf('待办 · 1'));
  assert.ok(doingBlock.indexOf('T-201') < doingBlock.indexOf('T-101'));
  assert.match(Views.myTasksListHTML(state, 'done'), /该状态下暂无任务/);

  const done = Core.toggleMine(state, 'T-101');
  assert.equal(done.changed, true);
  const after = Views.myTasksListHTML(state, 'all');
  assert.match(after, /已完成 · 1/);
  assert.match(after, /my-row done[\s\S]*T-101/);
  const summary = Views.myTasksHTML(state, 'all');
  assert.match(summary, /<div class="kpi-num">2<\/div>/);
  assert.match(summary, /待办 1 · 进行中 1 · 评审中 0/);

  const restored = Core.toggleMine(state, 'T-101');
  assert.equal(restored.changed, true);
  assert.match(Views.myTasksListHTML(state, 'all'), /进行中 · 2/);
});

test('teamHTML renders member cards with workload levels and reacts to reassignment', () => {
  const state = makeState({ currentUser: 'alan' });
  const html = Views.teamHTML(state);
  assert.equal(count(html, /class="member-card"/g), 4);
  assert.match(html, /容量基准：每人 5 项在办任务/);
  assert.match(html, /Leo Zhang[\s\S]*负荷正常/);
  assert.match(html, /60%/);

  const heavy = makeState({
    tasks: [
      ...Array.from({ length: 5 }, (_, i) => ({
        id: `T-8${i}0`, projectId: 'p1', title: `任务 ${i}`, status: i === 0 ? 'todo' : 'doing',
        priority: 'P2', assignee: 'mia', reporter: 'grace', start: '2026-12-01',
        due: i === 0 ? '2026-12-10' : '2026-12-25', tags: [], subtasks: [], comments: []
      })),
      { id: 'T-890', projectId: 'p1', title: '已完成', status: 'done', priority: 'P2', assignee: 'mia', reporter: 'grace', start: '2026-12-01', due: '2026-12-05', completed: '2026-12-05', tags: [], subtasks: [], comments: [] }
    ]
  });
  const heavyHtml = Views.teamHTML(heavy);
  assert.match(heavyHtml, /负荷过高/);
  assert.match(heavyHtml, /100%/);
  assert.match(heavyHtml, /class="danger"><b>1<\/b><span>已逾期/);

  const beforeTeam = Views.teamHTML(state);
  const beforeDash = Views.dashboardHTML(state);
  const reassigned = Core.updateTaskField(state, 'T-101', 'assignee', 'mia');
  assert.equal(reassigned.changed, true);
  const afterTeam = Views.teamHTML(state);
  const afterDash = Views.dashboardHTML(state);
  assert.notEqual(beforeTeam, afterTeam);
  assert.notEqual(beforeDash, afterDash);
  const miaCard = afterTeam.slice(afterTeam.indexOf('Mia Wu'));
  assert.match(miaCard, /负荷偏高/);
  assert.match(miaCard, /80%/);
  assert.match(afterDash, /Mia Wu<span>后端工程师<\/span>/);
});

test('drawerHeader and drawerBodyHTML render properties, subtasks, comments and activity', () => {
  const state = makeState();
  assert.deepEqual(Views.drawerHeader(state, 'T-101'), {
    idText: 'T-101 · MJ-2.0 · Mahjong 云控制台 2.0',
    title: '资源画布拖拽交互优化'
  });
  const html = Views.drawerBodyHTML(state, 'T-101');
  assert.match(html, /data-field="status"/);
  assert.match(html, /data-field="priority"/);
  assert.match(html, /data-field="assignee"/);
  assert.match(html, /data-field="due" value="2026-12-19"/);
  assert.match(html, /子任务 <span class="count">1\/2<\/span>/);
  assert.match(html, /<span class="pct">50%<\/span>/);
  assert.match(html, /data-sub="0" checked/);
  assert.match(html, /对齐参考线偏移/);
  assert.match(html, /id="subInput"/);
  assert.match(html, /id="cmtInput"/);

  Core.toggleSubtask(state, 'T-101', 1, true);
  const toggled = Views.drawerBodyHTML(state, 'T-101');
  assert.match(toggled, /子任务 <span class="count">2\/2<\/span>/);
  assert.match(toggled, /<span class="pct">100%<\/span>/);

  Core.addSubtask(state, 'T-101', '第三项子任务');
  const added = Views.drawerBodyHTML(state, 'T-101');
  assert.match(added, /子任务 <span class="count">2\/3<\/span>/);
  assert.match(added, /第三项子任务/);
  assert.match(added, /<span class="pct">67%<\/span>/);

  Core.addComment(state, 'T-101', '新评论 <b>x</b>');
  const commented = Views.drawerBodyHTML(state, 'T-101');
  assert.match(commented, /评论 <span class="count">2<\/span>/);
  assert.ok(commented.includes('新评论 &lt;b&gt;x&lt;/b&gt;'));
  assert.ok(!commented.includes('新评论 <b>x</b>'));
  assert.match(commented, /刚刚/);

  const emptyTask = {
    id: 'T-960', projectId: 'p6', title: '空评论任务', status: 'todo', priority: 'P3',
    assignee: 'grace', reporter: 'alan', start: '2026-12-01', due: '2026-12-30', subtasks: [], comments: []
  };
  state.tasks.push(emptyTask);
  assert.match(Views.drawerBodyHTML(state, 'T-960'), /暂无评论，来说两句吧。/);
  assert.equal(Views.drawerBodyHTML(state, 'T-404'), '');
});

test('searchResultsHTML renders matches, defaults, limits and escaped empty state', () => {
  const state = makeState();
  const all = Views.searchResultsHTML(state, '');
  assert.equal(count(all, /class="sr-item"/g), 8);
  const matched = Views.searchResultsHTML(state, '校验');
  assert.equal(count(matched, /class="sr-item"/g), 1);
  assert.match(matched, /T-202/);
  const none = Views.searchResultsHTML(state, '<script>x</script>');
  assert.match(none, /没有找到匹配「&lt;script&gt;x&lt;\/script&gt;」的任务/);
  const many = makeState({
    tasks: Array.from({ length: 15 }, (_, i) => ({
      id: `T-7${String(i).padStart(2, '0')}`, projectId: 'p1', title: `批量任务 ${i}`, status: 'todo',
      priority: 'P2', assignee: 'leo', reporter: 'grace', start: '2026-12-01', due: '2026-12-30',
      tags: [], subtasks: [], comments: []
    }))
  });
  assert.equal(count(Views.searchResultsHTML(many, '批量任务'), /class="sr-item"/g), 12);
});

test('form option builders mark defaults and escape labels', () => {
  const state = makeState();
  state.projects[0].name = '项目 <A> & "B"';
  const projects = Views.projectOptionsHTML(state, 'p2');
  assert.match(projects, /<option value="p2" selected>Certified Products 认证中心（CP-12）<\/option>/);
  assert.ok(projects.includes('项目 &lt;A&gt; &amp; &quot;B&quot;（MJ-2.0）'));
  assert.match(projects, /<option value="p1" >/);
  const users = Views.assigneeOptionsHTML(state, 'alan');
  assert.match(users, /<option value="alan" selected>Alan Chen · CIO · 项目群负责人<\/option>/);
  assert.equal(Views.navCount(makeState({ currentUser: 'leo' })), 3);
  assert.equal(Views.navCount(makeState({ currentUser: 'alan' })), 0);
});

test('badge helpers produce expected labels for statuses, priorities, health and project states', () => {
  const state = makeState();
  assert.match(Views.priorityBadge(state, 'P0'), /prio p0">紧急/);
  assert.match(Views.priorityBadge(state, 'P3'), /prio p3">低/);
  assert.match(Views.statusBadge(state, 'review'), /badge st-review"><i><\/i>评审中/);
  assert.match(Views.healthBadge('risk'), /health-risk"><i><\/i>有风险/);
  assert.match(Views.healthBadge('warn'), /health-warn"><i><\/i>需关注/);
  assert.match(Views.projectBadge('planning'), /st-planning"><i><\/i>规划中/);
  assert.match(Views.tagChip('<x>'), /tag">&lt;x&gt;/);
  const av = Views.avatar(state, 'leo', 'xs');
  assert.match(av, /class="av xs" style="background:#7c5cf0" title="Leo Zhang">LZ/);
  const stack = Views.avatarStack(state, ['leo', 'mia', 'alan', 'grace', 'unknown'], 4, 'xs');
  assert.match(stack, /\+1/);
});
