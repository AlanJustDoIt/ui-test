// AI-Generated: Qoder Agent 2026-12-17
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../prototype/core');
const { makeState } = require('./helpers/fixtures');

test('logActivity prepends a 刚刚 record and caps the activity list at 20', () => {
  const state = makeState({ activity: [] });
  Core.logActivity(state, 'alan', 'create', '创建了任务「A」', 'p1');
  assert.deepEqual(state.activity[0], { who: 'alan', type: 'create', text: '创建了任务「A」', at: '刚刚', projectId: 'p1' });

  const full = makeState({
    activity: Array.from({ length: 20 }, (_, i) => ({ who: 'leo', type: 'move', text: `旧动态 ${i}`, at: '昨天', projectId: 'p1' }))
  });
  Core.logActivity(full, 'alan', 'move', '新动态', 'p1');
  assert.equal(full.activity.length, 20);
  assert.equal(full.activity[0].text, '新动态');
  assert.equal(full.activity[19].text, '旧动态 18');
});

test('moveTask changes status, manages completed date, logs activity and returns toast', () => {
  const state = makeState({ activity: [] });
  const result = Core.moveTask(state, 'T-101', 'review');
  const task = Core.findTask(state, 'T-101');
  assert.equal(result.changed, true);
  assert.equal(result.toast, '「资源画布拖拽交互优化」已移至 评审中');
  assert.equal(task.status, 'review');
  assert.equal('completed' in task, false);
  assert.deepEqual(state.activity[0], {
    who: 'alan', type: 'move', text: '将「资源画布拖拽交互优化」移动到 评审中', at: '刚刚', projectId: 'p1'
  });

  const doneResult = Core.moveTask(state, 'T-101', 'done');
  assert.equal(doneResult.toast, '「资源画布拖拽交互优化」已移至 已完成');
  assert.equal(task.status, 'done');
  assert.equal(task.completed, '2026-12-17');
  assert.equal(state.activity[0].type, 'done');

  const reopen = Core.moveTask(state, 'T-101', 'doing');
  assert.equal(reopen.changed, true);
  assert.equal(task.status, 'doing');
  assert.equal('completed' in task, false);
  assert.equal(state.activity[0].type, 'move');
});

test('moveTask ignores same column, missing tasks and invalid statuses', () => {
  const state = makeState({ activity: [] });
  assert.equal(Core.moveTask(state, 'T-101', 'doing').changed, false);
  assert.equal(Core.moveTask(state, 'T-404', 'done').changed, false);
  assert.equal(Core.moveTask(state, 'T-101', 'bogus').changed, false);
  assert.equal(state.activity.length, 0);
  assert.equal(Core.findTask(state, 'T-101').status, 'doing');
});

test('toggleMine completes and restores a task with activity and toast', () => {
  const state = makeState({ activity: [] });
  const done = Core.toggleMine(state, 'T-101');
  const task = Core.findTask(state, 'T-101');
  assert.equal(done.changed, true);
  assert.equal(done.toast, '已完成「资源画布拖拽交互优化」');
  assert.equal(task.status, 'done');
  assert.equal(task.completed, '2026-12-17');
  assert.equal(state.activity[0].type, 'done');
  assert.equal(state.activity[0].text, '完成了「资源画布拖拽交互优化」');

  const restored = Core.toggleMine(state, 'T-101');
  assert.equal(restored.changed, true);
  assert.equal(restored.toast, '「资源画布拖拽交互优化」已恢复为 进行中');
  assert.equal(task.status, 'doing');
  assert.equal('completed' in task, false);
  assert.equal(state.activity[0].type, 'move');
  assert.equal(state.activity[0].text, '将「资源画布拖拽交互优化」恢复到 进行中');
  assert.equal(Core.toggleMine(state, 'T-404').changed, false);
});

test('completeQuick completes unfinished tasks and skips done or missing tasks', () => {
  const state = makeState({ activity: [] });
  const result = Core.completeQuick(state, 'T-101');
  assert.equal(result.changed, true);
  assert.equal(result.toast, '已完成「资源画布拖拽交互优化」');
  assert.equal(Core.findTask(state, 'T-101').status, 'done');
  assert.equal(Core.findTask(state, 'T-101').completed, '2026-12-17');
  assert.equal(state.activity[0].text, '完成了「资源画布拖拽交互优化」');

  const again = Core.completeQuick(state, 'T-101');
  assert.equal(again.changed, false);
  assert.equal(state.activity.length, 1);
  assert.equal(Core.completeQuick(state, 'T-404').changed, false);
});

test('updateTaskField handles status, priority, assignee and due inline edits', () => {
  const state = makeState({ activity: [] });
  const task = Core.findTask(state, 'T-101');

  const statusDone = Core.updateTaskField(state, 'T-101', 'status', 'done');
  assert.equal(statusDone.changed, true);
  assert.equal(statusDone.toast, '「资源画布拖拽交互优化」已更新为 已完成');
  assert.equal(task.status, 'done');
  assert.equal(task.completed, '2026-12-17');
  assert.equal(state.activity[0].type, 'done');
  assert.equal(state.activity[0].text, '将「资源画布拖拽交互优化」移动到 已完成');

  const statusBack = Core.updateTaskField(state, 'T-101', 'status', 'doing');
  assert.equal(statusBack.changed, true);
  assert.equal(task.status, 'doing');
  assert.equal('completed' in task, false);
  assert.equal(state.activity[0].type, 'move');

  const priority = Core.updateTaskField(state, 'T-101', 'priority', 'P0');
  assert.equal(priority.changed, true);
  assert.equal(priority.toast, '优先级已更新');
  assert.equal(task.priority, 'P0');
  assert.equal(state.activity.length, 2);

  const assignee = Core.updateTaskField(state, 'T-101', 'assignee', 'mia');
  assert.equal(assignee.changed, true);
  assert.equal(assignee.toast, '已分配给 Mia Wu');
  assert.equal(task.assignee, 'mia');
  assert.equal(state.activity[0].text, '将「资源画布拖拽交互优化」分配给 Mia Wu');
  assert.equal(Core.updateTaskField(state, 'T-101', 'assignee', 'nobody').changed, false);
  assert.equal(task.assignee, 'mia');

  const due = Core.updateTaskField(state, 'T-101', 'due', '2026-12-30');
  assert.equal(due.changed, true);
  assert.equal(due.toast, '截止日期已更新');
  assert.equal(task.due, '2026-12-30');
  assert.equal(Core.updateTaskField(state, 'T-101', 'due', '').changed, false);
  assert.equal(Core.updateTaskField(state, 'T-101', 'unknown', 'x').changed, false);
  assert.equal(Core.updateTaskField(state, 'T-404', 'priority', 'P0').changed, false);
});

test('subtask toggling and adding update the checklist without empty entries', () => {
  const state = makeState();
  const task = Core.findTask(state, 'T-101');
  const toggled = Core.toggleSubtask(state, 'T-101', 1, true);
  assert.equal(toggled.changed, true);
  assert.equal(task.subtasks[1].done, true);
  assert.equal(Core.toggleSubtask(state, 'T-101', 9, true).changed, false);
  assert.equal(Core.toggleSubtask(state, 'T-404', 0, true).changed, false);

  const added = Core.addSubtask(state, 'T-101', '  新增子任务  ');
  assert.equal(added.added, true);
  assert.equal(task.subtasks.length, 3);
  assert.deepEqual(task.subtasks[2], { text: '新增子任务', done: false });
  assert.deepEqual(Core.subtaskStats(task), { done: 2, total: 3, pct: 67 });

  const empty = Core.addSubtask(state, 'T-101', '   ');
  assert.equal(empty.added, false);
  assert.equal(empty.focus, true);
  assert.equal(task.subtasks.length, 3);
  assert.equal(Core.addSubtask(state, 'T-404', 'x').added, false);
});

test('addComment appends a comment, logs activity and rejects empty input', () => {
  const state = makeState({ activity: [] });
  const task = Core.findTask(state, 'T-101');
  const result = Core.addComment(state, 'T-101', '  进度更新  ');
  assert.equal(result.added, true);
  assert.equal(result.toast, '评论已发送');
  assert.deepEqual(task.comments[task.comments.length - 1], { who: 'alan', at: '刚刚', text: '进度更新' });
  assert.deepEqual(state.activity[0], {
    who: 'alan', type: 'comment', text: '在「资源画布拖拽交互优化」中发表了评论', at: '刚刚', projectId: 'p1'
  });

  const count = task.comments.length;
  const activityCount = state.activity.length;
  const empty = Core.addComment(state, 'T-101', '   ');
  assert.equal(empty.added, false);
  assert.equal(empty.focus, true);
  assert.equal(task.comments.length, count);
  assert.equal(state.activity.length, activityCount);
  assert.equal(Core.addComment(state, 'T-404', 'x').added, false);
});

test('createTask validates input, generates the next id and prepends the task with activity', () => {
  const state = makeState({ activity: [] });
  const count = state.tasks.length;
  const result = Core.createTask(state, {
    title: '  新建测试任务  ', projectId: 'p1', assignee: 'leo', priority: 'P1',
    status: 'doing', due: '2026-12-25', tags: '前端，交互, 测试', desc: '  描述  '
  });
  assert.equal(result.ok, true);
  assert.equal(result.toast, '任务「新建测试任务」已创建');
  assert.equal(state.tasks.length, count + 1);
  const nt = state.tasks[0];
  assert.equal(nt.id, 'T-602');
  assert.equal(nt.title, '新建测试任务');
  assert.equal(nt.projectId, 'p1');
  assert.equal(nt.status, 'doing');
  assert.equal(nt.priority, 'P1');
  assert.equal(nt.assignee, 'leo');
  assert.equal(nt.reporter, 'alan');
  assert.equal(nt.start, '2026-12-17');
  assert.equal(nt.due, '2026-12-25');
  assert.deepEqual(nt.tags, ['前端', '交互', '测试']);
  assert.equal(nt.desc, '描述');
  assert.deepEqual(nt.subtasks, []);
  assert.deepEqual(nt.comments, []);
  assert.equal('completed' in nt, false);
  assert.deepEqual(state.activity[0], {
    who: 'alan', type: 'create', text: '创建了任务「新建测试任务」', at: '刚刚', projectId: 'p1'
  });

  const defaults = Core.createTask(state, { title: '仅标题任务', projectId: 'p2', assignee: 'mia', due: '2026-12-20' });
  assert.equal(defaults.ok, true);
  const dt = state.tasks[0];
  assert.equal(dt.id, 'T-603');
  assert.equal(dt.priority, 'P2');
  assert.equal(dt.status, 'todo');
  assert.deepEqual(dt.tags, []);
  assert.equal(dt.desc, '');
});

test('createTask rejects missing or invalid fields without mutating state', () => {
  const state = makeState({ activity: [] });
  const count = state.tasks.length;
  const base = { title: '合法标题', projectId: 'p1', assignee: 'leo', due: '2026-12-25' };

  const noTitle = Core.createTask(state, { ...base, title: '   ' });
  assert.equal(noTitle.ok, false);
  assert.ok(noTitle.errors.title);

  const longTitle = Core.createTask(state, { ...base, title: '字'.repeat(61) });
  assert.equal(longTitle.ok, false);
  assert.ok(longTitle.errors.title);

  const badProject = Core.createTask(state, { ...base, projectId: 'nope' });
  assert.equal(badProject.ok, false);
  assert.ok(badProject.errors.projectId);

  const badAssignee = Core.createTask(state, { ...base, assignee: 'nope' });
  assert.equal(badAssignee.ok, false);
  assert.ok(badAssignee.errors.assignee);

  const noDue = Core.createTask(state, { ...base, due: '' });
  assert.equal(noDue.ok, false);
  assert.ok(noDue.errors.due);

  assert.equal(state.tasks.length, count);
  assert.equal(state.activity.length, 0);

  const sixty = Core.createTask(state, { ...base, title: '字'.repeat(60), status: 'weird' });
  assert.equal(sixty.ok, true);
  assert.equal(state.tasks[0].status, 'todo');
});

test('defaultTaskDraft picks project, assignee, priority, status and due defaults', () => {
  const state = makeState();
  assert.deepEqual(Core.defaultTaskDraft(state, 'p2', 'doing'), {
    projectId: 'p2', assigneeId: 'alan', priority: 'P2', status: 'doing', due: '2026-12-22'
  });
  assert.deepEqual(Core.defaultTaskDraft(state, 'unknown', null), {
    projectId: 'p1', assigneeId: 'alan', priority: 'P2', status: 'todo', due: '2026-12-22'
  });
  assert.equal(Core.defaultTaskDraft(state, 'p5', 'review').status, 'todo');
  assert.equal(Core.defaultTaskDraft(state, '', '').projectId, 'p1');
});

test('parseHash parses page, project view and task deep links with validation', () => {
  const state = makeState();
  assert.deepEqual(Core.parseHash('#page=dashboard', state), { view: 'dashboard' });
  assert.deepEqual(Core.parseHash('#page=projects', state), { view: 'projects' });
  assert.deepEqual(Core.parseHash('#page=my-tasks', state), { view: 'my-tasks' });
  assert.deepEqual(Core.parseHash('#page=team', state), { view: 'team' });
  assert.deepEqual(Core.parseHash('#project=p1', state), { view: 'project', projectId: 'p1', projectView: 'board' });
  assert.deepEqual(Core.parseHash('#project=p1&view=list', state), { view: 'project', projectId: 'p1', projectView: 'list' });
  assert.deepEqual(Core.parseHash('#project=p2&view=timeline', state), { view: 'project', projectId: 'p2', projectView: 'timeline' });
  assert.deepEqual(Core.parseHash('#project=p2&view=bogus', state), { view: 'project', projectId: 'p2', projectView: 'board' });
  assert.deepEqual(Core.parseHash('#task=T-101', state), { taskId: 'T-101' });
  assert.deepEqual(Core.parseHash('#task=T-101&page=my-tasks', state), { view: 'my-tasks', taskId: 'T-101' });
  assert.deepEqual(Core.parseHash('#task=T-101&page=bogus', state), { taskId: 'T-101' });
  assert.equal(Core.parseHash('#project=unknown', state), null);
  assert.equal(Core.parseHash('#task=T-999', state), null);
  assert.equal(Core.parseHash('#page=bogus', state), null);
  assert.equal(Core.parseHash('', state), null);
  assert.equal(Core.parseHash('#', state), null);
});

test('activityFor lists task milestones newest first including overdue notes', () => {
  const state = makeState({ today: '2026-12-17' });
  const overdueDoing = Core.activityFor(state, Core.findTask(state, 'T-201'));
  assert.deepEqual(overdueDoing.map(a => a.text), [
    '已超过截止日期 2026-12-15',
    'Leo Zhang 开始处理任务',
    'Mia Wu 创建了任务，计划 2026-12-02 开始'
  ]);
  assert.equal(overdueDoing[0].at, '2026-12-17');

  const reviewTask = Core.findTask(state, 'T-202');
  const reviewItems = Core.activityFor(state, reviewTask);
  assert.equal(reviewItems[0].text, '已超过截止日期 2026-12-16');
  assert.equal(reviewItems[1].text, '已提交评审，等待确认');
  assert.equal(reviewItems[1].at, '评审中');

  const doneTask = {
    id: 'T-901', projectId: 'p1', title: '已完成任务', status: 'done', priority: 'P2',
    assignee: 'leo', reporter: 'grace', start: '2026-12-01', due: '2026-12-05', completed: '2026-12-04'
  };
  const doneItems = Core.activityFor(state, doneTask);
  assert.deepEqual(doneItems.map(a => a.text), ['任务已完成', 'Grace Lin 创建了任务，计划 2026-12-01 开始']);
  assert.equal(doneItems[0].at, '2026-12-04');
});
