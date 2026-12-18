// AI-Generated: Qoder Agent 2026-12-17
/* ============================================================
   GCCP TaskHub · 视图构建（纯 HTML 字符串函数，无 DOM 依赖）
   浏览器：window.TaskHubViews；Node：require('./views.js')
   ============================================================ */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory(require('./core.js'));
  else root.TaskHubViews = factory(root.TaskHubCore);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Core) {
  'use strict';

  const esc = Core.esc;
  const ICON = {
    cmt: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H9l-5 4V6z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l9 5-9 5-9-5 9-5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 13l9 5 9-5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 4l9 16H3L12 4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 10v4.5M12 17.5v.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M8 12.3l2.8 2.8L16 9.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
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

  /* ---------------- 小组件 ---------------- */
  function avatar(state, id, size) {
    const u = Core.findUser(state, id);
    return `<span class="av ${size || ''}" style="background:${esc(u.color)}" title="${esc(u.name)}">${esc(u.initials)}</span>`;
  }
  function avatarStack(state, ids, max, size) {
    const list = (ids || []).slice(0, max || 4);
    const more = (ids || []).length - list.length;
    return `<div class="av-stack">${list.map(id => avatar(state, id, size || 'xs')).join('')}${more > 0 ? `<span class="av ${size || 'xs'} more">+${more}</span>` : ''}</div>`;
  }
  function priorityBadge(state, p) {
    const m = (state.priority && state.priority[p]) || Core.PRIORITY_META[p] || Core.PRIORITY_META.P2;
    return `<span class="prio ${esc(m.cls)}">${esc(m.label)}</span>`;
  }
  function statusBadge(state, s) {
    const m = Core.statusOf(state, s);
    return `<span class="badge st-${esc(s)}"><i></i>${esc(m.label)}</span>`;
  }
  function healthBadge(h) {
    const m = HEALTH[h] || HEALTH.good;
    return `<span class="badge ${m.cls}"><i></i>${m.label}</span>`;
  }
  function projectBadge(s) {
    const m = PROJ_STATUS[s] || PROJ_STATUS.active;
    return `<span class="badge ${m.cls}"><i></i>${m.label}</span>`;
  }
  function tagChip(text) { return `<span class="tag">${esc(text)}</span>`; }
  function navCount(state) {
    return state.tasks.filter(t => t.assignee === state.currentUser && t.status !== 'done').length;
  }

  /* ============================================================
     工作台 Dashboard
     ============================================================ */
  function dashboardHTML(state) {
    const stats = Core.dashboardStats(state);
    const me = Core.findUser(state, state.currentUser);
    const firstName = String(me.name || '').split(' ')[0] || 'there';

    const projRows = Core.dashboardProjects(state).map(p => {
      const ps = Core.projectStats(state, p.id);
      return `<div class="proj-row" data-project="${esc(p.id)}" role="button" tabindex="0">
      <span class="proj-dot" style="background:${esc(p.color)}"></span>
      <div class="proj-main">
        <div class="proj-name">${esc(p.name)}<span class="code">${esc(p.code)}</span></div>
        <div class="proj-bar">
          <div class="progress"><i style="width:${ps.pct}%;background:${esc(p.color)}"></i></div>
          <span class="pct">${ps.pct}%</span>
          <span class="proj-tasks">${ps.open}/${ps.total} 在办</span>
        </div>
      </div>
      ${healthBadge(ps.health)}
      ${avatarStack(state, p.members, 3, 'xs')}
    </div>`;
    }).join('');

    const todoRows = stats.myOpen.length ? stats.myOpen.slice(0, 5).map(t => {
      const d = Core.dueInfo(state, t);
      const p = Core.findProject(state, t.projectId);
      return `<div class="todo-item" data-task="${esc(t.id)}" role="button" tabindex="0">
      <button class="todo-check" data-complete="${esc(t.id)}" title="标记为已完成"></button>
      <div class="todo-main">
        <div class="todo-title">${esc(t.title)}</div>
        <div class="todo-sub">${esc(p.code)} · <span class="${d.cls}">${esc(d.text)}</span></div>
      </div>
      ${priorityBadge(state, t.priority)}
    </div>`;
    }).join('') : `<div class="empty-state" style="border:none;padding:26px">全部处理完毕，没有待办任务 🎉</div>`;

    const loadRows = Core.dashboardLoads(state).map(({ user, open, pct }) => {
      const cls = pct >= 100 ? 'high' : pct >= 70 ? 'warn' : '';
      return `<div class="load-row">
      ${avatar(state, user.id, 'sm')}
      <div class="load-main">
        <div class="load-name">${esc(user.name)}<span>${esc(user.role)}</span></div>
        <div class="load-bar"><i class="${cls}" style="width:${pct}%"></i></div>
      </div>
      <span class="load-num">${open} 项</span>
    </div>`;
    }).join('');

    const feed = state.activity.slice(0, 7).map(a => {
      const p = Core.findProject(state, a.projectId);
      const who = Core.findUser(state, a.who);
      return `<div class="feed-item">
      ${avatar(state, a.who, 'sm')}
      <div>
        <div class="feed-text"><b>${esc(who.name)}</b> ${esc(a.text)}</div>
        <div class="feed-meta">${esc(a.at)} · ${esc(p.code)}</div>
      </div>
    </div>`;
    }).join('');

    return `
    <div class="hero">
      <span class="hero-orb a"></span><span class="hero-orb b"></span><span class="hero-orb c"></span>
      <div class="hero-copy">
        <div class="hero-kicker">Workspace · ${esc(Core.dateCN(state.today))}</div>
        <h1 class="hero-title">Good afternoon, ${esc(firstName)}</h1>
        <p class="hero-sub">未来 7 天有 <b>${stats.dueSoon}</b> 项任务到期，<b>${stats.overdue}</b> 项已逾期，记得及时跟进。</p>
        <div class="hero-actions">
          <button class="hero-btn solid" data-nav="my-tasks">查看我的任务 →</button>
          <button class="hero-btn ghost" data-newtask="">＋ 新建任务</button>
        </div>
      </div>
      <div class="hero-panel">
        <div class="hero-panel-label">GCCP 整体完成度</div>
        <div class="hero-panel-num">${stats.overall}%</div>
        <div class="hero-panel-sub">共 ${state.tasks.length} 个任务 · ${state.projects.length} 个项目</div>
        <div class="hero-panel-rows"><span>已完成 ${stats.done}</span><span>进行中 ${stats.active}</span></div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">进行中任务</span><span class="kpi-icon brand">${ICON.layers}</span></div>
        <div class="kpi-num">${stats.active}</div>
        <div class="kpi-meta">另有 <b>${stats.todoCount}</b> 项待办排队中</div>
      </div>
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">7 天内到期</span><span class="kpi-icon amber">${ICON.calendar}</span></div>
        <div class="kpi-num">${stats.dueSoon}</div>
        <div class="kpi-meta">其中今天到期 <b>${stats.dueToday}</b> 项</div>
      </div>
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">已逾期</span><span class="kpi-icon red">${ICON.alert}</span></div>
        <div class="kpi-num">${stats.overdue}</div>
        <div class="kpi-meta">${stats.overdue ? '<span class="warn">需要尽快处理</span>' : '暂无逾期任务'}</div>
      </div>
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">已完成</span><span class="kpi-icon green">${ICON.check}</span></div>
        <div class="kpi-num">${stats.done}</div>
        <div class="kpi-meta">整体完成度 <span class="ok">${stats.overall}%</span></div>
      </div>
    </div>

    <div class="dash-grid">
      <div class="card span-7">
        <div class="card-head">
          <div><div class="card-title">项目进度</div><div class="card-sub">GCCP 项目群整体推进情况</div></div>
          <button class="link-more" data-nav="projects">全部项目 →</button>
        </div>
        <div class="proj-list">${projRows}</div>
      </div>

      <div class="card span-5">
        <div class="card-head">
          <div><div class="card-title">我的待办</div><div class="card-sub">${esc(me.name)} · ${stats.myOpen.length} 项未完成</div></div>
          <button class="link-more" data-nav="my-tasks">全部 →</button>
        </div>
        <div class="todo-list">${todoRows}</div>
      </div>

      <div class="card span-5">
        <div class="card-head">
          <div><div class="card-title">团队负载</div><div class="card-sub">按在办任务数排序</div></div>
          <button class="link-more" data-nav="team">团队 →</button>
        </div>
        <div class="load-list">${loadRows}</div>
      </div>

      <div class="card span-7">
        <div class="card-head"><div><div class="card-title">最近动态</div><div class="card-sub">项目群内的最新任务变更</div></div></div>
        <div class="feed">${feed}</div>
      </div>
    </div>
  `;
  }

  /* ============================================================
     项目列表 Projects
     ============================================================ */
  function projectCardsHTML(state, filter, search) {
    const list = Core.filteredProjects(state, filter, search);
    if (!list.length) return `<div class="empty-state">没有匹配的项目，试试调整筛选条件或搜索关键词。</div>`;
    return list.map(p => {
      const ps = Core.projectStats(state, p.id);
      return `<div class="proj-card" data-project="${esc(p.id)}" role="button" tabindex="0" style="--pc:${esc(p.color)}">
    <div class="proj-card-top">
      <span class="proj-code">${esc(p.code)}</span>
      ${projectBadge(p.status)}
    </div>
    <div class="proj-card-name">${esc(p.name)}</div>
    <div class="proj-card-desc">${esc(p.desc)}</div>
    <div class="proj-card-progress">
      <div class="proj-card-progress-top"><span>完成度</span><b>${ps.pct}%</b></div>
      <div class="progress"><i style="width:${ps.pct}%;background:${esc(p.color)}"></i></div>
    </div>
    <div class="proj-card-meta">
      ${healthBadge(ps.health)}
      <span class="sep"></span>
      <span>${ps.total} 个任务 · ${ps.open} 项在办</span>
    </div>
    <div class="proj-card-foot">
      ${avatarStack(state, p.members, 4, 'sm')}
      <span class="proj-card-due">${esc(p.due)} 截止</span>
    </div>
  </div>`;
    }).join('');
  }
  function projectsPageHTML(state, ui) {
    const opts = ui || {};
    const filter = opts.filter || 'all';
    const search = opts.search || '';
    const counts = Core.projectFilterCounts(state);
    const chips = [
      ['all', '全部'], ['active', '进行中'], ['planning', '规划中'], ['done', '已完成'], ['risk', '有风险']
    ].map(([k, label]) => `<button class="chip ${filter === k ? 'active' : ''}" data-pfilter="${k}">${label}<span class="n">${counts[k]}</span></button>`).join('');
    return `
    <div class="page-head">
      <div>
        <div class="page-kicker">Projects</div>
        <h1 class="page-title">项目</h1>
        <p class="page-sub">管理 GCCP 项目群的全部项目与推进节奏。</p>
      </div>
      <button class="btn primary" data-toast="新建项目流程（演示原型）">＋ 新建项目</button>
    </div>
    <div class="chip-row">
      ${chips}
      <input class="input search-input" id="projSearch" placeholder="搜索项目名称或编号…" value="${esc(search)}">
    </div>
    <div class="proj-grid" id="projGrid">${projectCardsHTML(state, filter, search)}</div>
  `;
  }

  /* ============================================================
     项目详情 Project Detail
     ============================================================ */
  function taskCardHTML(state, t) {
    const d = Core.dueInfo(state, t);
    const subs = t.subtasks || [];
    const ss = Core.subtaskStats(t);
    const overdueCls = Core.isOverdue(state, t) ? ' is-overdue' : '';
    return `<article class="task-card${overdueCls}" draggable="true" data-task="${esc(t.id)}">
    <div class="tc-top">${priorityBadge(state, t.priority)}<span class="tc-id">${esc(t.id)}</span></div>
    <div class="tc-title">${esc(t.title)}</div>
    ${t.tags && t.tags.length ? `<div class="tc-tags">${t.tags.map(tagChip).join('')}</div>` : ''}
    ${subs.length ? `<div class="tc-sub"><div class="progress"><i style="width:${ss.pct}%"></i></div><span>${ss.done}/${ss.total}</span></div>` : ''}
    <div class="tc-foot">
      <span class="due ${d.cls}">${esc(d.short)}</span>
      <span class="spacer"></span>
      ${t.comments && t.comments.length ? `<span class="tc-meta">${ICON.cmt}${t.comments.length}</span>` : ''}
      ${avatar(state, t.assignee, 'xs')}
    </div>
  </article>`;
  }

  function boardHTML(state, projectId) {
    return `<div class="board">${Core.boardColumns(state, projectId).map(col => {
      const list = col.tasks;
      return `<div class="col" data-status="${esc(col.status)}">
      <div class="col-head">
        <span class="col-dot" style="background:${esc(col.color)}"></span>
        <span class="col-name">${esc(col.label)}</span>
        <span class="col-n">${list.length}</span>
        <button class="col-add" data-newtask="${esc(projectId)}" data-status="${esc(col.status)}" title="在此列新建任务">＋</button>
      </div>
      <div class="col-body">
        ${list.length ? list.map(t => taskCardHTML(state, t)).join('') : `<div class="col-empty">暂无任务<br>可拖拽卡片到此列</div>`}
      </div>
    </div>`;
    }).join('')}</div>`;
  }

  function listHTML(state, projectId) {
    const ts = Core.projectListTasks(state, projectId);
    const rows = ts.map(t => {
      const d = Core.dueInfo(state, t);
      const subs = t.subtasks || [];
      const ss = Core.subtaskStats(t);
      const pct = subs.length ? ss.pct : (t.status === 'done' ? 100 : 0);
      return `<tr class="clickable" data-task="${esc(t.id)}">
      <td><div class="cell-main">${esc(t.title)}</div><div class="cell-sub">${esc(t.id)}${t.tags && t.tags.length ? ' · ' + t.tags.map(esc).join(' / ') : ''}</div></td>
      <td>${statusBadge(state, t.status)}</td>
      <td>${priorityBadge(state, t.priority)}</td>
      <td><span class="cell-who">${avatar(state, t.assignee, 'xs')}${esc(Core.findUser(state, t.assignee).name)}</span></td>
      <td><span class="due ${d.cls}">${esc(d.text)}</span></td>
      <td><span class="cell-prog"><span class="progress"><i style="width:${pct}%"></i></span><span>${subs.length ? ss.done + '/' + ss.total : (t.status === 'done' ? '完成' : '—')}</span></span></td>
    </tr>`;
    }).join('');
    return `<div class="card table-card"><div class="table-wrap"><table class="tbl">
    <thead><tr><th>任务</th><th>状态</th><th>优先级</th><th>负责人</th><th>截止日期</th><th>子任务</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div></div>`;
  }

  function timelineHTML(state, projectId) {
    const model = Core.timelineModel(state, projectId);
    const rows = model.rows.map(r => {
      const t = r.task;
      return `<div class="tl-row">
      <div class="tl-name" data-task="${esc(t.id)}">${avatar(state, t.assignee, 'xs')}<span class="t">${esc(t.title)}</span></div>
      <div class="tl-track">
        <div class="tl-bar st-${esc(t.status)}${r.overdue ? ' is-overdue' : ''}" data-task="${esc(t.id)}" style="left:${r.left.toFixed(2)}%;width:${r.width.toFixed(2)}%" title="${esc(t.title)} · ${esc(r.due.text)}"><span>${esc(r.due.short)}</span></div>
      </div>
    </div>`;
    }).join('');
    return `<div class="card tl-card"><div class="tl-scroll"><div class="tl-inner">
    <div class="tl-head">
      <div class="tl-name-col">任务 · ${model.rows.length}</div>
      <div class="tl-weeks" style="grid-template-columns:repeat(${Core.TL_WEEKS},1fr)">${model.weeks.map(w => `<div class="tl-week">${esc(w)}</div>`).join('')}</div>
    </div>
    <div class="tl-body">
      <div class="tl-grid" style="grid-template-columns:repeat(${Core.TL_WEEKS},1fr)">${model.weeks.map(() => '<span></span>').join('')}</div>
      <div class="tl-today" style="left:calc(250px + (100% - 250px) * ${model.todayPct.toFixed(4)})"></div>
      ${rows}
    </div>
  </div></div></div>`;
  }

  function projectBodyHTML(state, projectId, projectView) {
    if (projectView === 'list') return listHTML(state, projectId);
    if (projectView === 'timeline') return timelineHTML(state, projectId);
    return boardHTML(state, projectId);
  }

  function projectDetailHTML(state, projectId, projectView) {
    const p = Core.findProject(state, projectId);
    const ps = Core.projectStats(state, projectId);
    const view = ['board', 'list', 'timeline'].includes(projectView) ? projectView : 'board';
    const mark = String(p.code || '').split('-')[0];
    const hint = view === 'board'
      ? '拖拽卡片可变更任务状态 · 点击卡片查看详情'
      : view === 'list' ? '点击任意行查看任务详情' : '按计划展示任务起止区间 · 绿色竖线为今天';
    return `
    <div class="crumb">
      <button class="crumb-link" data-nav="projects">← 全部项目</button>
      <span>/</span><span>${esc(p.code)}</span>
    </div>

    <div class="card pd-head">
      <div class="pd-head-top">
        <div class="pd-ident">
          <span class="proj-mark" style="background:${esc(p.color)}">${esc(mark)}</span>
          <div>
            <div class="pd-title-row">
              <h1 class="pd-title">${esc(p.name)}</h1>
              ${projectBadge(p.status)}
              ${healthBadge(ps.health)}
            </div>
            <p class="pd-desc">${esc(p.desc)}</p>
            <div class="pd-meta">
              <span class="who">负责人 ${avatar(state, p.owner, 'xs')}<b>${esc(Core.findUser(state, p.owner).name)}</b></span>
              <span>·</span>
              <span>截止 <b>${esc(p.due)}</b></span>
              <span>·</span>
              ${avatarStack(state, p.members, 5, 'xs')}
            </div>
          </div>
        </div>
        <div class="pd-actions">
          <button class="btn" data-toast="项目设置（演示原型）">项目设置</button>
          <button class="btn primary" data-newtask="${esc(p.id)}">＋ 新建任务</button>
        </div>
      </div>
      <div class="pd-stats">
        <div class="pd-stat"><b>${ps.total}</b><span>全部任务</span></div>
        <div class="pd-stat"><b>${ps.todo}</b><span>待办</span></div>
        <div class="pd-stat"><b class="c-doing">${ps.doing}</b><span>进行中</span></div>
        <div class="pd-stat"><b class="c-review">${ps.review}</b><span>评审中</span></div>
        <div class="pd-stat"><b class="c-done">${ps.done}</b><span>已完成</span></div>
        <div class="pd-progress">
          <div class="pd-progress-top"><span>项目完成度</span><b>${ps.pct}%</b></div>
          <div class="progress"><i style="width:${ps.pct}%;background:${esc(p.color)}"></i></div>
        </div>
      </div>
    </div>

    <div class="pd-toolbar">
      <div class="tabs">
        <button class="${view === 'board' ? 'active' : ''}" data-pview="board">看板</button>
        <button class="${view === 'list' ? 'active' : ''}" data-pview="list">列表</button>
        <button class="${view === 'timeline' ? 'active' : ''}" data-pview="timeline">时间线</button>
      </div>
      <div class="pd-hint">${hint}${ps.overdue ? ` · <span style="color:var(--red);font-weight:700">${ps.overdue} 项任务已逾期</span>` : ''}</div>
    </div>

    <div id="pdBody">${projectBodyHTML(state, projectId, view)}</div>
  `;
  }

  /* ============================================================
     我的任务 My Tasks
     ============================================================ */
  function myTasksListHTML(state, myFilter) {
    const f = myFilter || 'all';
    const groups = Core.myTasksGroups(state, f);
    if (!groups.length) return `<div class="empty-state">该状态下暂无任务。</div>`;
    return `<div class="card"><div class="my-list">${groups.map(g => `
    <div class="my-group-title"><i style="background:${esc(g.color)}"></i>${esc(g.label)} · ${g.items.length}</div>
    ${g.items.map(t => {
      const d = Core.dueInfo(state, t);
      const p = Core.findProject(state, t.projectId);
      const isDone = t.status === 'done';
      return `<div class="my-row ${isDone ? 'done' : ''}" data-task="${esc(t.id)}">
        <button class="my-check ${isDone ? 'on' : ''}" data-toggle="${esc(t.id)}" title="${isDone ? '恢复为进行中' : '标记为已完成'}"></button>
        <div class="my-main">
          <div class="my-title">${esc(t.title)}</div>
          <div class="my-sub"><span class="proj-ref">${esc(p.code)}</span><span>${esc(p.name)}</span>${(t.tags || []).map(tagChip).join('')}</div>
        </div>
        ${priorityBadge(state, t.priority)}
        <div class="my-col">${statusBadge(state, t.status)}</div>
        <div class="my-due"><span class="due ${d.cls}">${esc(isDone ? d.short : d.text)}</span></div>
      </div>`;
    }).join('')}
  `).join('')}</div></div>`;
  }
  function myTasksHTML(state, myFilter) {
    const f = myFilter || 'all';
    const data = Core.myTasksData(state, f);
    const me = Core.findUser(state, state.currentUser);
    const filters = [['all', '全部'], ['doing', '进行中'], ['todo', '待办'], ['review', '评审中'], ['done', '已完成']];
    const chips = filters.map(([k, label]) => `<button class="chip ${f === k ? 'active' : ''}" data-myfilter="${k}">${label}<span class="n">${data.counts[k]}</span></button>`).join('');
    return `
    <div class="page-head">
      <div>
        <div class="page-kicker">My Tasks</div>
        <h1 class="page-title">我的任务</h1>
        <p class="page-sub">分配给 ${esc(me.name)} 的任务，按截止日期排序。</p>
      </div>
    </div>

    <div class="my-summary">
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">未完成</span><span class="kpi-icon brand">${ICON.layers}</span></div>
        <div class="kpi-num">${data.open.length}</div>
        <div class="kpi-meta">待办 ${data.counts.todo} · 进行中 ${data.counts.doing} · 评审中 ${data.counts.review}</div>
      </div>
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">7 天内到期</span><span class="kpi-icon amber">${ICON.calendar}</span></div>
        <div class="kpi-num">${data.dueSoon.length}</div>
        <div class="kpi-meta">按截止日期优先处理</div>
      </div>
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">已逾期</span><span class="kpi-icon red">${ICON.alert}</span></div>
        <div class="kpi-num">${data.overdue.length}</div>
        <div class="kpi-meta">${data.overdue.length ? '<span class="warn">需要尽快处理</span>' : '暂无逾期任务'}</div>
      </div>
      <div class="kpi">
        <div class="kpi-top"><span class="kpi-label">已完成</span><span class="kpi-icon green">${ICON.check}</span></div>
        <div class="kpi-num">${data.done.length}</div>
        <div class="kpi-meta">历史累计完成</div>
      </div>
    </div>

    <div class="chip-row">${chips}</div>
    <div id="myList">${myTasksListHTML(state, f)}</div>
  `;
  }

  /* ============================================================
     团队 Team
     ============================================================ */
  function teamHTML(state) {
    const cards = Core.teamMembers(state).map(m => {
      const u = m.user;
      return `<div class="member-card">
      <div class="member-top">
        ${avatar(state, u.id, 'lg')}
        <div><div class="member-name">${esc(u.name)}</div><div class="member-role">${esc(u.role)}</div></div>
        <span class="load-pill ${m.level}">${m.levelLabel}</span>
      </div>
      <div class="member-load">
        <div class="member-load-top"><span>任务负荷 · 在办 ${m.open} 项</span><b class="${m.level}">${m.pct}%</b></div>
        <div class="load-bar"><i class="${m.level === 'ok' ? '' : m.level}" style="width:${m.pct}%"></i></div>
      </div>
      <div class="member-stats">
        <div><b>${m.active}</b><span>进行中</span></div>
        <div><b>${m.done}</b><span>已完成</span></div>
        <div class="${m.overdue ? 'danger' : ''}"><b>${m.overdue}</b><span>已逾期</span></div>
      </div>
    </div>`;
    }).join('');
    return `
    <div class="page-head">
      <div>
        <div class="page-kicker">Team</div>
        <h1 class="page-title">团队</h1>
        <p class="page-sub">GCCP 项目群成员的任务负荷与产出概览（容量基准：每人 ${Core.CAPACITY} 项在办任务）。</p>
      </div>
    </div>
    <div class="team-grid">${cards}</div>
  `;
  }

  /* ============================================================
     任务详情抽屉
     ============================================================ */
  function drawerHeader(state, taskId) {
    const t = Core.findTask(state, taskId);
    if (!t) return { idText: '', title: '' };
    const p = Core.findProject(state, t.projectId);
    return { idText: `${t.id} · ${p.code} · ${p.name}`, title: t.title };
  }
  function drawerBodyHTML(state, taskId) {
    const t = Core.findTask(state, taskId);
    if (!t) return '';
    const p = Core.findProject(state, t.projectId);
    const subs = t.subtasks || [];
    const ss = Core.subtaskStats(t);
    const cmts = t.comments || [];
    const statusOrder = state.statusOrder || Core.STATUS_ORDER || ['todo', 'doing', 'review', 'done'];
    const prioDict = state.priority || Core.PRIORITY_META;
    return `
    <div class="dr-section">
      <div class="dr-props">
        <div class="dr-prop">
          <label>状态</label>
          <select class="select" data-field="status">${statusOrder.map(s => `<option value="${esc(s)}" ${t.status === s ? 'selected' : ''}>${esc(Core.statusOf(state, s).label)}</option>`).join('')}</select>
        </div>
        <div class="dr-prop">
          <label>优先级</label>
          <select class="select" data-field="priority">${Object.keys(prioDict).map(k => `<option value="${esc(k)}" ${t.priority === k ? 'selected' : ''}>${esc(prioDict[k].label)}</option>`).join('')}</select>
        </div>
        <div class="dr-prop">
          <label>负责人</label>
          <select class="select" data-field="assignee">${Object.values(state.users).map(u => `<option value="${esc(u.id)}" ${t.assignee === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>
        </div>
        <div class="dr-prop">
          <label>截止日期</label>
          <input class="input" type="date" data-field="due" value="${esc(t.due)}">
        </div>
        <div class="dr-prop">
          <label>所属项目</label>
          <div class="dr-static"><span class="proj-dot" style="background:${esc(p.color)}"></span>${esc(p.name)}</div>
        </div>
        <div class="dr-prop">
          <label>创建人</label>
          <div class="dr-static">${avatar(state, t.reporter, 'xs')}${esc(Core.findUser(state, t.reporter).name)}</div>
        </div>
      </div>
    </div>

    ${t.tags && t.tags.length ? `<div class="dr-section"><div class="section-label">标签</div><div class="dr-tags">${t.tags.map(tagChip).join('')}</div></div>` : ''}

    <div class="dr-section">
      <div class="section-label">描述</div>
      <p class="dr-desc">${esc(t.desc || '暂无描述')}</p>
    </div>

    <div class="dr-section">
      <div class="section-label">子任务 <span class="count">${ss.done}/${ss.total}</span></div>
      ${subs.length ? `<div class="sub-progress"><div class="progress"><i style="width:${ss.pct}%"></i></div><span class="pct">${ss.pct}%</span></div>` : ''}
      <div class="sub-list">
        ${subs.map((s, i) => `<label class="sub-item ${s.done ? 'done' : ''}"><input type="checkbox" data-sub="${i}" ${s.done ? 'checked' : ''}><span>${esc(s.text)}</span></label>`).join('')}
      </div>
      <div class="sub-add">
        <input id="subInput" placeholder="添加子任务，回车确认…">
        <button type="button" id="subAddBtn" title="添加">＋</button>
      </div>
    </div>

    <div class="dr-section">
      <div class="section-label">评论 <span class="count">${cmts.length}</span></div>
      ${cmts.length
        ? `<div class="cmt-list">${cmts.map(c => `<div class="cmt">${avatar(state, c.who, 'sm')}<div class="cmt-bubble"><div class="cmt-head"><span class="cmt-who">${esc(Core.findUser(state, c.who).name)}</span><span class="cmt-at">${esc(c.at)}</span></div><div class="cmt-text">${esc(c.text)}</div></div></div>`).join('')}</div>`
        : `<div class="cmt-empty">暂无评论，来说两句吧。</div>`}
      <div class="cmt-form">
        ${avatar(state, state.currentUser, 'sm')}
        <textarea id="cmtInput" placeholder="写下评论…"></textarea>
        <button class="btn primary sm" type="button" id="cmtSend">发送</button>
      </div>
    </div>

    <div class="dr-section">
      <div class="section-label">活动记录</div>
      <div class="act-list">
        ${Core.activityFor(state, t).map(a => `<div class="act"><div>${esc(a.text)}</div><div class="act-time">${esc(a.at)}</div></div>`).join('')}
      </div>
    </div>
  `;
  }

  /* ============================================================
     全局搜索与表单选项
     ============================================================ */
  function searchResultsHTML(state, raw) {
    const list = Core.searchTasks(state, raw);
    if (!list.length) return `<div class="sr-empty">没有找到匹配「${esc(raw)}」的任务</div>`;
    return list.map(t => {
      const p = Core.findProject(state, t.projectId);
      return `<button class="sr-item" data-task="${esc(t.id)}">
      ${statusBadge(state, t.status)}
      <span class="sr-main">
        <span class="sr-title">${esc(t.title)}</span>
        <span class="sr-sub">${esc(t.id)} · ${esc(p.code)} ${esc(p.name)} · ${esc(Core.findUser(state, t.assignee).name)}</span>
      </span>
      ${priorityBadge(state, t.priority)}
    </button>`;
    }).join('');
  }

  function projectOptionsHTML(state, selectedId) {
    return state.projects.map(p => `<option value="${esc(p.id)}" ${p.id === selectedId ? 'selected' : ''}>${esc(p.name)}（${esc(p.code)}）</option>`).join('');
  }
  function assigneeOptionsHTML(state, selectedId) {
    return Object.values(state.users).map(u => `<option value="${esc(u.id)}" ${u.id === selectedId ? 'selected' : ''}>${esc(u.name)} · ${esc(u.role)}</option>`).join('');
  }

  return {
    avatar, avatarStack, priorityBadge, statusBadge, healthBadge, projectBadge, tagChip, navCount,
    dashboardHTML, projectsPageHTML, projectCardsHTML, projectDetailHTML, projectBodyHTML,
    boardHTML, listHTML, timelineHTML, taskCardHTML, myTasksHTML, myTasksListHTML, teamHTML,
    drawerHeader, drawerBodyHTML, searchResultsHTML, projectOptionsHTML, assigneeOptionsHTML
  };
});
