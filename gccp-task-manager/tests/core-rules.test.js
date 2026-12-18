// AI-Generated: Qoder Agent 2026-12-17
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../prototype/core');
const { makeState } = require('./helpers/fixtures');

const task = (over = {}) => ({
  id: 'T-900', projectId: 'p1', title: '示例任务', status: 'todo', priority: 'P2',
  assignee: 'leo', reporter: 'grace', start: '2026-12-10', due: '2026-12-20',
  tags: [], subtasks: [], comments: [], ...over
});

test('esc escapes HTML special characters and nullish values', () => {
  assert.equal(Core.esc(`<img src=x onerror="alert('x')">&`), '&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;');
  assert.equal(Core.esc(null), '');
  assert.equal(Core.esc(undefined), '');
  assert.equal(Core.esc(123), '123');
});

test('date helpers compute day numbers, differences and formatted dates', () => {
  assert.equal(Core.d2n('2026-12-17'), Core.d2n('2026-12-17'));
  assert.equal(Core.daysBetween('2026-12-15', '2026-12-17'), 2);
  assert.equal(Core.addDays('2026-12-17', 5), '2026-12-22');
  assert.equal(Core.addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(Core.fmtMD('2026-12-17'), '12-17');
  assert.equal(Core.fmtMD(''), '');
  assert.equal(Core.dateCN('2026-12-17'), '2026年12月17日 · 周四');
});

test('isOverdue only flags unfinished tasks whose due date is before today', () => {
  const state = makeState({ today: '2026-12-17' });
  assert.equal(Core.isOverdue(state, task({ due: '2026-12-16', status: 'doing' })), true);
  assert.equal(Core.isOverdue(state, task({ due: '2026-12-16', status: 'review' })), true);
  assert.equal(Core.isOverdue(state, task({ due: '2026-12-16', status: 'done' })), false);
  assert.equal(Core.isOverdue(state, task({ due: '2026-12-17', status: 'todo' })), false);
  assert.equal(Core.isOverdue(state, task({ due: '2026-12-18', status: 'todo' })), false);
});

test('dueInfo describes completed, overdue, today, tomorrow, soon and normal tasks', () => {
  const state = makeState({ today: '2026-12-17' });
  assert.deepEqual(Core.dueInfo(state, task({ status: 'done', completed: '2026-12-12', due: '2026-12-15' })),
    { cls: '', text: '完成于 12-12', short: '12-12 完成' });
  assert.deepEqual(Core.dueInfo(state, task({ status: 'done', due: '2026-12-15' })),
    { cls: '', text: '完成于 12-15', short: '12-15 完成' });
  assert.deepEqual(Core.dueInfo(state, task({ status: 'doing', due: '2026-12-15' })),
    { cls: 'overdue', text: '12-15 · 逾期 2 天', short: '逾期 2 天' });
  assert.deepEqual(Core.dueInfo(state, task({ status: 'todo', due: '2026-12-17' })),
    { cls: 'soon', text: '今天到期', short: '今天' });
  assert.deepEqual(Core.dueInfo(state, task({ status: 'todo', due: '2026-12-18' })),
    { cls: 'soon', text: '明天到期', short: '明天' });
  assert.deepEqual(Core.dueInfo(state, task({ status: 'todo', due: '2026-12-22' })),
    { cls: 'soon', text: '12-22 · 5 天后', short: '5 天后' });
  assert.deepEqual(Core.dueInfo(state, task({ status: 'todo', due: '2026-12-27' })),
    { cls: '', text: '12-27', short: '12-27' });
});

test('statusWeight maps statuses to the weighted progress values', () => {
  assert.equal(Core.statusWeight({ status: 'done' }), 1);
  assert.equal(Core.statusWeight({ status: 'review' }), 0.75);
  assert.equal(Core.statusWeight({ status: 'doing' }), 0.5);
  assert.equal(Core.statusWeight({ status: 'todo' }), 0);
  assert.equal(Core.statusWeight({ status: 'unknown' }), 0);
});

test('projectProgress and overallProgress use weighted averages rounded to percent', () => {
  const state = makeState({
    tasks: [
      task({ id: 'T-1', projectId: 'p1', status: 'done' }),
      task({ id: 'T-2', projectId: 'p1', status: 'review' }),
      task({ id: 'T-3', projectId: 'p1', status: 'doing' }),
      task({ id: 'T-4', projectId: 'p1', status: 'todo' })
    ]
  });
  assert.equal(Core.projectProgress(state, 'p1'), 56);
  assert.equal(Core.projectProgress(state, 'p5'), 0);
  assert.equal(Core.overallProgress(state), 56);
});

test('computeHealth applies overdue count and P0 overdue >= 2 days rules', () => {
  const base = makeState({ today: '2026-12-17' });
  assert.equal(Core.computeHealth(base, 'p1'), 'good');

  const oneOverdue = makeState({
    today: '2026-12-17',
    tasks: [task({ id: 'T-1', projectId: 'p1', priority: 'P2', due: '2026-12-16', status: 'todo' })]
  });
  assert.equal(Core.computeHealth(oneOverdue, 'p1'), 'warn');

  const twoOverdue = makeState({
    today: '2026-12-17',
    tasks: [
      task({ id: 'T-1', projectId: 'p1', priority: 'P2', due: '2026-12-16', status: 'todo' }),
      task({ id: 'T-2', projectId: 'p1', priority: 'P3', due: '2026-12-10', status: 'doing' })
    ]
  });
  assert.equal(Core.computeHealth(twoOverdue, 'p1'), 'risk');

  const p0TwoDays = makeState({
    today: '2026-12-17',
    tasks: [task({ id: 'T-1', projectId: 'p1', priority: 'P0', due: '2026-12-15', status: 'doing' })]
  });
  assert.equal(Core.computeHealth(p0TwoDays, 'p1'), 'risk');

  const p0OneDay = makeState({
    today: '2026-12-17',
    tasks: [task({ id: 'T-1', projectId: 'p1', priority: 'P0', due: '2026-12-16', status: 'doing' })]
  });
  assert.equal(Core.computeHealth(p0OneDay, 'p1'), 'warn');

  const doneOverdueIgnored = makeState({
    today: '2026-12-17',
    tasks: [task({ id: 'T-1', projectId: 'p1', priority: 'P0', due: '2026-12-01', status: 'done' })]
  });
  assert.equal(Core.computeHealth(doneOverdueIgnored, 'p1'), 'good');
});

test('memberWorkload computes open counts, capped percentage and levels', () => {
  const tasks = [
    task({ id: 'T-1', assignee: 'leo', status: 'todo', due: '2026-12-20' }),
    task({ id: 'T-2', assignee: 'leo', status: 'doing', due: '2026-12-16' }),
    task({ id: 'T-3', assignee: 'leo', status: 'review', due: '2026-12-21' }),
    task({ id: 'T-4', assignee: 'leo', status: 'todo', due: '2026-12-25' })
  ];
  const state = makeState({ tasks });
  const leo = Core.memberWorkload(state, 'leo');
  assert.equal(leo.open, 4);
  assert.equal(leo.active, 2);
  assert.equal(leo.done, 0);
  assert.equal(leo.overdue, 1);
  assert.equal(leo.pct, 80);
  assert.equal(leo.level, 'warn');
  assert.equal(leo.levelLabel, '负荷偏高');

  const miaTasks = [
    task({ id: 'T-10', assignee: 'mia', status: 'todo' }),
    task({ id: 'T-11', assignee: 'mia', status: 'doing' }),
    task({ id: 'T-12', assignee: 'mia', status: 'review' }),
    task({ id: 'T-13', assignee: 'mia', status: 'todo' }),
    task({ id: 'T-14', assignee: 'mia', status: 'doing' }),
    task({ id: 'T-15', assignee: 'mia', status: 'done' })
  ];
  const mia = Core.memberWorkload(makeState({ tasks: miaTasks }), 'mia');
  assert.equal(mia.open, 5);
  assert.equal(mia.done, 1);
  assert.equal(mia.pct, 100);
  assert.equal(mia.level, 'high');
  assert.equal(mia.levelLabel, '负荷过高');

  const grace = Core.memberWorkload(state, 'grace');
  assert.equal(grace.open, 0);
  assert.equal(grace.pct, 0);
  assert.equal(grace.level, 'ok');
  assert.equal(grace.levelLabel, '负荷正常');
});

test('filteredProjects and projectFilterCounts apply status, computed health and search', () => {
  const state = makeState();
  const filters = (f, q = '') => Core.filteredProjects(state, f, q).map(p => p.id);
  assert.deepEqual(filters('all'), ['p1', 'p2', 'p5', 'p6']);
  assert.deepEqual(filters('active'), ['p1', 'p2']);
  assert.deepEqual(filters('planning'), ['p5']);
  assert.deepEqual(filters('done'), ['p6']);
  assert.deepEqual(filters('risk'), ['p2']);
  assert.deepEqual(filters('all', 'terraform'), ['p5']);
  assert.deepEqual(filters('all', 'CP-12'), ['p2']);
  assert.deepEqual(filters('all', '品牌'), ['p6']);
  assert.deepEqual(filters('active', '官网'), []);
  assert.deepEqual(Core.projectFilterCounts(state), { all: 4, active: 2, planning: 1, done: 1, risk: 1 });
});

test('boardColumns groups project tasks by status order and sorts each column by due date', () => {
  const state = makeState();
  const cols = Core.boardColumns(state, 'p2');
  assert.deepEqual(cols.map(c => c.status), ['todo', 'doing', 'review', 'done']);
  assert.equal(cols.find(c => c.status === 'todo').tasks.length, 2);
  assert.deepEqual(cols.find(c => c.status === 'todo').tasks.map(t => t.id), ['T-203', 'T-204']);
  assert.equal(cols.find(c => c.status === 'doing').tasks[0].id, 'T-201');
  assert.equal(cols.find(c => c.status === 'review').tasks[0].id, 'T-202');
  const p1Doing = Core.boardColumns(state, 'p1').find(c => c.status === 'doing');
  assert.deepEqual(p1Doing.tasks.map(t => t.id), ['T-101']);
});

test('projectListTasks sorts all project tasks by due date ascending', () => {
  const state = makeState();
  assert.deepEqual(Core.projectListTasks(state, 'p2').map(t => t.id), ['T-201', 'T-202', 'T-203', 'T-204']);
});

test('timelineModel clamps bars into the 9-week window and puts unfinished tasks first', () => {
  const state = makeState({
    today: '2026-12-17',
    tasks: [
      task({ id: 'T-done', projectId: 'p1', status: 'done', start: '2026-12-01', due: '2026-12-05', completed: '2026-12-05' }),
      task({ id: 'T-mid', projectId: 'p1', status: 'doing', start: '2026-12-08', due: '2026-12-19' }),
      task({ id: 'T-early', projectId: 'p1', status: 'todo', start: '2026-11-20', due: '2026-12-05' }),
      task({ id: 'T-late', projectId: 'p1', status: 'review', start: '2027-01-25', due: '2027-02-20' })
    ]
  });
  const model = Core.timelineModel(state, 'p1');
  assert.equal(Core.TL_WEEKS, 9);
  assert.equal(Core.TL_START, '2026-12-01');
  assert.equal(model.weeks.length, 9);
  assert.equal(model.weeks[0], '12-01');
  assert.equal(model.weeks[8], '01-26');
  assert.ok(Math.abs(model.todayPct - 16 / 63) < 1e-9);
  assert.deepEqual(model.rows.map(r => r.task.id), ['T-early', 'T-mid', 'T-late', 'T-done']);
  const byId = Object.fromEntries(model.rows.map(r => [r.task.id, r]));
  assert.ok(Math.abs(byId['T-mid'].left - (7 / 63 * 100)) < 0.01);
  assert.ok(Math.abs(byId['T-mid'].width - (12 / 63 * 100)) < 0.01);
  assert.equal(byId['T-early'].left, 0);
  assert.ok(Math.abs(byId['T-early'].width - (5 / 63 * 100)) < 0.01);
  const lastDay = Core.addDays(Core.TL_START, Core.TL_DAYS);
  assert.equal(lastDay, '2027-02-02');
  const lateEnd = lastDay;
  assert.ok(Math.abs(byId['T-late'].left - (Core.daysBetween(Core.TL_START, '2027-01-25') / 63 * 100)) < 0.01);
  assert.ok(Math.abs(byId['T-late'].width - ((Core.daysBetween('2027-01-25', lateEnd) + 1) / 63 * 100)) < 0.01);
  assert.equal(byId['T-mid'].overdue, false);
});

test('dashboardStats and dashboardProjects model dashboard metrics and ordering', () => {
  const state = makeState();
  const stats = Core.dashboardStats(state);
  assert.equal(stats.active, 3);
  assert.equal(stats.todoCount, 3);
  assert.equal(stats.overdue, 2);
  assert.equal(stats.dueToday, 0);
  assert.equal(stats.dueSoon, 2);
  assert.equal(stats.done, 2);
  assert.equal(stats.overall, 47);
  assert.deepEqual(stats.myOpen.map(t => t.id), []);
  const leoView = Core.dashboardStats(makeState({ currentUser: 'leo' }));
  assert.deepEqual(leoView.myOpen.map(t => t.id), ['T-201', 'T-101', 'T-301']);
  assert.deepEqual(Core.dashboardProjects(state).map(p => p.id), ['p1', 'p2', 'p5', 'p6']);
  const loads = Core.dashboardLoads(state);
  assert.equal(loads.length, 4);
  assert.equal(loads[0].user.id, 'leo');
  assert.equal(loads[0].open, 3);
  assert.equal(loads[0].pct, 60);
});

test('myTasksGroups groups by doing, todo, review, done with due date ordering and respects filter', () => {
  const state = makeState({
    currentUser: 'alan',
    tasks: [
      task({ id: 'T-1', assignee: 'alan', status: 'done', due: '2026-12-01', completed: '2026-12-01' }),
      task({ id: 'T-2', assignee: 'alan', status: 'review', due: '2026-12-18' }),
      task({ id: 'T-3', assignee: 'alan', status: 'todo', due: '2026-12-25' }),
      task({ id: 'T-4', assignee: 'alan', status: 'todo', due: '2026-12-19' }),
      task({ id: 'T-5', assignee: 'alan', status: 'doing', due: '2026-12-20' }),
      task({ id: 'T-6', assignee: 'leo', status: 'doing', due: '2026-12-20' })
    ]
  });
  const data = Core.myTasksData(state, 'all');
  assert.deepEqual(data.mine.map(t => t.id), ['T-1', 'T-2', 'T-3', 'T-4', 'T-5']);
  assert.equal(data.counts.all, 5);
  assert.equal(data.counts.doing, 1);
  assert.equal(data.counts.todo, 2);
  assert.equal(data.counts.review, 1);
  assert.equal(data.counts.done, 1);
  const groups = Core.myTasksGroups(state, 'all');
  assert.deepEqual(groups.map(g => g.status), ['doing', 'todo', 'review', 'done']);
  assert.deepEqual(groups.find(g => g.status === 'todo').items.map(t => t.id), ['T-4', 'T-3']);
  const filtered = Core.myTasksGroups(state, 'todo');
  assert.deepEqual(filtered.map(g => g.status), ['todo']);
  assert.equal(Core.myTasksGroups(state, 'doing')[0].items.length, 1);
});

test('teamMembers returns every user sorted by open tasks descending', () => {
  const state = makeState();
  const members = Core.teamMembers(state);
  assert.equal(members.length, 4);
  assert.deepEqual(members.map(m => m.user.id), ['leo', 'mia', 'alan', 'grace']);
  assert.equal(members[0].open, 3);
  assert.equal(members[1].open, 3);
  assert.equal(members[2].open, 0);
});

test('searchTasks searches title, id, tags, project name/code and assignee name with limits', () => {
  const state = makeState();
  const ids = q => Core.searchTasks(state, q).map(t => t.id);
  assert.deepEqual(ids('拖拽'), ['T-101']);
  assert.deepEqual(ids('t-202'), ['T-202']);
  assert.deepEqual(ids('校验'), ['T-202']);
  assert.deepEqual(ids('CP-12'), ['T-201', 'T-202', 'T-203', 'T-204']);
  assert.deepEqual(ids('Grace Lin'), ['T-601']);
  assert.deepEqual(ids('不存在的关键词'), []);
  const many = Array.from({ length: 15 }, (_, i) => task({ id: `T-${700 + i}`, title: `批量任务 ${i}` }));
  const big = makeState({ tasks: many });
  assert.equal(Core.searchTasks(big, '').length, 8);
  assert.equal(Core.searchTasks(big, '批量任务').length, 12);
});

test('nextTaskId continues numbering above the highest existing id', () => {
  const state = makeState({ tasks: [task({ id: 'T-101' }), task({ id: 'T-603' })] });
  assert.equal(Core.nextTaskId(state), 'T-604');
  const small = makeState({ tasks: [task({ id: 'T-101' })] });
  assert.equal(Core.nextTaskId(small), 'T-601');
});
