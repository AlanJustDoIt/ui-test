// AI-Generated: Qoder Agent 2026-12-17
/* ============================================================
   GCCP TaskHub · 浏览器胶水层（路由、事件、持久化、Toast）
   依赖：data.js（seed 数据）、core.js（TaskHubCore）、views.js（TaskHubViews）
   ============================================================ */
(function () {
  'use strict';

  const Core = window.TaskHubCore;
  const Views = window.TaskHubViews;
  const STORAGE_KEY = 'gccp-taskhub:v1';
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

  function loadSaved() {
    try {
      if (!window.localStorage) return null;
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.tasks) && Array.isArray(parsed.projects) && Array.isArray(parsed.activity)) {
        return parsed;
      }
    } catch (err) { /* fall back to seed data */ }
    return null;
  }

  function createInitialState() {
    const saved = loadSaved();
    return Core.createState({
      TODAY: window.TODAY,
      CURRENT_USER: window.CURRENT_USER,
      USERS: window.USERS,
      STATUS: window.STATUS,
      STATUS_ORDER: window.STATUS_ORDER,
      PRIORITY: window.PRIORITY,
      PROJECTS: saved ? saved.projects : window.PROJECTS,
      TASKS: saved ? saved.tasks : window.TASKS,
      ACTIVITY: saved ? saved.activity : window.ACTIVITY
    });
  }

  const state = createInitialState();
  const ui = {
    view: 'dashboard',
    projectId: null,
    projectView: 'board',
    projectFilter: 'all',
    projectSearch: '',
    myFilter: 'all',
    drawerTaskId: null
  };

  function persist() {
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 1,
        projects: state.projects,
        tasks: state.tasks,
        activity: state.activity
      }));
    } catch (err) { /* storage may be unavailable or full */ }
  }

  /* ---------------- 导航与渲染 ---------------- */
  function switchView(view) {
    ui.view = view;
    $$('.view').forEach(v => { v.hidden = true; });
    const el = $('#view-' + view);
    if (el) el.hidden = false;
    const navKey = view === 'project' ? 'projects' : view;
    $$('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.nav === navKey));
    render();
    window.scrollTo(0, 0);
  }

  function updateNavCount() {
    const el = $('#myTaskCount');
    if (el) el.textContent = Views.navCount(state);
  }

  function render() {
    updateNavCount();
    if (ui.view === 'dashboard') $('#view-dashboard').innerHTML = Views.dashboardHTML(state);
    else if (ui.view === 'projects') $('#view-projects').innerHTML = Views.projectsPageHTML(state, { filter: ui.projectFilter, search: ui.projectSearch });
    else if (ui.view === 'project') renderProjectDetail();
    else if (ui.view === 'my-tasks') $('#view-my-tasks').innerHTML = Views.myTasksHTML(state, ui.myFilter);
    else if (ui.view === 'team') $('#view-team').innerHTML = Views.teamHTML(state);
  }

  function renderProjectDetail() {
    $('#view-project').innerHTML = Views.projectDetailHTML(state, ui.projectId, ui.projectView);
    if (ui.projectView === 'board') bindBoard();
  }

  function openProject(id) {
    ui.projectId = id;
    ui.projectView = 'board';
    switchView('project');
  }

  /* ---------------- 看板拖拽 ---------------- */
  function bindBoard() {
    $$('#pdBody .task-card').forEach(card => {
      card.addEventListener('dragstart', e => {
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', card.dataset.task);
      });
      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
        $$('#pdBody .col').forEach(c => c.classList.remove('drag-over'));
      });
    });
    $$('#pdBody .col').forEach(col => {
      col.addEventListener('dragover', e => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        col.classList.add('drag-over');
      });
      col.addEventListener('dragleave', e => {
        if (!col.contains(e.relatedTarget)) col.classList.remove('drag-over');
      });
      col.addEventListener('drop', e => {
        e.preventDefault();
        col.classList.remove('drag-over');
        const id = e.dataTransfer.getData('text/plain');
        if (id) moveTask(id, col.dataset.status);
      });
    });
  }

  function moveTask(id, newStatus) {
    const result = Core.moveTask(state, id, newStatus);
    if (!result.changed) return;
    persist();
    toast(result.toast);
    render();
    if (ui.drawerTaskId === id) refreshDrawer();
  }

  /* ---------------- 快捷完成 / 恢复 ---------------- */
  function toggleMine(id) {
    const result = Core.toggleMine(state, id);
    if (!result.changed) return;
    persist();
    toast(result.toast);
    render();
    if (ui.drawerTaskId === id) refreshDrawer();
  }

  function completeQuick(id) {
    const result = Core.completeQuick(state, id);
    if (!result.changed) return;
    persist();
    toast(result.toast);
    render();
    if (ui.drawerTaskId === id) refreshDrawer();
  }

  /* ---------------- 任务详情抽屉 ---------------- */
  function openTask(id) {
    const t = Core.findTask(state, id);
    if (!t) return;
    closeSearch();
    closeTaskModal();
    ui.drawerTaskId = id;
    refreshDrawer();
    $('#drawer').classList.add('show');
    $('#drawer').setAttribute('aria-hidden', 'false');
    $('#scrim').classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    ui.drawerTaskId = null;
    $('#drawer').classList.remove('show');
    $('#drawer').setAttribute('aria-hidden', 'true');
    $('#scrim').classList.remove('show');
    document.body.style.overflow = '';
  }

  function refreshDrawer() {
    if (!ui.drawerTaskId) return;
    const t = Core.findTask(state, ui.drawerTaskId);
    if (!t) { closeDrawer(); return; }
    const header = Views.drawerHeader(state, ui.drawerTaskId);
    $('#drawerId').textContent = header.idText;
    $('#drawerTitle').textContent = header.title;
    $('#drawerBody').innerHTML = Views.drawerBodyHTML(state, ui.drawerTaskId);
  }

  function updateField(field, value) {
    const result = Core.updateTaskField(state, ui.drawerTaskId, field, value);
    if (!result.changed) return;
    persist();
    toast(result.toast);
    render();
    refreshDrawer();
  }

  function toggleSubtask(index, checked) {
    const result = Core.toggleSubtask(state, ui.drawerTaskId, index, checked);
    if (!result.changed) return;
    persist();
    render();
    refreshDrawer();
  }

  function addSubtask() {
    const inp = $('#subInput');
    if (!inp) return;
    const result = Core.addSubtask(state, ui.drawerTaskId, inp.value);
    if (!result.added) {
      if (result.focus) inp.focus();
      return;
    }
    persist();
    render();
    refreshDrawer();
    const next = $('#subInput');
    if (next) next.focus();
  }

  function sendComment() {
    const inp = $('#cmtInput');
    if (!inp) return;
    const result = Core.addComment(state, ui.drawerTaskId, inp.value);
    if (!result.added) {
      if (result.focus) inp.focus();
      return;
    }
    persist();
    refreshDrawer();
    render();
    toast(result.toast);
  }

  /* ---------------- 新建任务弹窗 ---------------- */
  function openTaskModal(projectId, status) {
    const draft = Core.defaultTaskDraft(state, projectId, status);
    $('#fProject').innerHTML = Views.projectOptionsHTML(state, draft.projectId);
    $('#fAssignee').innerHTML = Views.assigneeOptionsHTML(state, draft.assigneeId);
    const form = $('#taskForm');
    if (form && form.reset) form.reset();
    $('#fProject').value = draft.projectId;
    $('#fAssignee').value = draft.assigneeId;
    $('#fPriority').value = draft.priority;
    $('#fStatus').value = draft.status;
    $('#fDue').value = draft.due;
    $('#taskModal').classList.add('show');
    setTimeout(() => { const i = $('#fTitle'); if (i) i.focus(); }, 30);
  }

  function closeTaskModal() {
    $('#taskModal').classList.remove('show');
  }

  function handleCreateTask(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const result = Core.createTask(state, {
      title: fd.get('title'),
      desc: fd.get('desc'),
      projectId: fd.get('projectId'),
      assignee: fd.get('assignee'),
      priority: fd.get('priority'),
      status: fd.get('status'),
      due: fd.get('due'),
      tags: fd.get('tags')
    });
    if (!result.ok) {
      const firstField = Object.keys(result.errors)[0];
      const fieldMap = { title: '#fTitle', projectId: '#fProject', assignee: '#fAssignee', due: '#fDue' };
      const el = fieldMap[firstField] ? $(fieldMap[firstField]) : null;
      if (el) el.focus();
      toast(result.errors[firstField] || '请检查必填项');
      return;
    }
    persist();
    closeTaskModal();
    toast(result.toast);
    if (ui.view === 'project' && ui.projectId !== result.task.projectId) {
      ui.projectId = result.task.projectId;
      ui.projectView = 'board';
    }
    render();
  }

  /* ---------------- 全局搜索 ---------------- */
  function openSearch() {
    $('#searchModal').classList.add('show');
    const inp = $('#searchInput');
    inp.value = '';
    renderSearchResults('');
    setTimeout(() => inp.focus(), 30);
  }

  function closeSearch() {
    $('#searchModal').classList.remove('show');
  }

  function renderSearchResults(raw) {
    $('#searchResults').innerHTML = Views.searchResultsHTML(state, raw);
  }

  /* ---------------- Toast ---------------- */
  function toast(msg) {
    const zone = $('#toastZone');
    if (!zone) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    zone.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = 'all .2s';
      setTimeout(() => el.remove(), 220);
    }, 2400);
  }

  /* ---------------- 事件委托 ---------------- */
  document.addEventListener('click', e => {
    if (e.target.closest('#cmtSend')) { sendComment(); return; }
    if (e.target.closest('#subAddBtn')) { addSubtask(); return; }

    if (e.target.closest('#drawerClose') || e.target.id === 'scrim') { closeDrawer(); return; }
    if (e.target.closest('#taskModalClose') || e.target.closest('#taskModalCancel') || e.target.id === 'taskModal') { closeTaskModal(); return; }
    if (e.target.closest('#searchClose') || e.target.id === 'searchModal') { closeSearch(); return; }

    const completeEl = e.target.closest('[data-complete]');
    if (completeEl) { e.stopPropagation(); completeQuick(completeEl.dataset.complete); return; }
    const toggleEl = e.target.closest('[data-toggle]');
    if (toggleEl) { e.stopPropagation(); toggleMine(toggleEl.dataset.toggle); return; }

    const ntEl = e.target.closest('[data-newtask]');
    if (ntEl) { openTaskModal(ntEl.dataset.newtask || '', ntEl.dataset.status || null); return; }

    const pvEl = e.target.closest('[data-pview]');
    if (pvEl) { ui.projectView = pvEl.dataset.pview; renderProjectDetail(); return; }
    const pfEl = e.target.closest('[data-pfilter]');
    if (pfEl) { ui.projectFilter = pfEl.dataset.pfilter; render(); return; }
    const mfEl = e.target.closest('[data-myfilter]');
    if (mfEl) { ui.myFilter = mfEl.dataset.myfilter; render(); return; }

    const taskEl = e.target.closest('[data-task]');
    if (taskEl) { openTask(taskEl.dataset.task); return; }

    const projEl = e.target.closest('[data-project]');
    if (projEl) { openProject(projEl.dataset.project); return; }

    const navEl = e.target.closest('[data-nav]');
    if (navEl) { switchView(navEl.dataset.nav); return; }

    const toastEl = e.target.closest('[data-toast]');
    if (toastEl) { toast(toastEl.dataset.toast); return; }

    if (e.target.closest('#btnNewTask')) { openTaskModal('', null); return; }
    if (e.target.closest('#btnSearch')) { openSearch(); return; }
    if (e.target.closest('#btnBell')) { toast('3 条未读通知 · 演示原型'); return; }
    if (e.target.closest('#meAvatar')) { toast('Alan Chen · CIO · 项目群负责人'); return; }
  });

  document.addEventListener('change', e => {
    const fieldEl = e.target.closest('[data-field]');
    if (fieldEl && fieldEl.closest('#drawer')) {
      updateField(fieldEl.dataset.field, fieldEl.value);
      return;
    }
    const subEl = e.target.closest('[data-sub]');
    if (subEl && subEl.closest('#drawer')) {
      toggleSubtask(Number(subEl.dataset.sub), subEl.checked);
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'searchInput') { renderSearchResults(e.target.value); return; }
    if (e.target.id === 'projSearch') {
      ui.projectSearch = e.target.value;
      const grid = $('#projGrid');
      if (grid) grid.innerHTML = Views.projectCardsHTML(state, ui.projectFilter, ui.projectSearch);
    }
  });

  document.addEventListener('submit', e => {
    if (e.target.id === 'taskForm') handleCreateTask(e);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if ($('#searchModal').classList.contains('show')) { closeSearch(); return; }
      if ($('#taskModal').classList.contains('show')) { closeTaskModal(); return; }
      if ($('#drawer').classList.contains('show')) { closeDrawer(); return; }
    }
    if (e.key === 'Enter' && e.target.id === 'subInput') {
      e.preventDefault();
      addSubtask();
    }
    if (e.key === 'Enter' && e.target.closest) {
      const projEl = e.target.closest('[data-project][role="button"]');
      if (projEl) openProject(projEl.dataset.project);
    }
  });

  /* ---------------- 启动与深链 ---------------- */
  function applyHash() {
    const route = Core.parseHash(window.location.hash, state);
    if (!route) return false;
    if (route.projectId) {
      ui.projectId = route.projectId;
      ui.projectView = route.projectView || 'board';
      switchView('project');
      return true;
    }
    if (route.view) switchView(route.view);
    if (route.taskId) {
      if (!route.view) render();
      openTask(route.taskId);
    }
    return true;
  }

  if (!applyHash()) render();
  window.addEventListener('hashchange', () => { if (!applyHash()) render(); });
})();
