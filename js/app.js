/* 页面渲染与交互
   约定：所有按钮都通过 data-action 触发真实行为；渲染后统一做术语自动链接。 */
window.EHW = window.EHW || {};

(function () {
  var L = EHW.logic, S = EHW.store;

  /* ============ 基础工具 ============ */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function fmtDate(iso) { return iso ? String(iso).slice(0, 10) : ''; }

  function weekKey(d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dayNum = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    var weekNo = Math.ceil((((t - yearStart) / 86400000) + 1) / 7);
    return t.getUTCFullYear() + '-W' + (weekNo < 10 ? '0' : '') + weekNo;
  }

  var STATUS = {
    not_started: '未开始', in_progress: '进行中', done: '已完成', blocked: '遇到问题'
  };
  var VERSION = 'v1.8';
  var DIFF = { beginner: '入门', intermediate: '进阶', advanced: '挑战' };
  var TASK_TYPE = { core: '核心', extend: '拓展', plus: '加练' };

  /* ============ 导航配置 ============ */
  var ICON = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    flag: '<path d="M5 21V4m0 0h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    route: '<path d="M6 4v6a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4v2M6 4a2 2 0 1 0 0 .01M18 20a2 2 0 1 0 0 .01" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    box: '<path d="M12 3 3 8v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    trophy: '<path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 13v4M8 20h8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    lab: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    more: '<path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
    warn: '<path d="M12 4 3 20h18L12 4zM12 10v4M12 17h.01" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    pin: '<path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10zM12 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    compass: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5 5-2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6V16h5.4v-.5c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    pause: '<path d="M9 5v14M15 5v14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    note: '<path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    wrench: '<path d="M14 4a4 4 0 0 1 4 4l-8 8-4-4 8-8zM4 20l5-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    clip: '<path d="M20 12l-8.5 8.5a5 5 0 0 1-7-7L13 5a3.5 3.5 0 0 1 5 5l-8 8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    clipboard: '<path d="M9 4h6v3H9zM7 6H5v15h14V6h-2M9 12h6M9 16h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    arrow: '<path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    question: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    ban: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.7 5.7l12.6 12.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    hourglass: '<path d="M7 3h10M7 21h10M8 3v4a4 4 0 0 0 8 0V3M8 21v-4a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    info: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function ico(name) { return icon(name, 'ico-svg'); }

  function icon(name, cls) {
    return '<svg class="' + (cls || 'nav-ico') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + '</svg>';
  }

  var NAV = [
    { group: '开始', items: [
      { id: 'dashboard', name: '首页 / 总览', icon: 'home', q: '我现在应该做什么？' },
      { id: 'assessment', name: '我的起点', icon: 'flag', q: '网站为什么给我推荐这条路线？' }
    ] },
    { group: '学习与实践', items: [
      { id: 'learning', name: '学习路线', icon: 'route', q: '我应该先学什么？' },
      { id: 'projects', name: '项目选题库', icon: 'box', q: '我能做什么项目？' },
      { id: 'competitions', name: '竞赛中心', icon: 'trophy', q: '怎样把项目转化成竞赛成果？' },
      { id: 'lab', name: '实验室成长', icon: 'lab', q: '怎样进入实验室？' }
    ] },
    { group: '记录与查询', items: [
      { id: 'progress', name: '我的进度', icon: 'chart', q: '我学到哪里了？' },
      { id: 'glossary', name: '新手词典', icon: 'book', q: '这个名词是什么意思？' },
      { id: 'resources', name: '资源库', icon: 'link', q: '去哪里继续学习？' }
    ] }
  ];
  var PAGE_META = {};
  NAV.forEach(function (g) { g.items.forEach(function (i) { PAGE_META[i.id] = i; }); });
  PAGE_META.projectDetail = { id: 'projectDetail', name: '项目详情', icon: 'box', q: '这个项目具体怎么做？' };
  PAGE_META.lesson = { id: 'lesson', name: 'STM32 跟做课', icon: 'route', q: '照着做，做到什么样算成？' };
  PAGE_META.ai = { id: 'ai', name: '计算机与 AI 实践', icon: 'box', q: '从一份实验数据开始' };
  PAGE_META.aiTask = { id: 'aiTask', name: '任务详情', icon: 'box', q: '这项任务怎么算完成？' };
  PAGE_META.onboarding = { id: 'onboarding', name: '导学', icon: 'compass', q: '这一节解决什么问题？' };
  PAGE_META.sim = { id: 'sim', name: '虚拟开发板', icon: 'bolt', q: '没有板子，先在网页上做一遍' };

  var SIDE_TERMS = {
    dashboard: ['mcu', 'gpio', 'adc', 'sensor'],
    assessment: ['c-lang', 'mcu', 'board'],
    learning: ['mcu', 'gpio', 'uart', 'adc', 'sensor', 'filter', 'fft'],
    projects: ['baseline', 'dataset', 'edge-ai', 'ref-channel'],
    competitions: ['baseline', 'confusion', 'macro-f1', 'overfit'],
    lab: ['board', 'sensor', 'bom'],
    progress: ['dataset', 'baseline'],
    lesson: [],
    onboarding: [],
    sim: [],
    glossary: [],
    resources: []
  };

  /* ============ 派生数据 ============ */
  var state, route, progress, sched, taskIndex = {};

  function ensureUi() {
    var ui = state.ui;
    ui.openWeeks = ui.openWeeks || {};
    ui.openTasks = ui.openTasks || {};
    ui.wizStep = ui.wizStep || 0;
    ui.quickStep = ui.quickStep || 0;
    ui.quickDraft = ui.quickDraft || {};
    ui.toolchain = ui.toolchain || 'spl';
    ui.lessonId = ui.lessonId || 'W04';
    ui.aiTaskId = ui.aiTaskId || 'AI-EX-01';
    ui.aiShowAll = !!ui.aiShowAll;
    ui.assessMode = ui.assessMode || (state.assessed ? 'result' : 'start');
    if (ui.assessMode === 'quick') ui.assessMode = 'start'; /* 旧备份里的快速评估已升级为三问 */
    ui.compTab = ui.compTab || 'dachuang';
    ui.glossaryQuery = ui.glossaryQuery || '';
    ui.glossaryCat = ui.glossaryCat || 'all';
    ui.glossaryFavOnly = !!ui.glossaryFavOnly;
    ui.progressFilter = ui.progressFilter || 'all';
    ui.filters = ui.filters || {};
    ui.editing = ui.editing || null;
    ui.detailId = ui.detailId || 'A';
    ui.resQuery = ui.resQuery || '';
    ui.resLang = ui.resLang || '';
    ui.onboardId = ui.onboardId || 'OB-HW';
    ui.simId = ui.simId || 'SIM-1';
    ui.startStep = ui.startStep || 0;
    ui.from = ui.from || null;
    /* 起点三问与导学（v1.8）：旧备份没有这些字段时按默认值补齐，保留已有数据 */
    state.direction = state.direction || null;
    state.start = Object.assign({ want: null, code: null, hours: null, device: null, done: false }, state.start || {});
    state.onboarding = Object.assign({ done: {}, answers: {}, added: {} }, state.onboarding || {});
    ['done', 'answers', 'added'].forEach(function (k) {
      if (!state.onboarding[k] || typeof state.onboarding[k] !== 'object') state.onboarding[k] = {};
    });
    state.milestone = state.milestone || { projectId: '', stage: 'Q1' };
    state.milestone.gates = state.milestone.gates || {};
    /* 旧备份可能没有 ai 字段：按默认值补齐，保留已有数据 */
    var aiDef = { enabled: false, routes: [], mainRoute: null, ability: {}, abilitySkipped: false, abilityDone: false, abilityLevel: null, conds: {}, level: {}, regularHours: null, weekOverride: {}, deadlines: [], evidence: {} };
    state.ai = Object.assign({}, aiDef, state.ai || {});
    ['routes', 'deadlines'].forEach(function (k) { if (!Array.isArray(state.ai[k])) state.ai[k] = []; });
    ['ability', 'conds', 'level', 'weekOverride', 'evidence'].forEach(function (k) { if (!state.ai[k] || typeof state.ai[k] !== 'object') state.ai[k] = {}; });
  }

  function compute() {
    ensureUi();
    route = L.generateRoute(state.profile, {
      branchOverride: state.branchOverride,
      labConditions: labConditionList()
    });
    progress = L.calcProgress(route, state.taskStates, state.weekAccept);
    taskIndex = {};
    route.weeks.forEach(function (w) {
      w.tasks.forEach(function (t) { taskIndex[t.id] = { task: t, weekId: w.id, weekTitle: w.week.title }; });
    });
    EHW.route = route;
    EHW.progress = progress;
    sched = buildSchedule();
    EHW.sched = sched;
  }

  /* ============ 动态排程：合并硬件路线与 AI 专题，共用一个时间预算 ============ */
  var LEVEL_RANK = { zero: 0, script: 1, app: 2 };

  function aiConds() {
    var c = state.ai.conds || {};
    var r = L.resources(state.profile);
    return {
      computer: true,
      python: !!c.python,
      model: !!c.model,
      board: r.has('mcu') && !r.unconfirmed,
      data: !!c.data,
      team: !!c.team || state.profile.teamStatus === 'has_team' || state.profile.teamStatus === 'lab_team'
    };
  }

  function aiTaskList() {
    var list = [];
    route.weeks.forEach(function (w) {
      if (w.state === 'skipped') return;
      w.tasks.forEach(function (t) {
        list.push({
          id: t.id, minutes: t.minutes, deps: [], cond: null,
          type: t.type === 'core' ? 'core' : 'optional', contiguous: true, route: 'hw', title: t.title
        });
      });
    });
    var sel = state.ai.routes || [];
    var added = {};
    function pushAi(t, rid) {
      if (added[t.id]) return;
      added[t.id] = true;
      list.push({
        id: t.id, minutes: t.minutes, deps: t.deps || [], cond: t.cond || null,
        type: t.type || 'core', contiguous: false, steps: t.steps || [], route: rid,
        fallbackId: t.fallbackId || null, title: t.title
      });
    }
    sel.forEach(function (rid) {
      var r = EHW.ai.routes.filter(function (x) { return x.id === rid; })[0];
      if (!r) return;
      var lvlKey = state.ai.level[rid] || 'zero';
      var lvl = LEVEL_RANK[lvlKey];
      var startId = r.startByLevel[lvlKey] || r.startByLevel.zero;
      r.tasks.forEach(function (t) {
        /* 入门型路线只有入门任务，始终保留；其他路线按起点过滤，但起点任务一定入选 */
        if (r.entryOnly || LEVEL_RANK[t.level] >= lvl || t.id === startId) pushAi(t, rid);
      });
    });
    EHW.ai.exercises.forEach(function (e) {
      if (e.shared.some(function (s) { return sel.indexOf(s) > -1; })) pushAi(e, e.route);
    });
    /* 被待条件任务引用的替代练习，即使超出当前起点也要能排 */
    var need = {};
    list.forEach(function (t) { if (t.fallbackId) need[t.fallbackId] = true; });
    Object.keys(need).forEach(function (fid) {
      if (added[fid]) return;
      var t = EHW.aiTask(fid);
      if (t) pushAi(t, t.routeId);
    });
    /* 学生主动「加入本周」的导学：生成一条可追踪任务，只出现一次（§6 S1） */
    L.onboardingTaskList(state.onboarding.added).forEach(function (t) {
      if (added[t.id]) return;
      added[t.id] = true;
      list.push(t);
    });
    /* 选中任务的依赖若不在列表里（例如高起点跳过了准备任务），补进来保证顺序正确 */
    var byId = {};
    list.forEach(function (t) { byId[t.id] = t; });
    var queue = list.slice();
    while (queue.length) {
      var cur = queue.shift();
      (cur.deps || []).forEach(function (d) {
        if (byId[d]) return;
        var dt = EHW.aiTask(d);
        if (!dt) return;
        var item = {
          id: dt.id, minutes: dt.minutes, deps: dt.deps || [], cond: dt.cond || null,
          type: dt.type || 'core', contiguous: false, steps: dt.steps || [], route: dt.routeId,
          fallbackId: dt.fallbackId || null, title: dt.title
        };
        byId[d] = item;
        list.push(item);
        queue.push(item);
      });
    }
    return list;
  }

  function buildSchedule() {
    var loggedH = state.timeLog
      .filter(function (t) { return t.week === weekKey(new Date()); })
      .reduce(function (s, t) { return s + Number(t.hours || 0); }, 0);
    var done = {};
    Object.keys(state.taskStates).forEach(function (id) {
      if (state.taskStates[id].status === 'done') done[id] = true;
    });
    var budget = L.budget(state);
    return L.schedule({
      regularHours: budget.regular,
      weekOverride: budget.override,
      loggedThisWeek: loggedH * 60,
      startWeekKey: weekKey(new Date()),
      tasks: aiTaskList(),
      done: done,
      conds: aiConds(),
      deadlines: state.ai.deadlines || [],
      mainRoute: state.ai.mainRoute || null
    });
  }

  function taskTitle(id) {
    if (taskIndex[id]) return taskIndex[id].task.title;
    var t = EHW.aiTask(id);
    return t ? t.title : id;
  }

  function labConditionList() {
    return EHW.lab.conditionFields.map(function (f) {
      var c = state.labConditions[f.id] || {};
      return { id: f.id, name: f.name, status: c.status || 'unknown', value: c.value || '' };
    });
  }

  function taskState(id) {
    return state.taskStates[id] || { status: 'not_started', checks: [], note: '' };
  }

  function weekOf(id) {
    return route.weeks.find(function (w) { return w.id === id; });
  }

  /* ============ 渲染：外壳 ============ */
  function render() {
    state = S.get();
    compute();
    renderNav();
    renderTopbar();
    renderMobileNav();
    var page = state.ui.page;
    var meta = PAGE_META[page] || PAGE_META.dashboard;
    $('#pageTitle').textContent = meta.name;
    $('#pageSub').textContent = meta.q;

    var main = $('#main');
    main.innerHTML = PAGES[page] ? PAGES[page]() : PAGES.dashboard();
    linkTerms(main);
    renderSide(page);
    document.title = meta.name + '｜嵌入式与智能硬件成长计划';
    if (window.location.hash !== '#' + page) {
      history.replaceState(null, '', '#' + page);
    }
  }

  function renderNav() {
    var html = '';
    NAV.forEach(function (g) {
      html += '<div class="nav-group-label">' + esc(g.group) + '</div>';
      g.items.forEach(function (it) {
        var cur = state.ui.page === it.id || (it.id === 'projects' && state.ui.page === 'projectDetail');
        var badge = '';
        if (it.id === 'progress' && progress.blocked > 0) badge = '<span class="nav-badge">' + progress.blocked + '</span>';
        if (it.id === 'learning' && progress.total) badge = '<span class="nav-badge">' + progress.percent + '%</span>';
        html += '<button class="nav-item" data-action="nav" data-page="' + it.id + '"' + (cur ? ' aria-current="page"' : '') + '>' +
          icon(it.icon) + '<span>' + esc(it.name) + '</span>' + badge + '</button>';
      });
    });
    $('#nav').innerHTML = html;

    var branch = EHW.branches[route.branch.id];
    $('#sidebarFoot').innerHTML =
      '<div>当前阶段：<strong>' + esc(progress.phase.name) + '</strong></div>' +
      '<div class="mt-8">平台分支：<strong>' + esc(branch.short) + '</strong></div>' +
      '<div class="mt-8">数据保存在本机浏览器，<button class="term" data-action="open-settings" style="color:#fff;border-color:rgba(255,255,255,.5)">及时导出备份</button>。</div>' +
      '<div class="mt-8">版本：' + VERSION + '</div>';
  }

  function renderTopbar() {
    $('#stageChip').innerHTML = '<span class="dot"></span>当前阶段：' + esc(progress.phase.name);
    var hours = Number(state.profile.weeklyHours) || 8;
    $('#hoursSwitch').innerHTML = [6, 8, 10].map(function (h) {
      return '<button data-action="set-hours" data-hours="' + h + '" aria-pressed="' + (h === hours) + '">' + h + ' 小时</button>';
    }).join('');
  }

  function renderMobileNav() {
    var items = [
      { id: 'dashboard', name: '首页', icon: 'home' },
      { id: 'learning', name: '学习', icon: 'route' },
      { id: 'projects', name: '项目', icon: 'box' },
      { id: 'progress', name: '进度', icon: 'chart' }
    ];
    var html = items.map(function (it) {
      var cur = state.ui.page === it.id;
      return '<button data-action="nav" data-page="' + it.id + '"' + (cur ? ' aria-current="page"' : '') + '>' +
        icon(it.icon, '') + '<span>' + it.name + '</span></button>';
    }).join('');
    html += '<button data-action="toggle-drawer">' + icon('more', '') + '<span>更多</span></button>';
    $('#mobileNav').innerHTML = html;
  }

  function renderSide(page) {
    var tips = EHW.pageTips[page] || EHW.pageTips.dashboard;
    var html = '';
    html += '<div class="side-card"><h3>本页提示</h3><ul>' +
      tips.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
    html += '<div class="side-card side-next"><h3>下一步建议</h3><p>' + esc(tips.next) + '</p></div>';

    var termIds = page === 'projectDetail'
      ? (EHW.projectById(state.ui.detailId) || {}).terms || []
      : (SIDE_TERMS[page] || []);
    if (page === 'lesson') {
      var lweek = EHW.weekById(state.ui.lessonId);
      termIds = ((lweek && lweek.termToday) || []).map(function (t) { return t.id; }).filter(Boolean);
    }
    if (termIds.length) {
      html += '<div class="side-card"><h3>本页术语</h3><div>' + termIds.map(function (id) {
        var t = EHW.termById(id);
        return t ? '<button class="term" data-action="term" data-term="' + t.id + '">' + esc(t.term) + '</button> ' : '';
      }).join('') + '</div><p class="tiny muted mt-8">点击术语查看解释，不用离开当前页面。</p></div>';
    }
    if (page === 'dashboard' || page === 'assessment') {
      var pend = route.pending;
      html += '<div class="side-card"><h3>待确认事项（' + pend.length + '）</h3>' +
        (pend.length ? '<ul>' + pend.slice(0, 5).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>'
          : '<p class="small muted">暂无待确认事项。</p>') + '</div>';
    }
    $('#side').innerHTML = html;
  }

  /* ============ 术语自动链接 ============ */
  /* 只在正文段落里做术语链接；标签、标题、指标、按钮等短文本不链接，避免页面显得杂乱 */
  var SKIP_SELECTOR = 'button,a,label,summary,code,textarea,input,select,option,.term,.badge,.chip,' +
    '.nav-item,.wiz-step,.no-term,.status-seg,.seg,.pc-metric,.pc-title,.pc-short,.hero-meta,.stat,' +
    '.week-head,.gc-term,.side-card,.task-title,.focus-title,.card-head,.opt-list,.filter-group,' +
    '.route-map,.brand,.topbar,.mobile-nav,.ladder-lv,.module-level,.timer-display,.tl-card h4,pre,.codebox,' +
    '.sim-mon'; /* 终端读出区是程序输出，不该出现可点的术语链接 */
  var TERM_VARIANTS = [];
  EHW.glossary.forEach(function (t) {
    [t.term].concat(t.alias || []).forEach(function (v) { TERM_VARIANTS.push({ v: v, id: t.id }); });
  });
  TERM_VARIANTS.sort(function (a, b) { return b.v.length - a.v.length; });

  function linkTerms(root, maxPerTerm) {
    maxPerTerm = maxPerTerm || 2;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentNode;
        if (!p || !node.nodeValue || node.nodeValue.trim().length < 12) return NodeFilter.FILTER_REJECT;
        if (p.nodeType !== 1) return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    var counts = {};
    nodes.forEach(function (node) {
      var text = node.nodeValue, pos = 0, out = [];
      while (pos < text.length) {
        var best = null;
        for (var i = 0; i < TERM_VARIANTS.length; i++) {
          var t = TERM_VARIANTS[i];
          if ((counts[t.id] || 0) >= maxPerTerm) continue;
          // 纯 ASCII 的短术语（如 F1、SPI）只在两侧不是字母数字时才匹配，避免切碎型号
          if (/^[A-Za-z0-9²]+$/.test(t.v)) {
            var probe = text.indexOf(t.v, pos);
            while (probe > -1) {
              var before = probe > 0 ? text[probe - 1] : '';
              var after = text[probe + t.v.length] || '';
              if (!/[A-Za-z0-9]/.test(before) && !/[A-Za-z0-9]/.test(after)) break;
              probe = text.indexOf(t.v, probe + 1);
            }
            if (probe === -1) continue;
            if (!best || probe < best.idx || (probe === best.idx && t.v.length > best.v.length)) {
              best = { idx: probe, v: t.v, id: t.id };
            }
            continue;
          }
          var idx = text.indexOf(t.v, pos);
          if (idx === -1) continue;
          if (!best || idx < best.idx || (idx === best.idx && t.v.length > best.v.length)) {
            best = { idx: idx, v: t.v, id: t.id };
          }
        }
        if (!best) break;
        if (best.idx > pos) out.push(document.createTextNode(text.slice(pos, best.idx)));
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'term';
        btn.dataset.action = 'term';
        btn.dataset.term = best.id;
        btn.textContent = best.v;
        out.push(btn);
        counts[best.id] = (counts[best.id] || 0) + 1;
        pos = best.idx + best.v.length;
      }
      if (out.length) {
        if (pos < text.length) out.push(document.createTextNode(text.slice(pos)));
        var frag = document.createDocumentFragment();
        out.forEach(function (n) { frag.appendChild(n); });
        node.parentNode.replaceChild(frag, node);
      }
    });
  }

  /* ============ 组件片段 ============ */
  function progressBar(done, total, tone) {
    var pct = total ? Math.round(done / total * 100) : 0;
    return '<div class="progress-row"><div class="progress ' + (tone || '') + '"><span style="width:' + pct + '%"></span></div>' +
      '<span class="pct">' + pct + '%</span></div>';
  }

  function statusBadge(status) {
    var map = { not_started: '', in_progress: 'badge-warn', done: 'badge-ok', blocked: 'badge-risk' };
    return '<span class="badge ' + (map[status] || '') + '">' + STATUS[status] + '</span>';
  }

  function renderTask(task, opts) {
    opts = opts || {};
    var st = taskState(task.id);
    var cls = st.status === 'done' ? 'is-done' : st.status === 'blocked' ? 'is-blocked' : st.status === 'in_progress' ? 'is-progress' : '';
    var open = opts.forceOpen || !!state.ui.openTasks[task.id] || st.status === 'blocked';
    var checks = st.checks || [];
    var acc = (task.acceptance || []).map(function (a, i) {
      var on = !!checks[i];
      return '<label class="accept-item' + (on ? ' done' : '') + '">' +
        '<input type="checkbox" data-action="toggle-accept" data-id="' + esc(task.id) + '" data-index="' + i + '"' + (on ? ' checked' : '') + '>' +
        '<span>' + esc(a) + '</span></label>';
    }).join('');

    var blockedBox = st.status === 'blocked'
      ? '<div class="mt-12"><label class="field"><span class="field-label">遇到了什么问题？（写清楚方便后续调整路线）</span>' +
        '<textarea data-blocked-input="' + esc(task.id) + '" placeholder="例如：下载程序时提示找不到芯片，换了线也一样。">' + esc(st.note || '') + '</textarea></label>' +
        '<div class="btn-row mt-8"><button class="btn btn-secondary btn-sm" data-action="save-blocked" data-id="' + esc(task.id) + '">保存原因</button></div></div>'
      : '';

    var seg = ['not_started', 'in_progress', 'done', 'blocked'].map(function (s) {
      return '<button data-action="set-status" data-id="' + esc(task.id) + '" data-status="' + s + '" aria-pressed="' + (st.status === s) + '">' + STATUS[s] + '</button>';
    }).join('');

    return '<div class="task ' + cls + '" data-task="' + esc(task.id) + '">' +
      '<div class="task-head">' +
        '<button class="task-check" data-action="toggle-task" data-id="' + esc(task.id) + '" aria-label="标记完成">' +
          '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</button>' +
        '<div class="task-main">' +
          '<div class="task-title">' + esc(task.title) + '</div>' +
          '<div class="task-meta">' +
            '<span class="badge ' + (task.type === 'core' ? 'badge-brand' : '') + '">' + (TASK_TYPE[task.type] || '任务') + '</span>' +
            '<span>约 ' + task.minutes + ' 分钟</span><span>难度：' + (DIFF[task.difficulty] || '入门') + '</span>' +
            (opts.showWeek ? '<span>' + esc(opts.showWeek) + '</span>' : '') +
            (st.note && st.status !== 'blocked' ? '<span class="badge badge-risk">已记录问题</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="task-actions">' +
          '<div class="status-seg" role="group" aria-label="任务状态">' + seg + '</div>' +
          '<button class="btn btn-ghost btn-sm" data-action="toggle-task-body" data-id="' + esc(task.id) + '">' + (open ? '收起' : '验收标准') + '</button>' +
        '</div>' +
      '</div>' +
      (open ? '<div class="task-body"><div class="tiny muted">完成标准（勾选表示已自测通过）：</div><div class="accept-list">' + acc + '</div>' + blockedBox + '</div>' : '') +
      '</div>';
  }

  function projectCard(p, evalResult, opts) {
    opts = opts || {};
    var st = evalResult || L.evaluateProject(p, state.profile);
    var statusCls = { '推荐': 'badge-ok', '可考虑': 'badge-brand', '需要补充资源': 'badge-warn', '暂不首选': 'badge-risk' }[st.status];
    var inCompare = state.compare.indexOf(p.id) > -1;
    var fav = state.favorites.projects.indexOf(p.id) > -1;
    return '<article class="project-card">' +
      '<div class="row"><span class="badge ' + statusCls + '">' + esc(st.status) + '</span>' +
        '<span class="badge">项目 ' + esc(p.id) + '</span>' +
        (p.independent ? '<span class="badge badge-ok">可独立起步</span>' : '<span class="badge badge-warn">建议组队</span>') +
        (fav ? '<span class="badge badge-brand">已收藏</span>' : '') + '</div>' +
      '<div class="pc-title">' + esc(p.name) + '</div>' +
      '<div class="pc-short">' + esc(p.short) + '</div>' +
      '<div class="pc-metrics">' +
        '<div class="pc-metric"><div class="pm-label">入门难度</div><div class="pm-value">' + esc(p.difficulty) + '</div></div>' +
        '<div class="pc-metric"><div class="pm-label">MCU 深度</div><div class="pm-value">' + esc(p.mcuDepthLabel) + '</div></div>' +
        '<div class="pc-metric"><div class="pm-label">AI 融合空间</div><div class="pm-value">' + esc(p.aiSpace) + '</div></div>' +
        '<div class="pc-metric"><div class="pm-label">电路训练强度</div><div class="pm-value">' + esc(p.circuitIntensity) + '</div></div>' +
        '<div class="pc-metric"><div class="pm-label">硬件投入</div><div class="pm-value">' + esc(p.hardwareCost) + '</div></div>' +
        '<div class="pc-metric"><div class="pm-label">建议每周</div><div class="pm-value">' + p.minHours + ' 小时以上</div></div>' +
      '</div>' +
      '<div class="small"><span class="muted">为什么是「' + esc(p.difficulty) + '」难度：</span>' + esc(p.difficultyWhy) + '</div>' +
      '<div class="small"><span class="muted">实验室资源要求：</span>' + esc(p.labRequirement) + '</div>' +
      (opts.showReasons !== false && st.reasons.length
        ? '<div class="pc-reason"><strong>推荐理由：</strong>' + st.reasons.slice(0, 3).map(esc).join(' ') + '</div>' : '') +
      (opts.showReasons !== false && st.uncertainties.length
        ? '<div class="small muted"><strong>不确定项：</strong>' + st.uncertainties.slice(0, 2).map(esc).join(' ') + '</div>' : '') +
      '<div class="pc-foot">' +
        '<button class="btn btn-primary btn-sm" data-action="open-project" data-id="' + p.id + '">查看完整方案</button>' +
        '<button class="btn btn-secondary btn-sm" data-action="toggle-compare" data-id="' + p.id + '">' + (inCompare ? '移出比较' : '加入比较') + '</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="fav-project" data-id="' + p.id + '">' + (fav ? '取消收藏' : '收藏') + '</button>' +
      '</div>' +
      '</article>';
  }

  function renderWeeksList(filterFn) {
    var html = '';
    route.weeks.filter(filterFn || function () { return true; }).forEach(function (w) {
      var wp = progress.weeks.find(function (x) { return x.id === w.id; });
      var isCurrent = progress.currentWeekId === w.id;
      var open = state.ui.openWeeks[w.id] || isCurrent;
      var stateBadge = w.state === 'skipped' ? '<span class="badge">已跳过</span>'
        : w.state === 'compressed' ? '<span class="badge badge-warn">压缩</span>' : '';
      html += '<section class="week-card' + (w.state === 'skipped' ? ' is-skipped' : '') + (isCurrent ? ' is-current' : '') +
        (wp.total && wp.done === wp.total ? ' is-done' : '') + '" id="week-' + w.id + '">' +
        '<div class="week-head" data-action="toggle-week" data-week="' + w.id + '" role="button" tabindex="0" aria-expanded="' + open + '">' +
          '<span class="week-no">' + esc(w.id) + '</span>' +
          '<div><div class="week-title">' + esc(w.week.title) + '</div><div class="week-theme">' + esc(w.week.theme) + '</div></div>' +
          '<div class="week-right">' + stateBadge +
            (isCurrent ? '<span class="badge badge-brand">当前周</span>' : '') +
            (wp.accepted ? '<span class="badge badge-ok">已验收</span>' : '') +
            (w.state === 'skipped' ? '' : '<span class="small muted">' + wp.done + ' / ' + wp.total + ' 项 · 约 ' + w.minutes + ' 分钟</span>') +
            '<span class="muted small">' + (open ? '收起' : '展开') + '</span>' +
          '</div>' +
        '</div>' +
        (open ? renderWeekBody(w, wp) : '') +
        '</section>';
    });
    return html;
  }

  function renderWeekBody(w, wp) {
    var wk = w.week;
    var teach = '';
    teach += '<div class="teach-grid">' +
      block('本节目标', esc(wk.goal)) +
      block('先说人话', esc(wk.plain)) +
      block('生活类比', esc(wk.analogy)) +
      block('为什么要学', esc(wk.why)) +
      block('现在要掌握多少', esc(wk.level)) +
      '</div>';
    teach += '<div class="teach-grid">' +
      block('核心概念', wk.concepts.map(function (c) { return '<span class="tag">' + esc(c) + '</span>'; }).join('')) +
      block('图解', '<div class="diagram">' + wk.diagram.map(function (n, i) {
        return (i ? '<span class="d-arrow">→</span>' : '') + '<span class="d-node">' + esc(n) + '</span>';
      }).join('') + '</div>') +
      '</div>';
    teach += '<div class="teach-grid">' +
      block('动手任务', '<ol>' + wk.practice.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>') +
      block('常见错误', '<ul>' + wk.mistakes.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>') +
      '</div>';
    teach += '<div class="teach-grid">' +
      block('完成标准', esc(wk.acceptance)) +
      block('下一步', esc(wk.next)) +
      '</div>';
    if (wk.termToday) {
      teach += block('第一次遇到的新词 · 今天的完成线', wk.termToday.map(function (t) {
        var head = t.id
          ? '<button class="term" data-action="term" data-term="' + t.id + '">' + esc(t.term) + '</button>'
          : '<strong>' + esc(t.term) + '</strong>';
        return '<div class="small mb-8">「' + head + '」' + esc(t.explain) +
          '——今天做到 <strong>' + esc(t.done) + '</strong> 就算完成。</div>';
      }).join(''));
    }

    var tasks = (w.state === 'skipped'
      ? '<div class="note mt-12"><span class="note-ico">' + ico('info') + '</span><div>本周已按你的基础跳过。' + esc(w.note) +
        ' 下面的任务仍然保留，想补做时可以直接勾选。</div></div>'
      : '') +
      w.tasks.map(function (t) { return renderTask(t, { showWeek: w.id + ' · ' + wk.title }); }).join('');

    var accept = wp.accepted
      ? '<div class="note note-ok mt-12"><span class="note-ico">' + ico('check') + '</span><div><strong>阶段验收已提交</strong>（' +
        fmtDate(state.weekAccept[w.id].at) + '）：' + esc(state.weekAccept[w.id].note || '未填写说明') + '</div></div>'
      : '<div class="note mt-12"><span class="note-ico">' + ico('clipboard') + '</span><div class="row" style="width:100%">' +
        '<span>本周验收任务：' + esc(wk.acceptance) + '</span>' +
        '<button class="btn btn-secondary btn-sm" style="margin-left:auto" data-action="submit-week-accept" data-week="' + w.id + '">提交阶段验收</button>' +
        '</div></div>';

    return '<div class="week-body">' +
      (w.note ? '<div class="note note-info mt-12"><span class="note-ico">' + ico('compass') + '</span><div>' + esc(w.note) + '</div></div>' : '') +
      '<div class="teach">' + teach + '</div>' +
      '<h4 class="mt-16 mb-8" style="font-size:14.5px">本周任务</h4>' + tasks + accept +
      '</div>';
  }

  function block(label, html) {
    return '<div class="teach-block"><div class="tb-label">' + esc(label) + '</div>' + html + '</div>';
  }

  /* ============ 页面：首页（v1.8 · §2：按使用状态决定首屏，只有一个主要行动） ============ */
  var PAGES = {};
  function obDone(id) { return !!(state.onboarding.done || {})[id]; }
  function obAdded(id) { return !!(state.onboarding.added || {})[id]; }
  function obPending() { return (EHW.onboarding || []).filter(function (o) { return !obDone(o.id); }); }
  function obForDirection(dir) {
    var list = EHW.onboarding || [];
    return list.filter(function (o) { return o.direction === dir; })[0] || list[0] || null;
  }

  /* 一个任务入口按钮：按 ID 类型决定打开哪个页面（§6 S4 直达） */
  function nextActionBtn(id, label, cls) {
    var c = cls || 'btn btn-primary';
    if (id.indexOf('OB-') === 0) return '<button class="' + c + '" data-action="open-onboarding" data-id="' + id + '">' + esc(label) + '</button>';
    if (id.indexOf('SIM-') === 0) return '<button class="' + c + '" data-action="open-sim" data-id="' + id + '">' + esc(label) + '</button>';
    if (EHW.aiTask(id)) return '<button class="' + c + '" data-action="ai-open-task" data-id="' + id + '">' + esc(label) + '</button>';
    if (taskIndex[id]) return '<button class="' + c + '" data-action="go-week" data-week="' + taskIndex[id].weekId + '">' + esc(label) + '</button>';
    return '<button class="' + c + '" data-action="nav" data-page="learning">' + esc(label) + '</button>';
  }

  function taskOutcomeText(id) {
    if (id.indexOf('OB-') === 0) { var o = EHW.onboardingById(id); return o ? o.done : ''; }
    if (taskIndex[id]) return (taskIndex[id].task.acceptance || [])[0] || '';
    var t = EHW.aiTask(id);
    return t ? ((t.acceptance || [])[0] || '') : '';
  }

  /* 下一节该做的导学：优先本方向的；本方向做完后不再硬推其他方向 */
  function obNext() {
    var mine = state.direction ? obForDirection(state.direction) : null;
    if (mine && !obDone(mine.id)) return mine;
    return null;
  }

  function homeState() {
    if (!state.start.done) return 'first';
    if (!state.direction) return 'unsure';
    if (obNext()) return 'onboarding';
    var planned = state.assessed || progress.done > 0 || Object.keys(state.onboarding.added || {}).length > 0;
    if (!planned) return 'noPlan';
    if (sched.thisWeek.paused) return 'paused';
    if (sched.nextTask && sched.blocked.some(function (b) { return b.id === sched.nextTask.id; })) return 'blocked';
    return 'plan';
  }

  function directionCards() {
    return '<div class="dir-cards">' + EHW.directions.map(function (d) {
      var done = obDone(d.onboarding);
      return '<article class="dir-card' + (state.direction === d.id ? ' is-current' : '') + '">' +
        '<div class="dir-head"><h3>' + esc(d.name) + '</h3>' +
          (done ? '<span class="badge badge-ok">导学已完成</span>' : '') +
          (state.direction === d.id ? '<span class="badge badge-brand">当前方向</span>' : '') + '</div>' +
        '<p class="dir-sample">' + esc(d.sample) + '</p>' +
        '<p class="dir-plain">' + esc(d.plain) + '</p>' +
        '<div class="dir-meta"><span>' + esc(d.minutes) + '</span><span>' + esc(d.needs) + '</span></div>' +
        '<div class="btn-row mt-12">' +
          '<button class="btn btn-secondary btn-sm" data-action="open-onboarding" data-id="' + d.onboarding + '">' + esc(d.action) + '</button>' +
          (state.direction === d.id ? '' : '<button class="btn btn-ghost btn-sm" data-action="pick-direction" data-id="' + d.id + '">选这个方向</button>') +
        '</div></article>';
    }).join('') + '</div>';
  }

  /* 当前唯一的主要行动：任务名 / 预计分钟 / 做出什么 */
  function currentTaskCard() {
    var hs = homeState();
    if (hs === 'first' || hs === 'unsure') return '';
    var id, title, minutes, outcome, label;
    if (hs === 'onboarding') {
      var o = obNext();
      id = o.id; title = o.name; minutes = o.minutesNum; outcome = o.done; label = '继续第一课';
    } else {
      var n = sched.nextTask;
      if (!n) {
        return '<div class="note note-ok"><span class="note-ico">' + ico('check') + '</span><div>当前没有待排任务。到「项目选题库」挑一个候选，或调整本周时间。</div></div>';
      }
      id = n.id; title = taskTitle(n.id); minutes = n.minutes; outcome = taskOutcomeText(n.id); label = '继续';
    }
    return '<section class="section" id="currentTask"><div class="card card-focus">' +
      '<div class="card-head"><h2>现在做这一件</h2>' +
        '<span class="badge badge-brand">约 ' + minutes + ' 分钟</span>' +
        (hs === 'onboarding' ? '<span class="badge">导学 · ' + esc(EHW.onboardingById(id).minutes) + '</span>' : '') +
        '<span class="spacer"></span>' + nextActionBtn(id, label, 'btn btn-primary') + '</div>' +
      '<p class="ct-title">' + esc(title) + '</p>' +
      (outcome ? '<p class="ct-outcome"><span class="ct-label">做出什么</span>' + esc(outcome) + '</p>' : '') +
      '</div></section>';
  }

  function homeHero() {
    var hs = homeState();
    var c = EHW.homeCopy;
    var primary = '', secondary = '', meta;
    if (hs === 'first') {
      primary = '<button class="btn btn-primary btn-lg" data-action="start-open">' + esc(c.primary) + '</button>';
      secondary = '<button class="btn btn-secondary btn-lg" data-action="scroll-to" data-target="' + c.directionsAnchor + '">' + esc(c.secondary) + '</button>';
      meta = '<span>三节导学各 5—8 分钟，都不需要开发板。</span>';
    } else if (hs === 'unsure') {
      primary = '<button class="btn btn-primary btn-lg" data-action="open-onboarding" data-id="OB-HW">先看一节导学</button>';
      secondary = '<button class="btn btn-secondary btn-lg" data-action="start-open">重新回答三问</button>';
      meta = '<span>你选了「还不清楚」：先各看一节，哪一节想继续就从哪一节开始。</span>';
    } else if (hs === 'onboarding') {
      /* 主要行动在下面的任务卡里，Hero 不再重复同一个按钮 */
      var o = obNext();
      meta = '<span>上次停在：<b>' + esc(o.name) + '</b></span><span>方向：<b>' + esc((EHW.directions.filter(function (d) { return d.id === state.direction; })[0] || {}).name || '') + '</b></span>';
    } else if (hs === 'noPlan') {
      meta = '<span>导学已完成。回答几个问题，网站会给出第一项任务和每周安排。</span>';
    } else if (hs === 'paused') {
      meta = '<span>本周可用时间填了 0 小时，计划已暂停；下周从当前进度继续。</span>';
    } else if (hs === 'blocked') {
      var b = sched.blocked.filter(function (x) { return x.id === sched.nextTask.id; })[0];
      meta = '<span>下一项任务缺条件：<b>' + esc(b ? b.reason : '待确认') + '</b>。可以先做替代练习。</span>';
    } else {
      meta = '<span>本周可用：<b>' + sched.thisWeek.available + ' 小时</b></span>' +
        '<span>已登记：<b>' + r1(sched.thisWeek.logged / 60) + ' 小时</b></span>' +
        '<span>路线完成度：<b>' + progress.percent + '%</b></span>';
    }
    return '<section class="hero"><h2>' + esc(c.title) + '</h2><p>' + esc(c.sub) + '</p>' +
      (primary ? '<div class="btn-row">' + primary + secondary + '</div>' : '') +
      '<div class="hero-meta">' + meta + '</div></section>';
  }

  PAGES.dashboard = function () {
    var hs = homeState();
    var html = homeHero();

    /* 首访或还没选方向：三张方向卡就是首屏主体 */
    if (hs === 'first' || hs === 'unsure') {
      html += '<section class="section mt-16" id="directions"><h2>三个方向，先看哪个？</h2>' +
        '<p class="section-sub">每张卡是一节 5—8 分钟的导学：先看一个能看懂的现象，再自己做一次选择。</p>' +
        directionCards() + '</section>';
      return html;
    }

    html += currentTaskCard();

    /* 已有计划：本周可用时间与下一件事 */
    if (hs === 'plan' || hs === 'blocked' || hs === 'paused') {
      html += '<section class="section" id="weekPlan"><div class="card"><div class="card-head"><h2>本周安排</h2>' +
        '<span class="sub">硬件与软件共用同一份时间预算</span>' +
        '<span class="spacer"></span><button class="btn btn-ghost btn-sm" data-action="nav" data-page="ai">调整时间与路线</button></div>' +
        '<div class="grid grid-4">' +
          stat('本周可用', sched.thisWeek.available + ' 小时', sched.thisWeek.override ? '本周临时调整' : '常规预算') +
          stat('已登记用时', r1(sched.thisWeek.logged / 60) + ' 小时', '在「我的进度」记录') +
          stat('本周可排', sched.thisWeek.capacity + ' 小时', '预留 20% 缓冲') +
          stat('预计里程碑', sched.milestone.label === '待确认' ? '待确认' : (sched.milestone.date || '—'), sched.milestone.reason || '必做任务完成时') +
        '</div>' +
        (sched.thisWeek.paused ? '<div class="note note-warn mt-12"><span class="note-ico">' + ico('pause') + '</span><div>本周填了 0 小时，计划暂停；下周从当前进度继续。</div></div>' : '') +
        (sched.blocked.length ? '<p class="small muted mt-12">待条件任务 ' + sched.blocked.length + ' 项，原因和替代练习见专题页。</p>' : '') +
        '</div></section>';
    }

    /* 本周三项重点（已有路线时） */
    if (state.assessed) {
      var focus = L.weeklyFocus(route, state.taskStates, route.pending);
      var items = focus.filter(function (f) { return f.type !== 'quick' && f.type !== 'warm'; });
      if (items.length) {
        html += '<section class="section"><h2>接下来可以看</h2>' +
          '<p class="section-sub">最多三件，做完再考虑更多。</p>' +
          '<div class="focus-list">' + items.slice(0, 3).map(function (f, i) {
            if (f.type === 'pending') {
              return '<div class="focus-item"><span class="focus-num">' + (i + 1) + '</span><div class="focus-body">' +
                '<div class="focus-title">确认：' + esc(f.text) + '</div>' +
                '<div class="focus-meta">条件确认后，路线会自动替换对应分支。</div></div>' +
                '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="lab">去确认</button></div>';
            }
            var t = f.task;
            return '<div class="focus-item"><span class="focus-num">' + (i + 1) + '</span><div class="focus-body">' +
              '<div class="focus-title">' + esc(t.title) + '</div>' +
              '<div class="focus-meta">' + esc(f.weekId) + ' · 约 ' + t.minutes + ' 分钟 · 难度 ' + (DIFF[t.difficulty] || '入门') +
              ' · 完成标准：' + esc((t.acceptance || [])[0] || '') + '</div></div>' +
              '<button class="btn btn-secondary btn-sm" data-action="go-week" data-week="' + f.weekId + '">查看讲解</button></div>';
          }).join('') + '</div></section>';
      }
    }

    /* 方向卡：已选方向后折叠成「看看别的方向」 */
    html += '<section class="section" id="directions">' +
      (hs === 'onboarding' || hs === 'noPlan'
        ? '<h2>三个方向</h2><p class="section-sub">想换方向？换方向只重排后续任务，已完成的记录保留。</p>' + directionCards()
        : '<details class="acc"><summary>看看别的方向，或更换方向</summary><div class="acc-body">' +
          '<p class="small muted mb-12">换方向只重排后续任务，已完成的记录保留。</p>' + directionCards() + '</div></details>') +
      '</section>';

    if (route.pending.length) {
      html += '<section class="section"><div class="note note-info"><span class="note-ico">' + ico('question') + '</span><div>' +
        '<strong>还有 ' + route.pending.length + ' 项条件待确认：</strong>' + esc(route.pending[0]) +
        ' <button class="btn btn-ghost btn-sm" data-action="nav" data-page="lab">去确认</button></div></div></section>';
    }
    return html;
  };

  function stat(label, value, foot) {
    return '<div class="stat"><div class="stat-label">' + esc(label) + '</div>' +
      '<div class="stat-value">' + value + '</div><div class="stat-foot">' + esc(foot || '') + '</div></div>';
  }

  /* 一行紧凑数据：替代成排的徽标，适合「5 条记录 + 阈值」这类内容 */
  function dataRow(data, unit, threshold) {
    return '<div class="data-row">' + data.map(function (v, i) {
      return '<span class="dr-item"><span class="dr-idx">' + (i + 1) + '</span>' + v + ' ' + esc(unit) + '</span>';
    }).join('') +
      (threshold !== undefined ? '<span class="dr-th">阈值 ' + threshold + ' ' + esc(unit) + '</span>' : '') +
      '</div>';
  }

  /* ============ WARM-01：虚拟开发板模拟器（v1.7） ============
     灯和监视器状态放在模块变量里：勾选完成/切关等重绘不会清掉运行结果；
     用户写的代码存进 state.warm.code，改错后刷新也不丢。 */
  var warmMon = ['— 虚拟开发板已上电 —'];
  var warmLed = false;
  var warmErr = null;
  var warmToken = 0; /* 每次运行 +1；旧运行自动作废，两段程序不会抢同一块板 */

  function warmLedSet(on) {
    warmLed = on;
    var el = $('#simLed');
    if (el) el.classList.toggle('on', on);
  }

  function warmMonHtml() {
    if (warmMon.length > 40) warmMon = warmMon.slice(-40);
    return warmMon.map(function (t, i) {
      return '<div' + (i === 0 && t.charAt(0) === '—' ? ' class="mon-hint"' : '') + '>' + esc(t) + '</div>';
    }).join('');
  }

  function warmMonRender() {
    var box = $('#simMon');
    if (box) {
      box.innerHTML = warmMonHtml();
      box.scrollTop = box.scrollHeight;
    }
  }

  function warmSimHtml(ft, checks, lvlOverride, showSeg) {
    var lvl = lvlOverride != null ? lvlOverride : Math.min(Math.max(state.ui.warmLevel || 0, 0), ft.levels.length - 1);
    var L = ft.levels[lvl];
    var saved = (state.warm && state.warm.code && state.warm.code[lvl]) || '';
    var code = saved || L.code;
    /* 课程页已有三节导航，这里不再重复渲染关卡标签 */
    var seg = showSeg === false ? '' : '<div class="seg warm-seg mt-8">' + ft.levels.map(function (l, i) {
      return '<button aria-pressed="' + (i === lvl) + '" data-action="warm-level" data-level="' + i + '">' + esc(l.name) + (checks[i] ? ' ✓' : '') + '</button>';
    }).join('') + '</div>';
    return seg +
      '<div class="sim mt-12">' +
        '<div class="sim-board">' +
          '<div class="sim-board-chip"><span class="sim-led' + (warmLed ? ' on' : '') + '" id="simLed"></span><span class="sim-led-name">板载 LED</span></div>' +
          '<div class="sim-mon" id="simMon">' + warmMonHtml() + '</div>' +
        '</div>' +
        '<label class="field"><span class="field-label">你的程序（标点必须是英文的）</span>' +
        '<textarea id="simCode" class="sim-code" rows="5" spellcheck="false">' + esc(code) + '</textarea></label>' +
        '<div class="btn-row mt-12">' +
          '<button class="btn btn-primary" data-action="sim-run">运行</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="sim-clear">清空监视器</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="sim-reset-code">恢复示例代码</button>' +
        '</div>' +
        '<div class="sim-err" id="simErr"' + (warmErr ? '' : ' style="display:none"') + '>' + esc(warmErr || '') + '</div>' +
      '</div>' +
      '<div class="warm-guide mt-16">' +
        '<h4>做什么</h4><p>' + esc(L.task) + '</p>' +
        '<h4>屏幕上应该看到</h4><p>' + esc(L.expected) + '</p>' +
        '<h4>这一关在练什么</h4><p>' + esc(L.why) + '</p>' +
        (L.extra ? '<details class="acc mt-12"><summary>' + esc(L.extra.label) + '</summary><div class="acc-body">' +
          '<pre class="codebox">' + esc(L.extra.code) + '</pre>' +
          '<p class="mt-8">' + esc(L.extra.why) + '</p>' +
          '<button class="btn btn-secondary btn-sm mt-8" data-action="sim-fill" data-level="' + lvl + '">把这段填进代码框</button></div></details>' : '') +
      '</div>';
  }

  function warmRun() {
    var ta = $('#simCode');
    if (!ta) return;
    var lvl = Math.min(state.ui.warmLevel || 0, EHW.firstTask.levels.length - 1);
    state.warm.code[lvl] = ta.value;
    S.save();
    var res = EHW.logic.warmParse(ta.value);
    var errBox = $('#simErr');
    if (!res.ok) {
      warmErr = (res.line ? '第 ' + res.line + ' 行：' : '') + res.msg;
      if (errBox) { errBox.textContent = warmErr; errBox.style.display = 'block'; }
      return;
    }
    warmErr = null;
    if (errBox) errBox.style.display = 'none';
    warmToken++;
    var tok = warmToken;
    var steps = 0;
    function execList(list) {
      var k = 0;
      function step() {
        if (tok !== warmToken) return Promise.resolve(); /* 已经点了新的运行，这段作废 */
        if (k >= list.length) return Promise.resolve();
        var node = list[k++];
        steps++;
        if (steps > 800) {
          warmMon.push('（执行步数太多，已自动停止——把 repeat 的次数改小一点）');
          warmMonRender();
          return Promise.resolve();
        }
        if (node.op === 'led') { warmLedSet(node.on); return step(); }
        if (node.op === 'print') { warmMon.push(node.text); warmMonRender(); return step(); }
        if (node.op === 'wait') return new Promise(function (r) { setTimeout(r, node.ms); }).then(step);
        if (node.body) { /* repeat 块：循环本身也是有限步，永远造不出死循环 */
          var times = node.repeat, t = 0;
          function once() {
            if (tok !== warmToken || t >= times) return Promise.resolve();
            t++;
            return execList(node.body).then(once);
          }
          return once().then(step);
        }
        return step();
      }
      return step();
    }
    execList(res.prog);
  }

  /* ============ 页面：我的起点（评估向导 + 结果） ============ */
  /* ============ 页面：我的起点（三问 + 完整评估 + 推荐结果） ============ */
  PAGES.assessment = function () {
    if (state.ui.assessMode === 'wizard') return renderWizard();
    if (state.ui.assessMode === 'start') return renderStart();
    return renderResult();
  };

  function startSteps() {
    var base = EHW.startSteps.slice();
    var want = state.start.want;
    var fu = want && EHW.startFollowups[want];
    if (fu) base.push(fu);
    return base;
  }

  function renderStart() {
    var steps = startSteps();
    var idx = Math.min(Math.max(state.ui.startStep || 0, 0), steps.length - 1);
    var s = steps[idx];
    var cur = state.start[s.key];

    var stepsBar = '<div class="wizard-steps">' + steps.map(function (st, i) {
      return '<button class="wiz-step' + (i === idx ? ' is-active' : i < idx ? ' is-done' : '') + '" data-action="start-goto" data-index="' + i + '">' +
        (i + 1) + '. ' + esc(st.title) + '</button>';
    }).join('') + '</div>';

    var body = '<div class="opt-list">' + s.options.map(function (o) {
      var on = String(cur) === String(o.id);
      return '<label class="check' + (on ? ' is-on' : '') + '">' +
        '<input type="radio" name="start-' + s.id + '" data-action="start-pick" data-step="' + s.id + '" data-key="' + esc(s.key) + '" data-value="' + esc(o.id) + '"' + (on ? ' checked' : '') + '>' +
        '<span class="check-main">' + esc(o.name) + (o.sub ? '<span class="check-sub">' + esc(o.sub) + '</span>' : '') + '</span></label>';
    }).join('') + '</div>';

    if (s.allowCustom) {
      body += '<label class="field mt-12"><span class="field-label">或者直接填小时数（' + s.customMin + '—' + s.customMax + '）</span>' +
        '<input type="number" min="' + s.customMin + '" max="' + s.customMax + '" step="any" data-action="start-hours" value="' +
        (cur && !s.options.some(function (o) { return String(o.id) === String(cur); }) ? esc(cur) : '') + '" placeholder="例如 3"></label>';
    }

    var nav = '<div class="btn-row mt-24">' +
      (idx > 0 ? '<button class="btn btn-secondary" data-action="start-prev">上一步</button>' : '') +
      (idx < steps.length - 1
        ? '<button class="btn btn-primary" data-action="start-next">下一步</button>'
        : '<button class="btn btn-primary" data-action="start-finish">看我的起点</button>') +
      '<button class="btn btn-ghost" data-action="start-skip" data-step="' + s.id + '">跳过这一问</button>' +
      '<button class="btn btn-ghost" data-action="start-assess">改做完整评估（7 步）</button>' +
      '</div>';

    return '<div class="wizard">' + stepsBar +
      '<div class="card"><div class="wiz-q">' + esc(s.title) + '</div>' +
      '<div class="wiz-hint">' + esc(s.hint || '') + '</div>' + body + nav + '</div>' +
      '<p class="small muted mt-12">三问只用来给出第一版起点，随时可以回来改。换方向、换设备、重新评估都只重排后续任务，已完成的记录保留。</p></div>';
  }

  /* 三问提交后：一条推荐 + 简短理由 + 时长 / 设备 / 完成条件 / 下一步 */
  function startRecommendCard() {
    var rec = L.startRecommend({
      want: state.start.want, code: state.start.code, hours: state.start.hours,
      device: state.start.device, model: state.start.model
    });
    function btn(n, cls) {
      if (!n) return '';
      if (n.onboarding) return '<button class="' + cls + '" data-action="open-onboarding" data-id="' + n.onboarding + '">' + esc(n.label) + '</button>';
      if (n.sim) return '<button class="' + cls + '" data-action="open-sim" data-id="' + n.sim + '">' + esc(n.label) + '</button>';
      if (n.task) return '<button class="' + cls + '" data-action="ai-open-task" data-id="' + n.task + '">' + esc(n.label) + '</button>';
      if (n.lesson) return '<button class="' + cls + '" data-action="open-lesson" data-lesson="' + n.lesson + '">' + esc(n.label) + '</button>';
      if (n.week) return '<button class="' + cls + '" data-action="go-week" data-week="' + n.week + '">' + esc(n.label) + '</button>';
      return '';
    }
    var nextBtn = btn(rec.next, 'btn btn-primary');
    var altBtn = btn(rec.alt, 'btn btn-secondary');

    var notes = (state.start.notes || []);
    return '<section class="section"><div class="card card-focus">' +
      '<div class="card-head"><h2>' + esc(rec.title) + '</h2>' +
        '<span class="badge badge-brand">' + esc(rec.minutes) + '</span>' +
        '<span class="badge">' + esc(rec.needs) + '</span></div>' +
      '<p>' + esc(rec.reason) + '</p>' +
      '<p class="ct-outcome"><span class="ct-label">做到什么算完成</span>' + esc(rec.done) + '</p>' +
      '<div class="btn-row mt-16">' + nextBtn + altBtn +
        '<button class="btn btn-ghost" data-action="start-open">重新回答</button>' +
        '<button class="btn btn-ghost" data-action="nav" data-page="dashboard">回首页</button></div>' +
      (notes.length ? '<div class="note note-info mt-12"><span class="note-ico">' + ico('info') + '</span><div><strong>待确认：</strong>' +
        notes.map(function (n) { return esc(n); }).join('；') + '</div></div>' : '') +
      '</div></section>' +
      (rec.showDirections ? '<section class="section" id="directions"><h2>三个方向</h2>' +
        '<p class="section-sub">选一个先看；看完一节再决定也不迟。</p>' + directionCards() + '</section>' : '');
  }

  function renderWizard() {
    var steps = EHW.assessmentSteps;
    var idx = Math.min(state.ui.wizStep, steps.length - 1);
    var step = steps[idx];
    var draft = state.ui.draft || (state.ui.draft = JSON.parse(JSON.stringify(state.profile)));
    var val = draft[step.id];

    var stepsBar = '<div class="wizard-steps">' + steps.map(function (s, i) {
      return '<button class="wiz-step' + (i === idx ? ' is-active' : i < idx ? ' is-done' : '') + '" data-action="wiz-goto" data-index="' + i + '">' +
        (i + 1) + '. ' + esc(s.title) + '</button>';
    }).join('') + '</div>';

    var body = '';
    if (step.type === 'single') {
      body = '<div class="opt-list">' + step.options.map(function (o) {
        var on = String(val) === String(o.id);
        return '<label class="check' + (on ? ' is-on' : '') + '">' +
          '<input type="radio" name="wiz-' + step.id + '" data-action="wiz-pick" data-step="' + step.id + '" data-value="' + esc(o.id) + '"' + (on ? ' checked' : '') + '>' +
          '<span class="check-main">' + esc(o.name) + '</span></label>';
      }).join('') + '</div>';
    } else {
      body = '<div class="opt-list cols-2">' + step.options.map(function (o) {
        var on = L.has(val, o.id);
        return '<label class="check' + (on ? ' is-on' : '') + '">' +
          '<input type="checkbox" data-action="wiz-multi" data-step="' + step.id + '" data-value="' + esc(o.id) + '"' + (on ? ' checked' : '') + '>' +
          '<span class="check-main">' + esc(o.name) + '</span></label>';
      }).join('') + '</div>';
      if (step.type === 'multi+primary') {
        var prim = draft.primaryInterest;
        body += '<div class="mt-16"><div class="field"><span class="field-label">第一优先级（必选）</span>' +
          '<div class="opt-list cols-2">' + step.options.filter(function (o) { return L.has(val, o.id); }).map(function (o) {
            var on = prim === o.id;
            return '<label class="check' + (on ? ' is-on' : '') + '">' +
              '<input type="radio" name="wiz-primary" data-action="wiz-primary" data-value="' + esc(o.id) + '"' + (on ? ' checked' : '') + '>' +
              '<span class="check-main">' + esc(o.name) + '</span></label>';
          }).join('') + '</div></div></div>';
      }
    }

    var nav = '<div class="btn-row mt-24">' +
      (idx > 0 ? '<button class="btn btn-secondary" data-action="wiz-prev">上一步</button>' : '') +
      (idx < steps.length - 1
        ? '<button class="btn btn-primary" data-action="wiz-next">下一步</button>'
        : '<button class="btn btn-primary" data-action="wiz-finish">生成我的路线</button>') +
      '<button class="btn btn-ghost" data-action="cancel-assess">' + (state.assessed ? '取消修改' : '先看默认建议') + '</button>' +
      '<button class="btn btn-ghost" data-action="reset-recommend">恢复默认建议</button>' +
      '</div>';

    return '<div class="wizard">' + stepsBar +
      '<div class="card"><div class="wiz-q">' + esc(step.question) + '</div>' +
      '<div class="wiz-hint">' + esc(step.hint || '') + '</div>' + body + nav + '</div>' +
      '<p class="small muted mt-12">重新评估不会清空已完成的记录；修改每周时间只调整任务量，不打乱学习顺序。</p></div>';
  }

  function renderResult() {
    var p = state.profile;
    var up = L.upcomingWeeks(route, state.taskStates, 4);
    var branch = EHW.branches[route.branch.id];
    var recs = route.recommendations.slice(0, 3);
    var alloc = route.allocation;

    var html = '';
    if (state.start.done) html += startRecommendCard();

    html += '<section class="section"><div class="card-head"><h2>我的当前路线</h2>' +
      '<span class="sub">根据你在「我的起点」填写的信息生成</span>' +
      '<span class="spacer"></span>' +
      '<button class="btn btn-secondary btn-sm" data-action="start-assess">重新评估</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="reset-recommend">恢复默认建议</button></div>' +
      '<div class="card">' +
        '<div class="row mb-12"><span class="badge badge-brand">基础等级：' + esc(route.levelText) + '</span>' +
        '<span class="badge">当前阶段：' + esc(progress.phase.name) + '</span>' +
        '<span class="badge">每周 ' + p.weeklyHours + ' 小时 · ' + esc(alloc.label) + '</span></div>' +
        (state.start.done && !state.assessed
          ? '<div class="note note-info mb-12"><span class="note-ico">' + ico('bolt') + '</span><div><strong>这是按三问生成的第一版路线。</strong>实验室条件、兴趣方向和目标还没有问。' +
            '<button class="btn btn-secondary btn-sm mt-8" data-action="start-assess">细化路线（完整评估，约 2 分钟）</button></div></div>'
          : '') +
        '<div class="note note-info"><span class="note-ico">' + ico('compass') + '</span><div><strong>推荐原因：</strong>' + esc(route.reasonText) + '</div></div>' +
        '<div class="grid grid-2 mt-16">' +
          '<div><h4 class="mb-8" style="font-size:14.5px">本阶段学习重点</h4><ul class="small">' +
            route.focus.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul></div>' +
          '<div><h4 class="mb-8" style="font-size:14.5px">推荐平台路线：' + esc(branch.name) + '</h4>' +
            '<p class="small">' + esc(route.branchReason) + '</p>' +
            '<p class="small muted mt-8">' + esc(branch.note) + '</p>' +
            '<button class="btn btn-ghost btn-sm mt-8" data-action="nav" data-page="learning">查看分支任务</button></div>' +
        '</div>' +
      '</div></section>';

    html += '<section class="section"><h2>每周时间分配</h2><p class="section-sub">' + esc(route.hoursRule) + '</p>' +
      '<div class="card"><div class="grid grid-4">' + alloc.items.map(function (i) {
        return '<div class="pc-metric"><div class="pm-label">' + esc(i.name) + '</div><div class="pm-value">' + i.h + ' 小时</div></div>';
      }).join('') + '</div>' +
      '<p class="small muted mt-12">任何模式都不得删除复盘和安全提示。</p></div></section>';

    html += '<section class="section"><h2>最近 4 周任务</h2>' +
      '<p class="section-sub">按你的基础自动跳过或压缩了部分周次。</p>' +
      (up.length ? up.map(function (u) {
        return '<div class="card"><div class="card-head"><h3>' + esc(u.id) + ' · ' + esc(u.week.title) + '</h3>' +
          (u.state === 'compressed' ? '<span class="badge badge-warn">压缩</span>' : '') +
          '<span class="spacer"></span><button class="btn btn-ghost btn-sm" data-action="go-week" data-week="' + u.id + '">进入本周</button></div>' +
          (u.note ? '<p class="small muted mb-8">' + esc(u.note) + '</p>' : '') +
          u.tasks.slice(0, 3).map(function (t) { return renderTask(t); }).join('') +
          (u.tasks.length > 3 ? '<p class="small muted mt-8">本周还有 ' + (u.tasks.length - 3) + ' 项任务，见「学习路线」。</p>' : '') +
          '</div>';
      }).join('') : '<div class="empty">所有任务都已完成，可以进入项目阶段。</div>') +
      '</section>';

    html += '<section class="section"><h2>推荐项目候选</h2>' +
      '<p class="section-sub">先做硬性条件过滤，再按兴趣和目标排序。</p>' +
      '<div class="grid grid-2">' + recs.map(function (r) { return projectCard(r.project, r); }).join('') + '</div></section>';

    html += '<section class="section"><div class="card"><div class="card-head"><h3>尚待确认的条件</h3></div>' +      (route.pending.length
        ? '<ul class="small">' + route.pending.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
          '<div class="btn-row mt-12"><button class="btn btn-secondary btn-sm" data-action="nav" data-page="lab">去填写实验室条件</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="start-assess">修改评估</button></div>'
        : '<p class="small muted">暂无。条件变化后回到这里重新生成路线即可。</p>') +
      '</div></section>';

    html += '<section class="section"><div class="card"><div class="card-head"><h3>计算机与 AI 实践</h3>' +
      '<span class="sub">' + (state.ai.enabled ? '已启用，与硬件路线共用时间预算' : '可跳过；想学软件、模型或算法时启用') + '</span></div>' +
      '<p class="small">' + esc(EHW.ai.intro) + '</p>' +
      '<div class="btn-row mt-12"><button class="btn btn-secondary btn-sm" data-action="nav" data-page="ai">' +
      (state.ai.enabled ? '进入专题' : '查看专题') + '</button>' +
      (state.ai.enabled ? '' : '<button class="btn btn-ghost btn-sm" data-action="ai-enable" data-with-ability="1">启用并做能力检查</button>') +
      '</div></div></section>';
    return html;
  }

  /* ============ STM32 专项：从第一课做到第一个作品 ============ */
  function hasBoard() {
    var r = L.resources(state.profile);
    return r.has('mcu') && !r.unconfirmed;
  }

  function lessonProgress(weekId) {
    var w = weekOf(weekId);
    if (!w) return { done: 0, total: 0 };
    var done = w.tasks.filter(function (t) { return taskState(t.id).status === 'done'; }).length;
    return { done: done, total: w.tasks.length };
  }

  function renderStm32Entry() {
    var board = hasBoard();
    var firstUnfinished = EHW.courseMap.find(function (c) {
      var p = lessonProgress(c.week);
      return p.total > 0 && p.done < p.total;
    });
    var visited = state.assessed || progress.done > 0 || taskState('WARM-01').status === 'done';
    var ctaLabel = firstUnfinished
      ? (visited ? '继续未完成任务：' + firstUnfinished.week + ' ' + firstUnfinished.title : '开始第一课：' + firstUnfinished.week + ' ' + firstUnfinished.title)
      : '五周跟做课已全部完成';

    var cards = EHW.courseMap.map(function (c) {
      var p = lessonProgress(c.week);
      var done = p.total > 0 && p.done === p.total;
      return '<div class="path-card' + (done ? ' is-done' : '') + '">' +
        '<div class="row"><span class="week-no">' + c.week + '</span>' +
        (c.lesson ? '<span class="badge badge-ok">跟做课</span>' : '<span class="badge">批次 2 待上线</span>') +
        (done ? '<span class="badge badge-solid-ok">已完成</span>' : '') + '</div>' +
        '<div class="path-title">' + esc(c.title) + '</div>' +
        '<div class="path-progress">' + progressBar(p.done, p.total, done ? 'ok' : '') + '</div>' +
        '<div class="tiny muted">完成 ' + p.done + ' / ' + p.total + ' 项</div>' +
        (c.lesson
          ? '<button class="btn btn-secondary btn-sm mt-8" data-action="open-lesson" data-lesson="' + c.week + '">进入跟做课</button>'
          : '<button class="btn btn-ghost btn-sm mt-8" data-action="go-week" data-week="' + c.week + '">先看周计划</button>') +
        '</div>';
    }).join('');

    return '<div class="stm32-entry">' +
      '<div class="entry-block"><div class="entry-label">学完能做什么</div>' +
        '<p class="entry-outcome">' + esc(EHW.courseOutcome) + '</p></div>' +
      '<div class="entry-block"><div class="entry-label">按手头条件开始</div>' +
        '<div class="grid grid-2">' +
          '<div class="cond-card' + (board ? ' is-active' : '') + '"><div class="strong">有开发板</div>' +
            '<p class="small mt-8">先确认板卡型号和实验室用的例程（标准外设库还是 CubeMX），再打开匹配的跟做课。</p>' +
            '<button class="btn btn-primary btn-sm mt-8" data-action="open-lesson" data-lesson="W04">确认板卡，开始第一课</button></div>' +
          '<div class="cond-card' + (!board ? ' is-active' : '') + '"><div class="strong">还没板</div>' +
            '<p class="small mt-8">先在网页上做虚拟开发板三节（让灯亮、让灯闪、发消息），拿到板后从 W04 接着做。</p>' +
            '<div class="btn-row mt-8"><button class="btn btn-secondary btn-sm" data-action="open-sim" data-id="SIM-1">打开虚拟开发板</button>' +
            '<button class="btn btn-ghost btn-sm" data-action="open-onboarding" data-id="OB-HW">先看导学</button></div></div>' +
        '</div></div>' +
      '<div class="entry-block"><div class="entry-label">本周做什么</div>' +
        '<div class="row mb-12"><button class="btn btn-primary" data-action="open-lesson" data-lesson="' + (firstUnfinished ? firstUnfinished.week : 'W04') + '">' + esc(ctaLabel) + '</button>' +
        '<span class="small muted">进度沿用 W04–W08 周计划，勾选后自动计入「我的进度」</span></div>' +
        '<div class="path-cards">' + cards + '</div>' +
        '<p class="tiny muted mt-8">专业名词（MCU、GPIO、串口、ADC…）在对应课程里第一次出现时解释，不用提前背。</p>' +
      '</div>' +
      '<div class="entry-block"><div class="entry-label">卡住了？按现象查</div>' +
        '<label class="field"><span class="field-label">输入现象关键词，例如：下载、找不到板、乱码、读数不变、亮度</span>' +
        '<input type="search" id="troubleSearch" value="' + esc(state.ui.troubleQuery || '') + '" placeholder="下载失败 / 串口乱码 / 扫描不到设备"></label>' +
        '<div id="troubleResults" class="mt-12">' + renderTroubleResults(state.ui.troubleQuery || '') + '</div>' +
      '</div></div>';
  }

  function renderTroubleResults(query) {
    var q = (query || '').trim().toLowerCase();
    var all = EHW.troubleshootingIndex ? EHW.troubleshootingIndex() : [];
    var hits = !q ? all.slice(0, 4) : all.filter(function (g) {
      var hay = (g.lessonTitle + ' ' + g.group + ' ' + g.items.join(' ')).toLowerCase();
      return hay.indexOf(q) > -1;
    });
    if (!hits.length) {
      return '<div class="empty">没有匹配的卡点。换个关键词试试，或直接打开对应课程看「常见卡点」。</div>';
    }
    return hits.map(function (g) {
      return '<details class="acc"><summary>' + esc(g.group) +
        '<span class="sum-right">' + esc(g.lessonId + ' · ' + g.lessonTitle) + '</span></summary>' +
        '<div class="acc-body"><ul class="small">' + g.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<button class="btn btn-ghost btn-sm mt-8" data-action="open-lesson" data-lesson="' + g.lessonId + '">打开这一课</button></div></details>';
    }).join('') + (q ? '' : '<p class="tiny muted mt-8">默认显示前 4 组；输入关键词可查全部 ' + all.length + ' 组。</p>');
  }

  function renderLesson() {
    var id = state.ui.lessonId;
    if (id && id.indexOf('EL-') === 0) return renderElective(id);
    var L1 = EHW.lessons[id];
    if (!L1) {
      return '<div class="empty">这一课还没上线。<button class="btn btn-ghost btn-sm" data-action="nav" data-page="learning">返回学习路线</button></div>';
    }
    var tc = state.ui.toolchain === 'hal' ? 'hal' : 'spl';
    var chain = L1.toolchains[tc];
    var week = weekOf(id);
    var tasks = week ? week.tasks : [];
    var lp = lessonProgress(id);

    var html = '<div class="row mb-12">' +
      '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="learning">← 返回 STM32 入口</button>' +
      '<span class="week-no">' + id + '</span>' +
      (lp.total ? '<span class="badge">完成 ' + lp.done + ' / ' + lp.total + ' 项</span>' : '') +
      '</div>';

    /* 首屏：本课成果 / 器材 / 用时 / 开始按钮 */
    html += '<section class="lesson-hero">' +
      '<div class="lh-kicker">STM32 跟做课 · ' + esc(id) + '</div>' +
      '<h2>' + esc(L1.title) + '</h2>' +
      '<p class="lh-sub">' + esc(L1.subtitle) + '</p>' +
      '<div class="lh-grid">' +
        '<div class="lh-cell"><div class="lh-label">本课成果</div><p>' + esc(L1.outcome) + '</p></div>' +
        '<div class="lh-cell"><div class="lh-label">所需器材</div><ul>' + L1.gear.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="lh-cell lh-cell-narrow"><div class="lh-label">预计用时</div><p class="lh-time">' + esc(L1.minutesText) + '</p>' +
          '<button class="btn btn-primary mt-12" data-action="scroll-to" data-target="lessonSteps">开始本课</button></div>' +
      '</div></section>';

    /* 板卡确认 */
    html += '<section class="section mt-24" id="lessonBoard"><h2>先确认你的板卡</h2>' +
      '<div class="card"><ul class="small">' + L1.boardCheck.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' +
      '<div class="note note-info mt-12"><span class="note-ico">' + ico('compass') + '</span><div>型号不确定？看板子上的芯片丝印，或问实验室学长。型号只影响建工程时选什么芯片，不影响本课做法。</div></div></div></section>';

    /* 可选跟学视频 */
    html += '<section class="section"><h2>可选跟学视频</h2>' +
      '<div class="card"><p class="small muted mb-12">' + esc(L1.video.note) + '</p>' +
      '<div class="grid grid-2">' + L1.video.items.map(function (v) {
        return '<div class="teach-block"><div class="tb-label">' + esc(v.what) + '</div>' +
          '<p class="small">' + esc(v.course) + '</p><p class="tiny muted mt-8">' + esc(v.keyword) + '</p></div>';
      }).join('') + '</div></div></section>';

    /* 跟做步骤（按工具链） */
    html += '<section class="section" id="lessonSteps"><h2>跟做步骤</h2>' +
      '<div class="filter-group mb-12"><span class="fg-label">工具链</span>' +
      '<button class="chip" data-action="set-toolchain" data-tc="spl" aria-pressed="' + (tc === 'spl') + '">标准外设库（江协科技）</button>' +
      '<button class="chip" data-action="set-toolchain" data-tc="hal" aria-pressed="' + (tc === 'hal') + '">CubeMX + HAL</button>' +
      '<span class="small muted">两条路实验目标相同，实验室用哪套就跟哪套</span></div>' +
      '<div class="card"><p class="small mb-12">' + esc(chain.intro) + '</p>' +
      '<ol class="step-list">' + chain.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div></section>';

    /* 预期现象 */
    html += '<section class="section"><h2>预期现象</h2>' +
      '<div class="card"><p>' + esc(L1.expected.text) + '</p>' +
      '<pre class="codebox">' + esc(L1.expected.code) + '</pre>' +
      '<div class="tiny muted mt-8">对照这三点确认做成了：</div>' +
      '<ul class="small mt-8">' + L1.expected.checks.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div></section>';

    /* 常见卡点 */
    html += '<section class="section"><h2>常见卡点</h2>' +
      '<p class="section-sub">先按现象归类，再逐条排查——不要一上来就换代码。</p>' +
      L1.triage.map(function (t, i) {
        return '<details class="acc"' + (i === 0 ? ' open' : '') + '><summary>' + esc(t.title) + '</summary>' +
          '<div class="acc-body"><ul class="small">' + t.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></details>';
      }).join('') + '</section>';

    /* 示例 CSV（W08） */
    if (L1.sampleCsv) {
      html += '<section class="section" id="lessonSample"><h2>示例 CSV</h2>' +
        '<div class="card"><p class="small mb-12">' + esc(L1.sampleCsv.note) + '</p>' +
        '<pre class="codebox">' + esc(L1.sampleCsv.rows.join('\n')) + '</pre>' +
        '<div class="btn-row mt-12"><button class="btn btn-secondary btn-sm" data-action="download-sample-csv" data-lesson="' + id + '">下载 ' + esc(L1.sampleCsv.name) + '</button></div>' +
        '<details class="acc mt-12"><summary>做完再看参考结论</summary><div class="acc-body"><p class="small">' + esc(L1.sampleCsv.answer) + '</p></div></details>' +
        /* 同一份数据可以接到软件路线和项目 A：样例与实测分开标注（§5 第一条） */
        '<div class="note note-info mt-12"><span class="note-ico">' + ico('link') + '</span><div>' +
          '<strong>这份数据可以接着用：</strong>下载后直接拿去做 AI-EX-01 的读数判断、做成看板（AI-P1），' +
          '或作为项目 A 的第一批采集记录。' +
          '<div class="btn-row mt-8">' +
            '<button class="btn btn-secondary btn-sm" data-action="ai-open-task" data-id="AI-EX-01">用这份数据做 AI-EX-01</button>' +
            '<button class="btn btn-ghost btn-sm" data-action="open-project" data-id="A">接项目 A</button>' +
          '</div>' +
          '<p class="small muted mt-8">' + esc(EHW.dataOriginNote ? EHW.dataOriginNote.sample : '') + ' ' +
          esc(EHW.dataOriginNote ? EHW.dataOriginNote.measured : '') + '</p>' +
        '</div></div>' +
        '</div></section>';
    }

    /* 完成标准（复用周计划任务） */
    html += '<section class="section" id="lessonAccept"><h2>完成标准</h2>' +
      '<p class="section-sub">勾选表示已自测通过；这些任务和「学习路线」里是同一批，进度自动同步。</p>' +
      '<div class="card">' + tasks.map(function (t) { return renderTask(t, { showWeek: id }); }).join('') +
      '<div class="note note-ok mt-12"><span class="note-ico">' + ico('check') + '</span><div><strong>加一条：</strong>' + esc(L1.extraAcceptance) + '</div></div>' +
      '<div class="btn-row mt-16"><button class="btn btn-primary" data-action="submit-week-accept" data-week="' + id + '">提交本课阶段验收</button>' +
      (L1.nextLesson
        ? '<button class="btn btn-secondary" data-action="open-lesson" data-lesson="' + L1.nextLesson + '">下一课：' + esc(EHW.lessons[L1.nextLesson].title) + '</button>'
        : '<button class="btn btn-secondary" data-action="nav" data-page="learning">回到周计划</button>') +
      (L1.nextProject
        ? '<button class="btn btn-secondary" data-action="open-project" data-id="' + L1.nextProject + '">接项目 ' + L1.nextProject + '：看完整方案</button>'
        : '') +
      '</div></div></section>';

    html += '<div class="note note-info"><span class="note-ico">' + ico('arrow') + '</span><div>' + esc(L1.nextHint) + '</div></div>';

    /* 选修实验入口（批次 3） */
    if (id === 'W08' && EHW.electives && EHW.electives.length) {
      html += '<section class="section"><h2>选修实验</h2>' +
        '<p class="section-sub">做完采集器后可以选做；不是必做，但项目 A 会用到。</p>' +
        '<div class="grid grid-3">' + EHW.electives.map(function (e) {
          return '<div class="card"><div class="card-head"><h3>' + esc(e.title) + '</h3></div>' +
            '<p class="small">' + esc(e.subtitle) + ' · 约 ' + esc(e.minutesText) + '</p>' +
            '<p class="small mt-8">' + esc(e.outcome) + '</p>' +
            '<button class="btn btn-secondary btn-sm mt-12" data-action="open-lesson" data-lesson="' + e.id + '">查看实验</button></div>';
        }).join('') + '</div></section>';
    }
    return html;
  }

  function renderElective(id) {
    var e = EHW.electiveById(id);
    if (!e) {
      return '<div class="empty">找不到这个选修实验。<button class="btn btn-ghost btn-sm" data-action="nav" data-page="learning">返回学习路线</button></div>';
    }
    var related = (e.relatedTaskIds || []).map(function (tid) {
      var w = route.weeks.filter(function (wk) { return wk.tasks.some(function (t) { return t.id === tid; }); })[0];
      return w ? w.tasks.filter(function (t) { return t.id === tid; })[0] : null;
    }).filter(Boolean);

    var html = '<div class="row mb-12">' +
      '<button class="btn btn-ghost btn-sm" data-action="open-lesson" data-lesson="W08">← 返回 W08</button>' +
      '<span class="badge badge-brand">' + esc(e.subtitle) + '</span></div>';

    html += '<section class="lesson-hero"><div class="lh-kicker">STM32 选修实验 · ' + esc(e.id) + '</div>' +
      '<h2>' + esc(e.title) + '</h2>' +
      '<div class="lh-grid">' +
        '<div class="lh-cell"><div class="lh-label">实验成果</div><p>' + esc(e.outcome) + '</p></div>' +
        '<div class="lh-cell"><div class="lh-label">所需器材</div><ul>' + e.gear.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="lh-cell lh-cell-narrow"><div class="lh-label">预计用时</div><p class="lh-time">' + esc(e.minutesText) + '</p>' +
          '<button class="btn btn-primary mt-12" data-action="scroll-to" data-target="elSteps">开始实验</button></div>' +
      '</div></section>';

    html += '<section class="section mt-24" id="elSteps"><h2>跟做步骤</h2>' +
      '<div class="card"><ol class="step-list">' + e.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      (e.note ? '<div class="note note-info mt-12"><span class="note-ico">' + ico('bulb') + '</span><div>' + esc(e.note) + '</div></div>' : '') +
      '</div></section>';

    html += '<section class="section"><h2>预期现象</h2><div class="card"><p>' + esc(e.expected) + '</p>' +
      '<div class="tiny muted mt-8">做到这几点算完成：</div>' +
      '<ul class="small mt-8">' + e.acceptance.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></div></section>';

    html += '<section class="section"><h2>常见卡点</h2>' +
      e.triage.map(function (t, i) {
        return '<details class="acc"' + (i === 0 ? ' open' : '') + '><summary>' + esc(t.title) + '</summary>' +
          '<div class="acc-body"><ul class="small">' + t.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></details>';
      }).join('') + '</section>';

    if (related.length) {
      html += '<section class="section"><h2>对应的周计划任务</h2>' +
        '<p class="section-sub">选修实验不新增任务，勾选这些任务即可记录进度。</p>' +
        '<div class="card">' + related.map(function (t) { return renderTask(t); }).join('') + '</div></section>';
    }
    return html;
  }

  PAGES.lesson = renderLesson;

  /* ============ 页面：导学（§4 统一布局五段，首屏不用代码编辑器） ============ */
  var obResult = {}; /* 演示设备的即时结果：{ id: { text, led } } */

  function obAnswers(id) { return (state.onboarding.answers || {})[id] || {}; }
  function obAllCorrect(o) {
    var a = obAnswers(o.id);
    return o.questions.every(function (q) {
      var pick = a[q.id];
      var opt = q.options.filter(function (x) { return x.id === pick; })[0];
      return !!(opt && opt.ok);
    });
  }

  function obDeviceHtml(o) {
    var ob = o.observe;
    var res = obResult[o.id] || null;
    var html = '<div class="ob-device">';
    if (ob.device === 'led') {
      var on = res && res.led;
      html += '<div class="sim-board-chip"><span class="sim-led' + (on ? ' on' : '') + '" id="obLed"></span>' +
        '<span class="sim-led-name">板载 LED · <b id="obLedText">' + (res ? (on ? '亮' : '灭') : '未执行') + '</b></span></div>';
    }
    if (ob.readings) {
      var vals = ob.readings.slice();
      if (res && res.add != null) vals.push(res.add);
      html += '<div class="data-row">' + vals.map(function (v, i) {
        return '<span class="dr-item"><span class="dr-idx">' + (i + 1) + '</span>' + v + ' ' + esc(ob.unit) + '</span>';
      }).join('') + '<span class="dr-th">阈值 ' + ob.threshold + ' ' + esc(ob.unit) + '</span></div>';
    }
    if (ob.source) {
      html += '<div class="ob-source"><div class="ob-source-title">' + esc(ob.source.title) + '</div>' +
        '<ol class="ob-lines">' + ob.source.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol></div>' +
        '<div class="ob-answer"><div class="ob-answer-label">示例回答</div><p>' + esc(ob.answer.text) + '</p>' +
        '<p class="ob-cite">依据：' + esc(ob.answer.cite) + '</p></div>';
    }
    if (ob.actions) {
      html += '<div class="btn-row mt-12">' + ob.actions.map(function (a) {
        return '<button class="btn btn-secondary btn-sm" data-action="ob-run" data-id="' + o.id + '" data-act="' + a.id + '">' + esc(a.name) + '</button>';
      }).join('') + '</div>';
    }
    html += '<div class="ob-result" id="obResult">' + (res ? esc(res.text) : '先选一个动作，再点上面的按钮。') + '</div>';
    html += '</div>';
    return html;
  }

  function obQuestionsHtml(o) {
    var a = obAnswers(o.id);
    return o.questions.map(function (q, qi) {
      var pick = a[q.id];
      var opt = q.options.filter(function (x) { return x.id === pick; })[0];
      var state = !opt ? '' : (opt.ok ? ' is-right' : ' is-wrong');
      return '<div class="ob-q">' +
        '<div class="ob-q-title">' + esc(q.q) + '</div>' +
        '<div class="opt-list">' + q.options.map(function (x) {
          var on = pick === x.id;
          var cls = on ? (x.ok ? ' is-on is-right' : ' is-on is-wrong') : '';
          return '<label class="check' + cls + '">' +
            '<input type="radio" name="ob-' + o.id + '-' + q.id + '" data-action="ob-answer" data-id="' + o.id + '" data-q="' + q.id + '" data-value="' + esc(x.id) + '"' + (on ? ' checked' : '') + '>' +
            '<span class="check-main">' + esc(x.name) + '</span></label>';
        }).join('') + '</div>' +
        (opt ? (opt.ok
          ? '<div class="note note-ok mt-8"><span class="note-ico">' + ico('check') + '</span><div>' + esc(q.feedback) + '</div></div>'
          : '<div class="note note-warn mt-8"><span class="note-ico">' + ico('question') + '</span><div>还不对。' + esc(q.hint) + '可以马上重选。</div></div>') : '') +
        '</div>';
    }).join('');
  }

  PAGES.onboarding = function () {
    var o = EHW.onboardingById(state.ui.onboardId) || EHW.onboarding[0];
    var done = obDone(o.id);
    var added = obAdded(o.id);
    var allRight = obAllCorrect(o);

    var html = '<div class="row mb-12">' +
      (state.ui.from ? '<button class="btn btn-ghost btn-sm" data-action="go-back">← 返回</button>' : '') +
      '<span class="badge badge-brand">' + esc(o.minutes) + '</span>' +
      '<span class="badge">不需要开发板</span>' +
      (done ? '<span class="badge badge-ok">已完成导学</span>' : '') +
      '</div>';

    html += '<section class="hero ob-hero"><h2>' + esc(o.name) + '</h2><p>' + esc(o.scene) + '</p></section>';

    /* 1 先观察：可预期的结果 + 自己验证 */
    html += '<section class="section mt-16"><h2>先看一个现象</h2>' +
      '<p class="section-sub">' + esc(o.observe.lead) + '</p>' +
      '<div class="card">' + obDeviceHtml(o) +
      '<p class="small muted mt-12">应该看到：' + esc(o.observe.expect) + '</p>' +
      (o.observe.reveal ? '<details class="acc mt-12"><summary>' + esc(o.observe.reveal.label) + '</summary><div class="acc-body">' +
        '<pre class="codebox">' + esc(o.observe.reveal.code) + '</pre>' +
        '<p class="mt-8">' + esc(o.observe.reveal.plain) + '</p></div></details>' : '') +
      '</div></section>';

    /* 2 依据与反馈：答错给可回头检查的位置，允许马上重试 */
    html += '<section class="section"><h2>自己验证一次</h2>' +
      '<p class="section-sub">答错不要紧：会告诉你回头看哪里，可以马上重选。</p>' +
      '<div class="card">' + obQuestionsHtml(o) + '</div></section>';

    /* 3 完成记录 + 推荐后续 + 安排到本周 */
    html += '<section class="section" id="obDone"><div class="card' + (done ? ' card-focus' : '') + '">' +
      '<div class="card-head"><h2>' + (done ? '已完成导学' : '做到什么算完成') + '</h2>' +
        (done ? '<span class="badge badge-ok">已记录</span>' : '') + '</div>' +
      '<p>' + esc(o.done) + '</p>' +
      (done
        ? '<div class="btn-row mt-16">' + o.next.map(function (n) {
            var cls = n.primary ? 'btn btn-primary' : 'btn btn-secondary';
            if (n.sim) return '<button class="' + cls + '" data-action="open-sim" data-id="' + n.sim + '">' + esc(n.label) + '</button>';
            if (n.lesson) return '<button class="' + cls + '" data-action="open-lesson" data-lesson="' + n.lesson + '">' + esc(n.label) + '</button>';
            if (n.week) return '<button class="' + cls + '" data-action="go-week" data-week="' + n.week + '">' + esc(n.label) + '</button>';
            if (n.task) return '<button class="' + cls + '" data-action="ai-open-task" data-id="' + n.task + '">' + esc(n.label) + '</button>';
            if (n.aiRoute) return '<button class="' + cls + '" data-action="nav" data-page="ai">' + esc(n.label) + '</button>';
            return '';
          }).join('') +
          (added
            ? '<span class="badge badge-ok">已加入本周</span>'
            : '<button class="btn btn-ghost" data-action="ob-add-week" data-id="' + o.id + '">把这一节加入本周计划</button>') +
          '</div>'
        : '<div class="btn-row mt-16"><button class="btn btn-primary" data-action="ob-finish" data-id="' + o.id + '"' + (allRight ? '' : ' disabled') + '>我完成了这一节</button>' +
          (allRight ? '' : '<span class="small muted">上面两问都答对后可以记录完成。</span>') + '</div>') +
      '</div></section>';

    /* 4 起始样例标注 */
    html += '<div class="note note-info"><span class="note-ico">' + ico('info') + '</span><div>' + esc(o.sampleNote) + '</div></div>';

    /* 其他两节导学 */
    var others = EHW.onboarding.filter(function (x) { return x.id !== o.id; });
    html += '<section class="section mt-16"><h2>另外两节导学</h2><div class="grid grid-2">' + others.map(function (x) {
      return '<div class="card"><div class="card-head"><h3>' + esc(x.name) + '</h3>' +
        (obDone(x.id) ? '<span class="badge badge-ok">已完成</span>' : '') + '</div>' +
        '<p class="small">' + esc(x.minutes) + ' · ' + esc(x.done) + '</p>' +
        '<button class="btn btn-secondary btn-sm mt-12" data-action="open-onboarding" data-id="' + x.id + '">打开这一节</button></div>';
    }).join('') + '</div></section>';
    return html;
  };

  /* 导学里的演示设备：点按钮立即出结果（不重绘整页，保留滚动位置） */
  function obRun(id, actId) {
    var o = EHW.onboardingById(id);
    if (!o) return;
    var ob = o.observe;
    var act = (ob.actions || []).filter(function (a) { return a.id === actId; })[0];
    if (!act) return;
    var res = { text: '' };
    if (ob.device === 'led') {
      res.led = act.id === 'on';
      res.text = '控制器收到「' + act.name + '」→ 灯现在显示：' + (res.led ? '亮' : '灭');
    } else if (ob.readings) {
      var vals = ob.readings.concat([act.add]);
      var max = Math.max.apply(null, vals);
      var over = vals.filter(function (v) { return v > ob.threshold; });
      res.add = act.add;
      res.text = '加入 ' + act.add + ' ' + ob.unit + ' 后：最高值 ' + max + ' ' + ob.unit + '；' +
        (over.length ? '有 ' + over.length + ' 条超过阈值 ' + ob.threshold + ' ' + ob.unit : '没有超过阈值 ' + ob.threshold + ' ' + ob.unit);
    }
    obResult[id] = res;
    var box = $('#obResult');
    if (box) box.textContent = res.text;
    if (ob.device === 'led') {
      var led = $('#obLed');
      var txt = $('#obLedText');
      if (led) led.classList.toggle('on', !!res.led);
      if (txt) txt.textContent = res.led ? '亮' : '灭';
    }
    if (ob.readings) {
      /* 读数行需要重画：整页重绘但保留滚动位置 */
      var y = window.scrollY;
      render();
      window.scrollTo(0, y);
    }
  }

  /* ============ 页面：虚拟开发板课程（§4 移位后的课程顺序） ============ */
  PAGES.sim = function () {
    var course = EHW.simCourse;
    var les = EHW.simLessonById(state.ui.simId) || course.lessons[0];
    var ft = EHW.firstTask;
    var checks = taskState('WARM-01').checks || [];
    var lvl = les.warmLevel;

    var html = '<div class="row mb-12">' +
      (state.ui.from ? '<button class="btn btn-ghost btn-sm" data-action="go-back">← 返回</button>' : '') +
      '<span class="badge badge-brand">虚拟开发板</span>' +
      '<span class="badge">不需要开发板</span></div>';

    html += '<section class="hero ob-hero"><h2>' + esc(course.title) + '</h2><p>' + esc(course.lead) + '</p></section>';

    html += '<div class="seg warm-seg mt-16">' + course.lessons.map(function (l) {
      return '<button aria-pressed="' + (l.id === les.id) + '" data-action="sim-lesson" data-id="' + l.id + '">' +
        esc(l.name) + (checks[l.warmLevel] ? ' ✓' : '') + '</button>';
    }).join('') + '</div>';

    /* 1 先选动作 / 先比较预设，看现象 */
    html += '<section class="section mt-16"><div class="card">' +
      '<div class="card-head"><h2>' + esc(les.name) + '</h2><span class="badge badge-brand">' + esc(les.minutes) + '</span></div>' +
      '<ol class="step-list">' + les.steps.map(function (s) {
        return '<li><b>' + esc(s.label) + '</b><br>' + esc(s.text) + '</li>';
      }).join('') + '</ol>' +
      (les.presets ? '<div class="btn-row mt-12"><span class="small muted">先比较两个预设：</span>' + les.presets.map(function (p) {
        return '<button class="btn btn-secondary btn-sm" data-action="sim-preset" data-ms="' + p.ms + '">' + esc(p.name) + '</button>';
      }).join('') + '</div>' : '') +
      (les.preset ? '<div class="btn-row mt-12"><button class="btn btn-secondary btn-sm" data-action="sim-send-preset">' + esc(les.preset.label) + '</button></div>' : '') +
      '<div class="note note-info mt-12"><span class="note-ico">' + ico('bulb') + '</span><div>' + esc(les.explain) + '</div></div>' +
      '</div></section>';

    /* 2 再给编辑器：已有三关的草稿、关卡和旧验收继续有效 */
    html += '<section class="section" id="simEditor"><h2>动手改一改</h2>' +
      '<p class="section-sub">这一节对应虚拟开发板的第 ' + (lvl + 1) + ' 关；你之前写的代码和勾选都还在。</p>' +
      warmSimHtml(ft, checks, lvl, false) +
      '<div class="card mt-16"><div class="card-head"><h3>做到什么算完成</h3></div>' +
      '<div class="accept-list">' + ft.levels.map(function (l, i) {
        var on = !!checks[i];
        return '<label class="accept-item' + (on ? ' done' : '') + '"><input type="checkbox" data-action="toggle-accept" data-id="WARM-01" data-index="' + i + '"' + (on ? ' checked' : '') + '><span>' + esc(l.check) + '</span></label>';
      }).join('') + '</div></div></section>';

    /* 3 与真实课程的关系 + 直达实际课程 */
    html += '<section class="section"><h2>和真板子是什么关系</h2><div class="card"><ul class="small">' +
      course.relation.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' +
      '<div class="btn-row mt-12">' + course.links.map(function (l) {
        return '<button class="btn btn-secondary btn-sm" data-action="open-lesson" data-lesson="' + l.lesson + '">' + esc(l.label) + '</button>';
      }).join('') + '</div></div></section>';
    return html;
  };



  /* ============ 计算机与 AI 实践专题 ============ */
  function aiRoute(id) {
    return EHW.ai.routes.filter(function (r) { return r.id === id; })[0];
  }

  function aiStartTask(rid) {
    var r = aiRoute(rid);
    if (!r) return 'AI-EX-01';
    return r.startByLevel[state.ai.level[rid] || 'zero'] || r.startByLevel.zero;
  }

  function abilityDone() {
    return !!state.ai.abilityDone;
  }

  function renderAbilitySummary() {
    var picked = EHW.ai.abilityCheck.filter(function (q) { return !q.multi; }).map(function (q) {
      var opt = q.options.filter(function (o) { return o.id === state.ai.ability[q.id]; })[0];
      return q.name + '：' + (opt ? opt.name : '未选');
    });
    var condQ = EHW.ai.abilityCheck.filter(function (q) { return q.multi; })[0];
    var skipped = state.ai.abilitySkipped && !state.ai.abilityDone;
    return '<section class="section" id="aiAbility"><div class="card"><div class="card-head"><h3>能力检查</h3>' +
      '<span class="sub">' + (skipped ? '已跳过，按零基础起步' : '已完成，路线起点按能力维度分别确定') + '</span>' +
      '<span class="spacer"></span><button class="btn btn-ghost btn-sm" data-action="ai-redo-ability">' + (skipped ? '补做' : '重新做') + '</button></div>' +
      (skipped ? '' : '<ul class="small">' + picked.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<p class="small muted mt-8">编程可以跳级，接口或项目能力从基础起步——各路线的起点按上表分别确定。</p>') +
      (condQ ? '<div class="mt-12"><div class="field-label">实际条件（随时可改，影响哪些任务能排）</div>' +
        '<div class="opt-list cols-2 mt-8">' + condQ.options.map(function (o) {
          var on = !!state.ai.conds[o.id];
          return '<label class="check' + (on ? ' is-on' : '') + '">' +
            '<input type="checkbox" data-action="ai-cond" data-value="' + esc(o.id) + '"' + (on ? ' checked' : '') + '>' +
            '<span class="check-main">' + esc(o.name) + '</span></label>';
        }).join('') + '</div></div>' : '') +
      '</div></section>';
  }

  function renderAbility() {
    return '<section class="section" id="aiAbility"><h2>能力检查（可跳过，约 5 分钟）</h2>' +
      '<p class="section-sub">用来决定每条路线从哪里开始；跳过就按零基础起步，随时可以回来补。</p>' +
      EHW.ai.abilityCheck.map(function (q) {
        var cur = state.ai.ability[q.id];
        return '<div class="card"><div class="card-head"><h3>' + esc(q.name) + '</h3><span class="sub">决定：' + esc(q.decides) + '</span></div>' +
          '<p class="small mb-12">' + esc(q.question) + '</p>' +
          '<div class="opt-list' + (q.multi ? ' cols-2' : '') + '">' + q.options.map(function (o) {
            var on = q.multi ? !!(state.ai.conds[o.id]) : cur === o.id;
            return '<label class="check' + (on ? ' is-on' : '') + '">' +
              '<input type="' + (q.multi ? 'checkbox' : 'radio') + '" name="ab-' + q.id + '" data-action="' + (q.multi ? 'ai-cond' : 'ai-ability') + '" data-q="' + q.id + '" data-value="' + esc(o.id) + '"' + (on ? ' checked' : '') + '>' +
              '<span class="check-main">' + esc(o.name) + '</span></label>';
          }).join('') + '</div></div>';
      }).join('') +
      '<div class="btn-row"><button class="btn btn-primary" data-action="ai-ability-finish">完成能力检查</button>' +
      '<button class="btn btn-ghost" data-action="ai-skip-ability">跳过，按零基础开始</button></div></section>';
  }

  function renderPlanCard() {
    var s = sched;
    var next = s.nextTask;
    var mainName = state.ai.mainRoute ? (aiRoute(state.ai.mainRoute) || {}).name : '未选择主路线';
    var ov = state.ai.weekOverride || {};
    var thisKey = s.thisWeek.weekKey;
    var ovVal = ov.weekKey === thisKey ? ov.hours : '';
    var blocked = s.blocked.slice(0, 4);
    return '<section class="section" id="aiPlan"><div class="card">' +
      '<div class="card-head"><h2>本周计划</h2><span class="sub">硬件与软件路线共用一个时间预算</span></div>' +
      '<div class="grid grid-4">' +
        stat('本周可用', s.thisWeek.available + ' 小时', s.thisWeek.override ? '本周临时调整' : '按常规预算') +
        stat('已登记用时', r1(s.thisWeek.logged / 60) + ' 小时', '在「我的进度」记录') +
        stat('本周可排', s.thisWeek.capacity + ' 小时', '预留 20% 作调试缓冲') +
        stat('预计里程碑', s.milestone.label === '待确认' ? '待确认' : (s.milestone.date || '—'), s.milestone.reason || '必做任务全部完成时') +
      '</div>' +
      '<div class="row mt-16">' +
        '<label class="field" style="max-width:220px"><span class="field-label">本周总可用时间（可填 0）</span>' +
        '<input type="number" min="0" step="any" data-action="ai-week-hours" value="' + esc(ovVal) + '" placeholder="留空 = 按常规 ' + s.regularHours + ' 小时"></label>' +
        '<label class="field" style="max-width:220px"><span class="field-label">常规每周时间</span>' +
        '<input type="number" min="0" step="any" data-action="ai-regular-hours" value="' + esc(state.ai.regularHours || state.profile.weeklyHours) + '"></label>' +
        '<span class="small muted">当前方向：' + esc(mainName) + '</span>' +
      '</div>' +
      (s.thisWeek.paused ? '<div class="note note-warn mt-12"><span class="note-ico">' + ico('pause') + '</span><div>本周填了 0 小时，计划暂停；下周从当前进度继续。</div></div>' : '') +
      (next
        ? '<div class="focus-item mt-16"><span class="focus-num">1</span><div class="focus-body">' +
          '<div class="focus-title">下一项：' + esc(taskTitle(next.id)) + '</div>' +
          '<div class="focus-meta">约 ' + next.minutes + ' 分钟 · 排在 ' + esc(next.weekKey) + '</div></div>' +
          (EHW.aiTask(next.id)
            ? '<button class="btn btn-primary btn-sm" data-action="ai-open-task" data-id="' + next.id + '">继续</button>'
            : '<button class="btn btn-secondary btn-sm" data-action="go-week" data-week="' + (taskIndex[next.id] ? taskIndex[next.id].weekId : 'W01') + '">去完成</button>') +
          '</div>'
        : '<div class="note note-ok mt-16"><span class="note-ico">' + ico('check') + '</span><div>当前没有待排任务。可以提高每周时间，或在下面增加路线。</div></div>') +
      (s.thisWeek.items.length
        ? '<h4 class="mt-16 mb-8" style="font-size:14.5px">本周排入的任务</h4><ul class="small">' +
          s.thisWeek.items.map(function (it) {
            return '<li>' + esc(taskTitle(it.id)) + '（约 ' + it.minutes + ' 分钟' + (it.partial ? '，本周做 ' + it.stepsDone + '/' + it.stepsTotal + ' 步' : '') + '）</li>';
          }).join('') + '</ul>'
        : '') +
      (blocked.length
        ? '<h4 class="mt-16 mb-8" style="font-size:14.5px">待条件任务（' + s.blocked.length + '）</h4><ul class="small">' +
          blocked.map(function (b) {
            return '<li>' + esc(taskTitle(b.id)) + '：' + esc(b.reason) +
              (b.fallbackId ? '。可先做「' + esc(taskTitle(b.fallbackId)) + '」' : '') + '</li>';
          }).join('') + '</ul>'
        : '') +
      '</div></section>';
  }

  function renderRouteCards() {
    return '<section class="section" id="aiRoutes"><h2>所有方向</h2>' +
      '<p class="section-sub">路线卡只放三件事：想做的事、第一个小成果、起步条件。</p>' +
      '<div class="grid grid-2">' + EHW.ai.routes.map(function (r) {
        var selected = state.ai.routes.indexOf(r.id) > -1;
        var startId = aiStartTask(r.id);
        var lvl = state.ai.level[r.id] || 'zero';
        return '<article class="project-card">' +
          '<div class="row"><span class="badge badge-brand">路线 ' + r.id + '</span>' +
          (selected ? '<span class="badge badge-ok">已加入</span>' : '') +
          (state.ai.mainRoute === r.id ? '<span class="badge badge-warn">主路线</span>' : '') +
          (r.entryOnly ? '<span class="badge">入门任务 + 进阶地图</span>' : '') + '</div>' +
          '<div class="pc-title">' + esc(r.name) + '</div>' +
          '<div class="pc-short">' + esc(r.want) + '</div>' +
          '<div class="pc-metrics">' +
            '<div class="pc-metric"><div class="pm-label">第一个小成果</div><div class="pm-value">' + esc(r.firstOutcome) + '</div></div>' +
            '<div class="pc-metric"><div class="pm-label">起步条件</div><div class="pm-value">' + esc(r.startCond) + '</div></div>' +
            '<div class="pc-metric"><div class="pm-label">当前起点</div><div class="pm-value">' + esc(EHW.ai.levels[lvl].name) + '</div></div>' +
          '</div>' +
          '<div class="small muted">阶段：' + r.stages.map(esc).join(' → ') + '</div>' +
          '<div class="pc-foot">' +
            '<button class="btn btn-primary btn-sm" data-action="ai-open-task" data-id="' + startId + '">从「' + esc(taskTitle(startId)) + '」开始</button>' +
            '<button class="btn btn-secondary btn-sm" data-action="ai-toggle-route" data-route="' + r.id + '">' + (selected ? '移出我的路线' : '加入我的路线') + '</button>' +
            (selected ? '<button class="btn btn-ghost btn-sm" data-action="ai-set-main" data-route="' + r.id + '">' + (state.ai.mainRoute === r.id ? '已设为主路线' : '设为主路线') + '</button>' : '') +
          '</div></article>';
      }).join('') + '</div></section>';
  }

  function renderExercises() {
    return '<section class="section"><h2>三个 20–30 分钟的短练习</h2>' +
      '<p class="section-sub">首版可以直接开始，不需要模型账号，也不需要开发板。</p>' +
      '<div class="grid grid-3">' + EHW.ai.exercises.map(function (e) {
        return '<div class="card"><div class="card-head"><h3>' + esc(e.title) + '</h3></div>' +
          '<p class="small">' + esc(e.want) + '</p>' +
          '<p class="small mt-8"><span class="muted">完成证据：</span>' + esc(e.outcome) + '</p>' +
          '<div class="row mt-8"><span class="badge">约 ' + e.minutes + ' 分钟</span>' +
          (e.shared.length > 1 ? '<span class="badge badge-brand">路线 ' + e.shared.join(' / ') + ' 共用</span>' : '<span class="badge">路线 ' + e.route + '</span>') + '</div>' +
          '<button class="btn btn-secondary btn-sm mt-12" data-action="ai-open-task" data-id="' + e.id + '">查看任务</button></div>';
      }).join('') + '</div></section>';
  }

  function renderMaps() {
    var maps = EHW.ai.routes.filter(function (r) { return r.map; });
    var html = '<section class="section"><h2>进阶地图</h2>' +
      '<p class="section-sub">模型原理和算法竞赛已补全为完整路线；地图用来查漏补缺。</p>' +
      '<div class="grid grid-2">' + maps.map(function (r) {
        return '<div class="card"><div class="card-head"><h3>' + esc(r.name) + '</h3><span class="sub">路线 ' + r.id + '</span></div>' +
          r.map.map(function (st) {
            return '<div class="mb-12"><div class="strong small">' + esc(st.stage) + '</div>' +
              '<div>' + st.items.map(function (x) { return '<span class="tag">' + esc(x) + '</span>'; }).join('') + '</div></div>';
          }).join('') + '</div>';
      }).join('') + '</div></section>';

    var w = EHW.ai.wearable;
    if (w) {
      html += '<section class="section"><h2>' + esc(w.title) + '</h2>' +
        '<div class="card"><p class="small">' + esc(w.goal) + '</p>' +
        '<ol class="small mt-8">' + w.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
        '<p class="small mt-12"><span class="muted">硬件：</span>' + esc(w.hardware) + '</p>' +
        '<div class="note note-warn mt-8"><span class="note-ico">' + ico('warn') + '</span><div>' + esc(w.caution) + '</div></div>' +
        '<button class="btn btn-secondary btn-sm mt-12" data-action="ai-open-task" data-id="AI-D-01">从「' + esc(taskTitle('AI-D-01')) + '」开始</button></div></section>';
    }
    return html;
  }

  function renderTeamAndDachuang() {
    var d = EHW.ai.dachuangExample;
    var html = '';
    if (d) {
      html += '<section class="section"><h2>大创示例</h2>' +
        '<div class="card"><div class="card-head"><h3>' + esc(d.title) + '</h3>' +
        '<span class="sub">研究问题：' + esc(d.question) + '</span></div>' +
        '<ol class="small">' + d.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
        '<p class="small mt-12"><span class="muted">留档：</span>' + esc(d.evidence) + '</p>' +
        '<div class="note note-warn mt-8"><span class="note-ico">' + ico('pin') + '</span><div>' + esc(d.caution) + '</div></div>' +
        '<div class="btn-row mt-12"><button class="btn btn-secondary btn-sm" data-action="ai-open-task" data-id="AI-EX-03">从「' + esc(taskTitle('AI-EX-03')) + '」开始</button></div>' +
        '</div></section>';
    }
    if (EHW.ai.teamRoles && EHW.ai.teamRoles.length) {
      html += '<section class="section"><h2>团队分工与材料</h2>' +
        '<div class="grid grid-2">' +
        '<div class="card"><div class="card-head"><h3>三人分工参考</h3></div>' +
        EHW.ai.teamRoles.map(function (r) {
          return '<div class="mb-12"><div class="strong small">' + esc(r.role) + '</div><p class="small">' + esc(r.detail) + '</p></div>';
        }).join('') + '</div>' +
        '<div class="card"><div class="card-head"><h3>要留的材料</h3></div>' +
        '<ul class="small">' + EHW.ai.teamMaterials.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' +
        '<p class="small muted mt-8">材料齐了，答辩和申报都只是把已有东西整理出来。</p></div>' +
        '</div></section>';
    }
    return html;
  }

  function renderDeadlines() {
    var list = state.ai.deadlines || [];
    return '<section class="section" id="aiDeadlines"><h2>截止日期</h2>' +
      '<p class="section-sub">填入已核验的截止后，必需成果会被优先排期；排不完时会显示时间缺口。</p>' +
      '<div class="card"><form data-form="deadline"><div class="grid grid-3">' +
        field('label', '名称', 'text', '如：大创申报') +
        field('date', '截止日期', 'date', '') +
        '<label class="field"><span class="field-label">是否已核验</span><select name="verified"><option value="1">已核验（官网或本校通知）</option><option value="0">未核验（仅作参考）</option></select></label>' +
        '</div>' +
        '<label class="field mt-12"><span class="field-label">必需成果（可多选，来自你已加入的路线）</span>' +
        '<select name="required" multiple size="4">' + aiTaskList().filter(function (t) { return t.route !== 'hw'; }).map(function (t) {
          return '<option value="' + t.id + '">' + esc(taskTitle(t.id)) + '</option>';
        }).join('') + '</select></label>' +
        '<div class="btn-row mt-12"><button class="btn btn-primary btn-sm" type="submit">添加截止</button></div></form>' +
      (list.length ? '<div class="table-wrap mt-16"><table><thead><tr><th>名称</th><th>截止</th><th>状态</th><th>必需成果</th><th></th></tr></thead><tbody>' +
        list.map(function (d) {
          return '<tr><td>' + esc(d.label) + '</td><td class="mono">' + esc(d.date) + '</td>' +
            '<td>' + (d.verified ? '<span class="badge badge-ok">已核验</span>' : '<span class="badge badge-warn">未核验</span>') + '</td>' +
            '<td class="small">' + esc((d.required || []).map(taskTitle).join('、') || '未指定') + '</td>' +
            '<td><button class="btn btn-ghost btn-sm" data-action="ai-del-deadline" data-id="' + d.id + '">删除</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="empty mt-16">还没有截止日期。</div>') +
      (sched.deadlineReports.length ? renderDeadlineReports() : '') +
      '</div></section>';
  }

  function renderDeadlineReports() {
    return '<h4 class="mt-16 mb-8" style="font-size:14.5px">时间缺口</h4>' +
      sched.deadlineReports.map(function (rep) {
        var ok = rep.shortfallHours <= 0;
        return '<div class="note ' + (ok ? 'note-ok' : 'note-risk') + ' mb-8"><span class="note-ico">' + ico(ok ? 'check' : 'warn') + '</span><div>' +
          '<strong>' + esc(rep.label) + '（' + esc(rep.date) + '）</strong>：必需 ' + rep.needHours + ' 小时，截止前可排 ' + rep.availableHours + ' 小时。' +
          (ok ? '时间够用。' : '缺约 ' + rep.shortfallHours + ' 小时，最早预计完成 ' + (rep.earliestFinish || '待确认') + '。') +
          (rep.alternatives.length ? '<ul class="small mt-8">' + rep.alternatives.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' : '') +
          '</div></div>';
      }).join('');
  }

  PAGES.ai = function () {
    var ai = state.ai;
    var html = '<section class="hero"><h2>' + esc(EHW.ai.name) + '</h2>' +
      '<p>' + esc(EHW.ai.intro) + '</p>' +
      '<div class="btn-row">' +
        '<button class="btn btn-primary btn-lg" data-action="ai-open-task" data-id="' + EHW.ai.fallbackTask + '">' + esc(EHW.ai.primaryBtn) + '</button>' +
        '<button class="btn btn-secondary btn-lg" data-action="scroll-to" data-target="aiRoutes">' + esc(EHW.ai.secondaryBtn) + '</button>' +
        '<button class="btn btn-secondary btn-lg" data-action="ai-open-task" data-id="' + EHW.ai.scriptsEntry + '">' + esc(EHW.ai.scriptEntryLabel) + '</button>' +
      '</div>' +
      '<div class="hero-meta"><span>' + esc(EHW.ai.noAccountNote) + '</span></div></section>';

    if (!ai.enabled) {
      html += '<section class="section mt-24"><div class="card"><div class="card-head"><h3>启用这个专题</h3></div>' +
        '<p class="small">启用后，硬件路线和软件路线共用同一个每周时间预算，首页会显示合并后的本周计划。已有的任务进度、实验日志和备份都不受影响。</p>' +
        '<div class="btn-row mt-12"><button class="btn btn-primary" data-action="ai-enable">启用专题</button>' +
        '<button class="btn btn-ghost" data-action="ai-enable" data-with-ability="1">启用并先做能力检查</button></div></div></section>';
    } else {
      if (!abilityDone() && !ai.abilitySkipped) html += renderAbility();
      else html += renderAbilitySummary();
      html += renderPlanCard();
    }
    html += renderRouteCards();
    html += renderExercises();
    html += renderMaps();
    html += renderTeamAndDachuang();
    if (ai.enabled) html += renderDeadlines();
    html += '<section class="section"><h2>课程与赛事参考</h2>' +
      EHW.ai.references.map(function (g) {
        return '<div class="card"><div class="card-head"><h3>' + esc(g.group) + '</h3></div>' +
          g.items.map(function (it) {
            return '<div class="row mb-8"><a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(it.name) + ' ↗</a>' +
              '<span class="small muted">' + esc(it.use) + '</span><span class="tiny muted" style="margin-left:auto">核验 ' + esc(it.checked) + '</span></div>';
          }).join('') + '</div>';
      }).join('') + '</section>';
    return html;
  };

  /* 任务详情：成果 → 准备 → 跟做 → 预期输出 → 验收 → 下一步 */
  PAGES.aiTask = function () {
    var id = state.ui.aiTaskId;
    var t = EHW.aiTask(id);
    if (!t) {
      return '<div class="empty">找不到这个任务。<button class="btn btn-ghost btn-sm" data-action="nav" data-page="ai">返回专题</button></div>';
    }
    var isEx = !!t.isExercise;
    var st = taskState(id);
    var condOk = !t.cond || aiConds()[t.cond];
    var taskLike = {
      id: t.id, title: t.title, minutes: t.minutes,
      difficulty: t.level === 'zero' ? 'beginner' : t.level === 'script' ? 'intermediate' : 'advanced',
      type: t.type === 'optional' ? 'extend' : 'core',
      acceptance: t.acceptance || []
    };
    var ev = state.ai.evidence[id] || [];

    var html = '<div class="row mb-12">' +
      '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="ai">← 返回专题</button>' +
      '<span class="badge badge-brand">路线 ' + esc(t.routeId) + ' · ' + esc(t.routeName) + '</span>' +
      (t.shared && t.shared.length > 1 ? '<span class="badge">路线 ' + t.shared.join(' / ') + ' 共用</span>' : '') +
      '<span class="badge">约 ' + t.minutes + ' 分钟</span>' + statusBadge(st.status) + '</div>';

    html += '<section class="lesson-hero"><div class="lh-kicker">' + (isEx ? '短练习' : '任务') + ' · ' + esc(t.id) + '</div>' +
      '<h2>' + esc(t.title) + '</h2>' +
      (t.want ? '<p class="lh-sub">' + esc(t.want) + '</p>' : '') +
      '<div class="lh-grid">' +
        '<div class="lh-cell"><div class="lh-label">成果</div><p>' + esc(t.outcome || (t.acceptance || [])[0] || '') + '</p></div>' +
        '<div class="lh-cell"><div class="lh-label">准备</div><ul>' +
          '<li>条件：' + (t.cond ? esc(L.condName(t.cond)) + (condOk ? '（已具备）' : '（待具备）') : '无') + '</li>' +
          '<li>用时：约 ' + t.minutes + ' 分钟</li>' +
          (t.project ? '<li>关联项目：' + esc(t.project) + '</li>' : '') + '</ul></div>' +
        '<div class="lh-cell lh-cell-narrow"><div class="lh-label">开始</div>' +
          '<button class="btn btn-primary mt-8" data-action="scroll-to" data-target="aiTaskSteps">开始做</button></div>' +
      '</div></section>';

    if (!condOk) {
      html += '<div class="note note-warn mt-16"><span class="note-ico">' + ico('hourglass') + '</span><div><strong>这项任务还缺条件：' + esc(L.condName(t.cond)) + '。</strong>' +
        '可以先做替代练习，或在「计算机与 AI 实践 → 能力检查」里更新你的条件。</div></div>';
    }

    /* 离线样例说明与数据来源标注（§5 / §11.3） */
    var offNote = EHW.ai.offlineNote && EHW.ai.offlineNote[t.routeId];
    if (offNote) {
      html += '<div class="note note-info mt-12"><span class="note-ico">' + ico('info') + '</span><div>' + esc(offNote) + '</div></div>';
    }
    if (id === 'AI-EX-01' || id === 'AI-A-01' || id === 'AI-A-02B') {
      html += '<div class="note note-info mt-12"><span class="note-ico">' + ico('link') + '</span><div>' +
        '<strong>数据从哪来：</strong>可以先用站内样例，也可以用 W08 采集器导出的 CSV（样例与实测分别标注）。' +
        '<div class="btn-row mt-8"><button class="btn btn-secondary btn-sm" data-action="open-lesson" data-lesson="W08">打开 W08 下载示例 CSV</button></div>' +
        '<p class="small muted mt-8">' + esc(EHW.dataOriginNote ? EHW.dataOriginNote.sample : '') + ' ' +
        esc(EHW.dataOriginNote ? EHW.dataOriginNote.measured : '') + '</p></div></div>';
    }

    html += '<section class="section mt-24" id="aiTaskSteps"><h2>跟做</h2>' +
      '<div class="card">' +
      (t.brief ? '<p class="mb-12">' + esc(t.brief) + '</p>' : '') +
      (t.data ? dataRow(t.data, t.unit || '', t.threshold) : '') +
      '<ol class="step-list">' + (t.steps || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '</div></section>';

    if (t.needsSample) {
      var sm = EHW.ai.samples;
      html += '<section class="section"><h2>练习材料</h2><div class="grid grid-2">' +
        (t.id === 'AI-EX-02'
          ? [sm.serialClear, sm.serialBlur].map(function (s) {
            return '<div class="card"><div class="card-head"><h3>' + esc(s.name) + '</h3></div>' +
              '<pre class="codebox">' + esc(s.lines.join('\n')) + '</pre>' +
              '<p class="tiny muted mt-8">' + esc(s.note) + '</p></div>';
          }).join('')
          : [sm.caseKnown, sm.caseUnknown].map(function (c) {
            return '<div class="card"><div class="card-head"><h3>' + esc(c.name) + '</h3></div><p class="small">' + esc(c.text) + '</p></div>';
          }).join('')) +
        '</div></section>';
    }

    html += '<section class="section"><h2>预期输出</h2><div class="card">' +
      (t.answer
        ? '<details class="acc"><summary>做完再看参考答案</summary><div class="acc-body"><p class="small">' + esc(t.answer) + '</p></div></details>'
        : '<p class="small">对照下面的完成标准自测；不确定时把结果发到「我的进度」的材料里。</p>') +
      '</div></section>';

    html += '<section class="section" id="aiTaskAccept"><h2>验收</h2>' +
      '<p class="section-sub">勾选表示已自测通过；状态和「我的进度」是同一份。</p>' +
      '<div class="card">' + renderTask(taskLike, { forceOpen: true }) +
      (t.evidenceHint ? '<div class="note note-info mt-12"><span class="note-ico">' + ico('clip') + '</span><div>' + esc(t.evidenceHint) + '</div></div>' : '') +
      '<h4 class="mt-16 mb-8" style="font-size:14.5px">成果材料</h4>' +
      (ev.length ? '<ul class="small">' + ev.map(function (e) {
        return '<li>' + esc(e.note || '') + (e.link ? ' <a href="' + esc(e.link) + '" target="_blank" rel="noopener noreferrer">打开链接 ↗</a>' : '') +
          ' <span class="tiny muted">' + fmtDate(e.at) + '</span>' +
          ' <button class="btn btn-ghost btn-sm" data-action="ai-del-evidence" data-task="' + id + '" data-id="' + e.id + '">删除</button></li>';
      }).join('') + '</ul>' : '<p class="small muted">还没有材料。写下结论或贴上截图链接，方便以后写申报材料。</p>') +
      '<form data-form="evidence" data-task="' + id + '" class="mt-12"><div class="grid grid-2">' +
        field('note', '结论或说明', 'text', '如：最大值 30.8 ℃，第 3 条超限') +
        field('link', '材料链接（可选）', 'text', '截图、代码或文档地址') +
        '</div><div class="btn-row mt-12"><button class="btn btn-secondary btn-sm" type="submit">保存材料</button></div></form>' +
      '</div></section>';

    html += '<section class="section"><h2>下一步</h2><div class="card">' +
      (t.next ? '<p class="small">下一项：' + esc(taskTitle(t.next)) + '</p>' +
        '<button class="btn btn-primary btn-sm mt-8" data-action="ai-open-task" data-id="' + t.next + '">进入下一项</button>' : '') +
      (t.link ? '<p class="small mt-12">' + esc(t.link) + '</p>' : '') +
      '<div class="btn-row mt-12"><button class="btn btn-ghost btn-sm" data-action="nav" data-page="ai">回到专题</button></div>' +
      '</div></section>';
    return html;
  };

  /* ============ 页面：学习路线 ============ */
  PAGES.learning = function () {
    var p = state.profile;
    var branch = EHW.branches[route.branch.id];
    var html = '';

    html += '<section class="section"><div class="grid grid-3">' +
      '<div class="card"><div class="card-head"><h3>① 共通基础</h3></div><p class="small">所有方向都需要：C 语言 → 基础电路 → MCU 入门 → 传感器采集 → 数据记录 → 信号处理 → 基础算法 → 边缘部署。</p></div>' +
      '<div class="card"><div class="card-head"><h3>② 平台分支</h3></div><p class="small">根据实验室使用 STM32、ESP32 或其他平台选择。当前：<strong>' + esc(branch.name) + '</strong>。</p></div>' +
      '<div class="card"><div class="card-head"><h3>③ 项目进阶</h3></div><p class="small">根据最终项目再学机器视觉、信号处理、机器学习或电力电子。不要求同时学所有平台。</p></div>' +
      '</div></section>';

    html += '<section class="section"><div class="card ai-entry">' +
      '<div class="card-head"><h3>计算机与 AI 实践专题</h3>' +
      '<span class="sub">' + (state.ai.enabled ? '已启用 · 与硬件路线共用时间预算' : '想学软件、模型或算法？从这里进') + '</span>' +
      '<span class="spacer"></span>' +
      '<button class="btn btn-primary btn-sm" data-action="nav" data-page="ai">' + (state.ai.enabled ? '进入专题' : '查看专题') + '</button></div>' +
      '<p class="small">' + esc(EHW.ai.intro) + '</p>' +
      '<div class="row mt-12">' +
        '<button class="btn btn-secondary btn-sm" data-action="ai-open-task" data-id="' + EHW.ai.fallbackTask + '">' + esc(EHW.ai.primaryBtn) + '</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="ai">' + esc(EHW.ai.secondaryBtn) + '</button>' +
      '</div></div></section>';

    html += '<section class="section"><h2>路线总图</h2><p class="section-sub">点击节点跳到对应周次。虚线表示进阶内容，默认不展开。</p>' +
      '<div class="card"><div class="route-map">' + EHW.routeMap.map(function (n, i) {
        var wp = progress.weeks.find(function (x) { return x.id === n.week; });
        var cls = wp && wp.total && wp.done === wp.total ? 'is-done' : (progress.currentWeekId === n.week ? 'is-current' : '');
        return (i ? '<span class="route-arrow">→</span>' : '') +
          '<button class="route-node ' + cls + (n.advanced ? ' is-advanced' : '') + '" data-action="go-week" data-week="' + n.week + '">' +
          '<span class="rn-dot"></span>' + esc(n.label) + '</button>';
      }).join('') + '</div></div></section>';

    html += '<section class="section"><div class="card"><div class="card-head"><h3>平台分支</h3>' +
      '<span class="sub">' + (route.branch.manual ? '你手动选择了分支' : '根据实验室条件自动选择') + '</span>' +
      '<span class="spacer"></span>' +
      (route.branch.manual ? '<button class="btn btn-ghost btn-sm" data-action="auto-branch">恢复自动选择</button>' : '') +
      '</div>' +
      '<div class="filter-group mb-12"><span class="fg-label">切换分支</span>' +
      Object.keys(EHW.branches).map(function (k) {
        return '<button class="chip" data-action="set-branch" data-branch="' + k + '" aria-pressed="' + (route.branch.id === k) + '">' + esc(EHW.branches[k].short) + '</button>';
      }).join('') + '</div>' +
      '<p class="small">' + esc(route.branchReason) + '</p>' +
      (branch.id === 'stm32' ? renderStm32Entry() : '') +
      '<details class="acc mt-12"><summary>知识点全表（10 步）<span class="sum-right">按顺序学，每步都配一个实际任务</span></summary>' +
      '<div class="acc-body"><div class="table-wrap"><table><thead><tr><th style="width:70px">顺序</th><th>知识点</th><th>配套实际任务</th></tr></thead><tbody>' +
      branch.steps.map(function (s, i) {
        return '<tr><td class="mono">' + (i + 1) + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.task) + '</td></tr>';
      }).join('') + '</tbody></table></div></div></details>' +
      '<div class="note note-warn mt-12"><span class="note-ico">' + ico('warn') + '</span><div>' + esc(branch.note) + '</div></div>' +
      '</div></section>';

    html += '<section class="section"><div class="card-head"><h2>周计划</h2>' +
      '<span class="sub">每周 ' + p.weeklyHours + ' 小时 · ' + esc(EHW.timeAllocation[p.weeklyHours].label) + ' · ' + esc(EHW.hoursRule[p.weeklyHours]) + '</span>' +
      '<span class="spacer"></span>' +
      '<button class="btn btn-ghost btn-sm" data-action="expand-all">全部展开</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="collapse-all">全部收起</button></div>' +
      renderWeeksList() + '</section>';

    html += '<section class="section"><div class="card"><div class="card-head"><h3>12 周后最低验收</h3>' +
      '<span class="sub">12 周内不要求完成复杂 AI 模型</span></div>' +
      '<ul class="small">' + EHW.minimumAcceptance.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div></section>';

    html += '<section class="section"><div class="card"><div class="card-head"><h3>每周时间分配参考</h3></div>' +
      '<div class="table-wrap"><table><thead><tr><th>每周时间</th>' +
      EHW.timeAllocation[8].items.map(function (i) { return '<th>' + esc(i.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      [6, 8, 10].map(function (h) {
        return '<tr><td class="row-head">' + h + ' 小时</td>' +
          EHW.timeAllocation[h].items.map(function (i) { return '<td>' + i.h + ' h</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="small muted mt-12">6 小时：保留核心学习和实践；8 小时：标准任务；10 小时：增加实验重复与数据分析。</p></div></section>';
    return html;
  };

  /* ============ 页面：项目选题库 ============ */
  function filteredProjects() {
    var f = state.ui.filters;
    return EHW.projects.filter(function (p) {
      if (f.interest && f.interest.length && !f.interest.some(function (t) { return p.interestTags.indexOf(t) > -1; })) return false;
      if (f.resource && f.resource.length && !f.resource.every(function (k) { return p.resourceKeys.indexOf(k) > -1; })) return false;
      if (f.difficulty && f.difficulty.length && f.difficulty.indexOf(p.difficulty) === -1) return false;
      if (f.mcuDepth && f.mcuDepth.length && f.mcuDepth.indexOf(p.mcuDepth) === -1) return false;
      if (f.cost && f.cost.length && f.cost.indexOf(p.hardwareCost) === -1) return false;
      if (f.contest && f.contest.length && !f.contest.some(function (c) { return (EHW.contestFit[p.id] || []).indexOf(c) > -1; })) return false;
      if (f.independent && !p.independent) return false;
      return true;
    });
  }

  function filterGroup(label, key, options) {
    var cur = state.ui.filters[key] || [];
    return '<div class="filter-group"><span class="fg-label">' + esc(label) + '</span>' +
      options.map(function (o) {
        var on = cur.indexOf(o.id) > -1;
        return '<button class="chip" data-action="toggle-filter" data-group="' + key + '" data-value="' + esc(o.id) + '" aria-pressed="' + on + '">' + esc(o.name) + '</button>';
      }).join('') + '</div>';
  }

  PAGES.projects = function () {
    var F = EHW.projectFilters;
    var list = filteredProjects();
    var evals = list.map(function (p) { return L.evaluateProject(p, state.profile); });
    evals.sort(function (a, b) {
      var rank = { '推荐': 0, '可考虑': 1, '需要补充资源': 2, '暂不首选': 3 };
      return rank[a.status] - rank[b.status] || b.score - a.score;
    });
    var activeFilters = Object.keys(state.ui.filters).filter(function (k) { return state.ui.filters[k] && state.ui.filters[k].length !== false && state.ui.filters[k] !== 0; });

    var html = '<section class="section"><div class="card"><div class="card-head"><h3>筛选器</h3>' +
      '<span class="sub">多选，实时更新；所有筛选器都有清除选项</span>' +
      '<span class="spacer"></span>' +
      (activeFilters.length ? '<button class="btn btn-ghost btn-sm" data-action="clear-filters">清除筛选</button>' : '') +
      '</div><div class="filter-bar">' +
      filterGroup('兴趣方向', 'interest', F.interest) +
      filterGroup('实验室资源', 'resource', F.resource) +
      filterGroup('入门难度', 'difficulty', F.difficulty) +
      filterGroup('MCU 深度', 'mcuDepth', F.mcuDepth) +
      filterGroup('硬件投入', 'cost', F.cost) +
      filterGroup('目标赛事', 'contest', F.contest) +
      '<div class="filter-group"><span class="fg-label">起步方式</span>' +
        '<button class="chip" data-action="toggle-independent" aria-pressed="' + !!state.ui.filters.independent + '">只显示可独立起步</button></div>' +
      '</div>' +
      '<p class="small muted mt-12">推荐不是简单打分：先做硬性条件过滤（没有视觉平台就不把机器视觉列为第一推荐），再按兴趣、目标和资源匹配排序。</p>' +
      '</div></section>';

    html += '<section class="section"><div class="card-head"><h2>项目方案（' + evals.length + ' / ' + EHW.projects.length + '）</h2>' +
      '<span class="sub">按推荐状态排序</span></div>' +
      (evals.length ? '<div class="grid grid-2">' + evals.map(function (e) { return projectCard(e.project, e); }).join('') + '</div>'
        : '<div class="empty">没有符合条件的项目。试试清除部分筛选条件。</div>') +
      '</section>';

    html += '<section class="section"><h2>软件与 AI 项目</h2>' +
      '<p class="section-sub">和硬件项目共用同一套进度、实验日志和竞赛计划；第一项任务都能在 20–45 分钟内起步。</p>' +
      '<div class="grid grid-2">' + EHW.ai.projects.map(function (p) {
        return '<article class="project-card">' +
          '<div class="row"><span class="badge badge-brand">路线 ' + esc(p.route) + '</span>' +
          p.contest.map(function (c) { return '<span class="badge">' + esc(c) + '</span>'; }).join('') + '</div>' +
          '<div class="pc-title">' + esc(p.name) + '</div>' +
          '<div class="pc-short">' + esc(p.short) + '</div>' +
          '<div class="pc-metrics">' +
            '<div class="pc-metric"><div class="pm-label">最小可用版本</div><div class="pm-value">' + esc(p.mvp) + '</div></div>' +
            '<div class="pc-metric"><div class="pm-label">建议留档</div><div class="pm-value">' + esc(p.evidence) + '</div></div>' +
          '</div>' +
          (p.mvpSteps ? '<div class="small"><span class="muted">最小方案步骤：</span></div><ol class="small mt-8">' +
            p.mvpSteps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' : '') +
          '<div class="small"><span class="muted">核心问题：</span>' + esc(p.coreQuestion) + '</div>' +
          '<div class="small muted">' + esc(p.link) + '</div>' +
          '<div class="pc-foot"><button class="btn btn-primary btn-sm" data-action="ai-open-task" data-id="' + p.firstTask + '">从第一项任务开始</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="ai">查看路线 ' + esc(p.route) + '</button></div>' +
          '</article>';
      }).join('') + '</div></section>';

    html += renderCompare();
    return html;
  };

  function renderCompare() {
    var ids = state.compare;
    if (!ids.length) {
      return '<section class="section" id="compare"><div class="card"><div class="card-head"><h3>项目对比</h3>' +
        '<span class="sub">选择 2—3 个项目后在这里比较</span></div>' +
        '<p class="small muted">在项目卡片上点「加入比较」，最多选 3 个。</p></div></section>';
    }
    var projects = ids.map(EHW.projectById).filter(Boolean);
    var concl = L.compareConclusion(ids, state.profile);
    var rows = EHW.compareDimensions.map(function (d) {
      return '<tr><th class="row-head">' + esc(d.label) + '</th>' + projects.map(function (p) {
        var val = d.from.indexOf('.') > -1 ? p.compare[d.from.split('.')[1]] : p[d.from];
        return '<td>' + esc(val) + '</td>';
      }).join('') + '</tr>';
    }).join('');

    return '<section class="section" id="compare"><div class="card"><div class="card-head"><h3>项目对比（' + projects.length + '）</h3>' +
      '<span class="spacer"></span><button class="btn btn-ghost btn-sm" data-action="clear-compare">清空对比</button></div>' +
      '<div class="table-wrap"><table><thead><tr><th>对比维度</th>' +
      projects.map(function (p) { return '<th>' + esc('项目 ' + p.id) + '<div class="tiny muted" style="font-weight:400">' + esc(p.name) + '</div></th>'; }).join('') +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="grid grid-2 mt-16">' +
        '<div class="fact-box fact-known"><h4>最适合当前条件的候选</h4>' +
          (concl.best ? '<p class="small"><strong>项目 ' + esc(concl.best.project.id) + '：' + esc(concl.best.project.name) + '</strong></p>' +
            '<p class="small mt-8">' + esc(concl.reason) + '</p>' : '<p class="small">暂无。</p>') + '</div>' +
        '<div class="fact-box fact-assume"><h4>需要确认的资源</h4>' +
          (concl.needConfirm.length ? '<ul class="small">' + concl.needConfirm.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
            : '<p class="small">所选项目的主要资源都已确认。</p>') + '</div>' +
        '<div class="fact-box fact-risk"><h4>不建议立即做的部分</h4>' +
          (concl.notNow.length ? '<ul class="small">' + concl.notNow.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
            : '<p class="small">暂无。</p>') + '</div>' +
        '<div class="fact-box fact-design"><h4>怎么用这份对比</h4>' +
          '<p class="small">先看「第一个月能做什么」，再看你能不能拿到「需要的设备」。如果设备要等很久，就先做单传感器版本。</p></div>' +
      '</div></div></section>';
  }

  /* ============ 页面：项目详情 ============ */
  PAGES.projectDetail = function () {
    var p = EHW.projectById(state.ui.detailId) || EHW.projects[0];
    var ev = L.evaluateProject(p, state.profile);
    var fav = state.favorites.projects.indexOf(p.id) > -1;
    var inCompare = state.compare.indexOf(p.id) > -1;
    var statusCls = { '推荐': 'badge-ok', '可考虑': 'badge-brand', '需要补充资源': 'badge-warn', '暂不首选': 'badge-risk' }[ev.status];

    var html = '<div class="row mb-12">' +
      '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="projects">← 返回项目库</button>' +
      '<span class="badge ' + statusCls + '">' + esc(ev.status) + '</span>' +
      '<span class="badge">项目 ' + esc(p.id) + ' · ' + esc(p.projectId) + '</span>' +
      '<span class="badge">' + esc(p.category) + '</span>' +
      '<span class="spacer" style="margin-left:auto"></span>' +
      '<button class="btn btn-secondary btn-sm" data-action="toggle-compare" data-id="' + p.id + '">' + (inCompare ? '移出比较' : '加入比较') + '</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="fav-project" data-id="' + p.id + '">' + (fav ? '取消收藏' : '收藏') + '</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="set-milestone" data-id="' + p.id + '">设为当前项目</button>' +
      '</div>';

    /* 三段链路：今天能做什么 / 当前缺哪项条件 / 最小成果（§2 项目详情首屏） */
    html += '<section class="section"><div class="card card-focus">' +
      '<div class="card-head"><h2>先做 · 验收 · 下一阶段</h2>' +
        '<span class="badge badge-brand">项目 ' + esc(p.id) + '</span></div>' +
      '<div class="chain">' +
        '<div class="chain-item"><div class="chain-label">今天能做什么</div><p>' + esc(p.todayStep || (p.firstMonth || [])[0] || '') + '</p></div>' +
        '<div class="chain-item"><div class="chain-label">当前缺哪项条件</div><p>' +
          (ev.uncertainties.length ? esc(ev.uncertainties[0]) : '暂时没有缺的条件。') + '</p></div>' +
        '<div class="chain-item"><div class="chain-label">最小成果是什么</div><p>' + esc(p.mvp) + '</p></div>' +
      '</div>' +
      (p.stageLine ? '<p class="small mt-12"><span class="ct-label">先做顺序</span>' + esc(p.stageLine) + '</p>' : '') +
      (p.nextStage ? '<p class="small mt-8"><span class="ct-label">下一阶段</span>' + esc(p.nextStage) + '</p>' : '') +
      (p.dataFrom ? '<p class="small mt-8"><span class="ct-label">数据来源</span>' + esc(p.dataFrom) +
        '　' + esc(EHW.dataOriginNote ? EHW.dataOriginNote.sample : '') + '</p>' : '') +
      '<div class="btn-row mt-16">' +
        (p.firstTask ? '<button class="btn btn-primary btn-sm" data-action="ai-open-task" data-id="' + p.firstTask + '">开关联任务</button>' : '') +
        (p.prereq && p.prereq.length ? '<button class="btn btn-secondary btn-sm" data-action="go-week" data-week="' + p.prereq[0] + '">前置课程 ' + esc(p.prereq[0]) + '</button>' : '') +
        '<button class="btn btn-secondary btn-sm" data-action="nav" data-page="progress">留实验记录</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="competitions">看对应竞赛材料</button>' +
      '</div></div></section>';

    html += '<div class="card"><h2 style="font-size:22px">' + esc(p.name) + '</h2>' +
      '<p class="mt-8">' + esc(p.short) + '</p>' +
      '<div class="pc-metrics mt-16">' +
        '<div class="pc-metric"><div class="pm-label">入门难度</div><div class="pm-value">' + esc(p.difficulty) + '</div></div>' +
        '<div class="pc-metric"><div class="pm-label">MCU 深度</div><div class="pm-value">' + esc(p.mcuDepthLabel) + '</div></div>' +
        '<div class="pc-metric"><div class="pm-label">AI 融合空间</div><div class="pm-value">' + esc(p.aiSpace) + '</div></div>' +
        '<div class="pc-metric"><div class="pm-label">电路训练强度</div><div class="pm-value">' + esc(p.circuitIntensity) + '</div></div>' +
        '<div class="pc-metric"><div class="pm-label">硬件投入</div><div class="pm-value">' + esc(p.hardwareCost) + '</div></div>' +
        '<div class="pc-metric"><div class="pm-label">建议每周</div><div class="pm-value">' + p.minHours + ' 小时以上</div></div>' +
      '</div>' +
      '<p class="small mt-12"><span class="muted">为什么是「' + esc(p.difficulty) + '」难度：</span>' + esc(p.difficultyWhy) + '</p>' +
      '<div class="pc-reason mt-12"><strong>当前推荐理由：</strong>' + ev.reasons.map(esc).join(' ') + '</div>' +
      (ev.uncertainties.length ? '<div class="note note-warn mt-12"><span class="note-ico">' + ico('question') + '</span><div><strong>不确定项：</strong>' + ev.uncertainties.map(esc).join(' ') + '</div></div>' : '') +
      '</div>';

    var sections = [
      ['项目是什么？', '<p>' + esc(p.short) + '</p><p class="mt-8"><strong>核心问题：</strong>' + esc(p.coreQuestion) + '</p>'],
      ['用生活化语言解释它解决的问题', '<p>' + esc(p.plainIntro) + '</p>'],
      ['为什么值得研究？', '<p>' + esc(p.whyWorth) + '</p>'],
      ['实际应用在哪里？', '<ul>' + p.applications.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>'],
      ['需要什么硬件？', '<ul>' + p.hardware.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>'],
      ['需要什么软件？', '<ul>' + p.software.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>'],
      ['MCU 在其中负责什么？', '<p>' + esc(p.mcuRole) + '</p>'],
      ['AI 在其中负责什么？', '<p>' + esc(p.aiRole) + '</p>'],
      ['零基础用户从哪里开始？', '<p>' + esc(p.startFromZero) + '</p>'],
      ['第一个月做什么？', '<ol>' + p.firstMonth.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ol>'],
      ['第一年的最小可行版本是什么？', '<p>' + esc(p.mvp) + '</p>'],
      ['第二年可以怎样升级？', '<p>' + esc(p.year2) + '</p>'],
      ['如何做对照实验？', '<p>' + esc(p.experiment) + '</p>'],
      ['用什么指标验收？', '<ul>' + p.metrics.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>'],
      ['需要哪些实验室资源？', '<ul>' + p.labResources.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>'],
      ['哪些风险不能忽视？', '<ul>' + p.risks.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>'],
      ['适合哪些竞赛？', '<ul>' + p.contests.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>'],
      ['相关术语和学习入口', '<div>' + p.terms.map(function (id) {
        var t = EHW.termById(id);
        return t ? '<button class="term" data-action="term" data-term="' + t.id + '">' + esc(t.term) + '</button> ' : '';
      }).join('') + '</div>' +
        '<div class="mt-12"><span class="small muted">前置课程：</span>' + p.prereq.map(function (w) {
          return '<button class="chip" data-action="go-week" data-week="' + w + '">' + w + '</button> ';
        }).join('') + '</div>']
    ];

    html += '<div class="card mt-16">' + sections.map(function (s, i) {
      return '<div class="detail-block"><h3><span class="db-no">' + (i + 1) + '</span>' + esc(s[0]) + '</h3>' + s[1] + '</div>';
    }).join('') + '</div>';

    html += '<div class="card mt-16"><div class="card-head"><h3>事实 / 设计 / 假设 / 风险</h3>' +
      '<span class="sub">写申报书和答辩时必须区分清楚</span></div>' +
      '<div class="fact-grid">' +
        '<div class="fact-box fact-known"><h4>已知事实</h4><ul>' + p.knownFacts.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="fact-box fact-design"><h4>设计建议</h4><ul>' + p.designSuggestions.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="fact-box fact-assume"><h4>待验证假设</h4><ul>' + p.assumptions.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="fact-box fact-risk"><h4>风险与边界</h4><ul>' + p.risks.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '</div>' +
      '<div class="note note-risk mt-12"><span class="note-ico">' + ico('ban') + '</span><div><strong>不建议现在做：</strong>' + p.notNow.map(esc).join('；') + '</div></div>' +
      '</div>';

    html += renderGateEvaluator(p);

    /* 硬件项目 ↔ 软件/AI 项目的衔接入口（改版设计 §2） */
    var AI_LINK = { A: 'AI-P1', B: 'AI-P2', E: 'AI-P3' };
    var aiProj = EHW.ai.projects.filter(function (x) { return x.id === AI_LINK[p.id]; })[0];
    if (aiProj) {
      html += '<div class="card mt-16"><div class="card-head"><h3>软件与 AI 衔接</h3>' +
        '<span class="sub">同一个问题的软件侧做法</span></div>' +
        '<p class="small"><strong>' + esc(aiProj.name) + '：</strong>' + esc(aiProj.short) + '</p>' +
        '<p class="small mt-8">' + esc(aiProj.link) + '</p>' +
        '<div class="btn-row mt-12"><button class="btn btn-secondary btn-sm" data-action="ai-open-task" data-id="' + aiProj.firstTask + '">从「' + esc(taskTitle(aiProj.firstTask)) + '」开始</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="ai">查看路线 ' + esc(aiProj.route) + '</button></div></div>';
    }
    return html;
  };

  function renderGateEvaluator(p) {
    var gates = EHW.twoYear.gates;
    var checks = state.milestone.gates;
    var met = gates.filter(function (g) { return checks[g.dim]; });
    var coreDims = ['硬件', '数据', '算法', '泛化', '可复现性'];
    var coreMet = coreDims.filter(function (d) { return checks[d]; }).length;
    var verdict;
    if (coreMet === coreDims.length && met.length >= 8) verdict = { key: 'continue', tone: 'note-ok', text: '继续：核心证据齐全，可以进入第二年深化。' };
    else if (met.length >= 4) verdict = { key: 'adjust', tone: 'note-warn', text: '调整：已有部分证据，但还不够稳。建议缩小场景、减少传感器或改变研究问题。' };
    else verdict = { key: 'stop', tone: 'note-risk', text: '证据不足：现在不适合承诺继续。先补齐硬件、数据和对照实验，或者考虑转向。' };

    return '<div class="card mt-16"><div class="card-head"><h3>决策评估器</h3>' +
      '<span class="sub">根据验收证据判断继续、调整或转向</span></div>' +
      '<p class="small muted mb-12">' + esc(EHW.twoYear.gateNote) + '</p>' +
      '<div class="opt-list cols-2">' + gates.map(function (g) {
        var on = !!checks[g.dim];
        return '<label class="check' + (on ? ' is-on' : '') + '">' +
          '<input type="checkbox" data-action="gate-check" data-dim="' + esc(g.dim) + '"' + (on ? ' checked' : '') + '>' +
          '<span class="check-main"><strong>' + esc(g.dim) + '</strong><span class="check-sub">' + esc(g.target) + '</span></span></label>';
      }).join('') + '</div>' +
      '<div class="note ' + verdict.tone + ' mt-16"><span class="note-ico">' + ico('chart') + '</span><div><strong>已满足 ' + met.length + ' / ' + gates.length + ' 项。</strong> ' + esc(verdict.text) + '</div></div>' +
      '<p class="small muted mt-8">勾选大量任务不等于证据充分。决策必须基于可重复的验收结果。</p></div>';
  }

  /* ============ 页面：竞赛中心 ============ */
  function pathCard(name, start, now, notice, tab) {
    return '<div class="card"><div class="card-head"><h3>' + esc(name) + '</h3></div>' +
      '<p class="small"><b>起步：</b>' + start + '</p>' +
      '<p class="small mt-8"><b>新生现在能做：</b>' + now + '</p>' +
      '<p class="small mt-8"><b>查通知：</b>' + notice + '</p>' +
      '<button class="btn btn-secondary btn-sm mt-12" data-action="comp-tab" data-tab="' + tab + '">查看' + esc(name) + '准备</button></div>';
  }

  PAGES.competitions = function () {
    var tab = state.ui.compTab;
    var tabs = [
      { id: 'dachuang', name: '大创' },
      { id: 'diansai', name: '电赛' },
      { id: 'chuangxin', name: '创新大赛' },
      { id: 'aicontest', name: '计算机与 AI 赛事' },
      { id: 'maturity', name: '准备成熟度' },
      { id: 'roadmap', name: '两年路线' }
    ];
    var html = '<section class="section"><h2>三条路径怎么选</h2>' +
      '<p class="section-sub">可以从同一个项目出发，但起步动作完全不同；申报材料不要强行合并。</p>' +
      '<div class="grid grid-3">' +
      pathCard('大创',
        '从一个<strong>可验证的问题</strong>和一份实验计划起步。',
        '把项目 A / B 的研究问题写成一句话，设计一个对照小实验。',
        '学校教务处 / 创新创业学院通知。',
        'dachuang') +
      pathCard('电赛',
        '从<strong>电路、测量和限时调试</strong>练起。',
        '万用表测量 + 12 周路线里的 ADC / PWM 练手，做一次限时题。',
        '当届通知看组委会官网（nuedc.xjtu.edu.cn）与所在赛区；报名由学校统一办理。',
        'diansai') +
      pathCard('创新大赛',
        '从<strong>用户问题、原型和试用证据</strong>起步。',
        '找 3 位潜在用户聊需求，记录原话和他们在意的点。',
        '赛道与要求看 cy.ncss.cn。',
        'chuangxin') +
      '</div></section>';
    html += '<div class="filter-group mb-16"><span class="fg-label">切换内容</span>' +
      tabs.map(function (t) {
        return '<button class="chip" data-action="comp-tab" data-tab="' + t.id + '" aria-pressed="' + (tab === t.id) + '">' + esc(t.name) + '</button>';
      }).join('') + '</div>';

    if (tab === 'dachuang') html += renderDachuang();
    else if (tab === 'diansai') html += renderDiansai();
    else if (tab === 'chuangxin') html += renderChuangxin();
    else if (tab === 'aicontest') html += renderAiContests();
    else if (tab === 'maturity') html += renderMaturity();
    else html += renderRoadmap();
    return html;
  };

  function renderAiContests() {
    var reports = sched.deadlineReports || [];
    /* 三个证据入口：限时做题 / 完整作品 / 研究对照（§11.4 最后一条） */
    var evidenceGates = [
      { name: '限时做题', who: '算法与程序设计类', need: '限时题组成绩、错题复盘、环境验证', from: 'AI-E-08 限时模拟', route: 'E', task: 'AI-E-08' },
      { name: '完整作品', who: '软件、AI 与物联网作品类', need: '可运行作品、测试记录、演示与说明', from: 'AI-P1 / AI-P2 的最小方案', route: 'A', task: 'AI-A-05' },
      { name: '研究对照', who: '大创与研究型项目', need: '研究问题、对照方案、原始评测记录、失败案例', from: '大创示例与 AI-P3 的规则/模型对比', route: 'D', task: 'AI-D-05' }
    ];
    var gates = '<section class="section"><h2>三类证据，先看你要交哪一种</h2>' +
      '<p class="section-sub">不同赛事要的证据不一样；先确定类型，再回项目补材料。缺一项材料可以直接回到对应任务。</p>' +
      '<div class="grid grid-3">' + evidenceGates.map(function (g) {
        return '<div class="card"><div class="card-head"><h3>' + esc(g.name) + '</h3><span class="badge">' + esc(g.who) + '</span></div>' +
          '<p class="small"><span class="ct-label">要交什么</span>' + esc(g.need) + '</p>' +
          '<p class="small mt-8"><span class="ct-label">从哪来</span>' + esc(g.from) + '</p>' +
          '<div class="btn-row mt-12"><button class="btn btn-secondary btn-sm" data-action="ai-open-task" data-id="' + g.task + '">回到任务 ' + g.task + '</button></div></div>';
      }).join('') + '</div>' +
      '<div class="note note-warn mt-12"><span class="note-ico">' + ico('warn') + '</span><div>项目例子和赛事类别只作准备方向；报名资格、日期、组别和校级要求一律从当届通知确认。</div></div></section>';

    return gates +
      '<section class="section"><h2>计算机与 AI 赛事</h2>' +
      '<p class="section-sub">届次、截止和状态只写核实过的；未出通知的标「待发布」，校内时间请查教务或学院通知。</p>' +
      '<div class="grid grid-2">' + EHW.ai.contests.map(function (c) {
        var stCls = c.status.indexOf('待核验') > -1 ? 'badge-warn' : c.status.indexOf('已核验') > -1 ? 'badge-ok' : 'badge';
        return '<article class="card"><div class="row mb-8">' +
          '<span class="badge badge-brand">' + esc(c.type) + '</span>' +
          '<span class="badge ' + stCls + '">' + esc(c.status) + '</span></div>' +
          '<div class="strong">' + esc(c.name) + '</div>' +
          '<p class="small mt-8"><span class="muted">届次：</span>' + esc(c.edition) + '</p>' +
          '<p class="small"><span class="muted">官方截止：</span>' + esc(c.officialDeadline) + '</p>' +
          '<p class="small"><span class="muted">校内截止：</span>' + esc(c.schoolDeadline) + '</p>' +
          '<p class="small"><span class="muted">对应路线：</span>路线 ' + esc(c.route) + '</p>' +
          '<div class="small mt-8"><span class="muted">现在能做的准备：</span>' + c.prep.map(esc).join('、') + '</div>' +
          (c.note ? '<div class="note note-info mt-8" style="padding:8px 12px"><span class="note-ico">' + ico('pin') + '</span><div class="tiny">' + esc(c.note) + '</div></div>' : '') +
          '<div class="row mt-12"><span class="tiny muted">核验 ' + esc(c.verified) + '</span>' +
          '<a class="btn btn-secondary btn-sm" style="margin-left:auto" href="' + esc(c.official) + '" target="_blank" rel="noopener noreferrer">查看原文 ↗</a></div>' +
          '</article>';
      }).join('') + '</div></section>' +
      '<section class="section"><div class="card"><div class="card-head"><h3>时间缺口</h3>' +
      '<span class="sub">来自「计算机与 AI 实践 → 截止日期」</span></div>' +
      (reports.length ? renderDeadlineReports() : '<div class="empty">还没有填入已核验的截止日期。填入后会显示最低必需成果、时间缺口和最早预计完成时间。</div>') +
      '<div class="btn-row mt-12"><button class="btn btn-secondary btn-sm" data-action="nav" data-page="ai">去添加截止日期</button></div></div></section>';
  };

  function renderDachuang() {
    var c = EHW.competitions[0];
    var qc = state.contest.questionCheck, eg = state.contest.evidenceGaps;
    var qMet = c.questionChecklist.filter(function (x) { return qc[x]; }).length;
    var eMet = c.evidenceGaps.filter(function (x) { return eg[x]; }).length;
    return '<section class="section"><div class="card"><div class="card-head"><h2>' + esc(c.name) + '</h2></div>' +
      '<p>' + esc(c.summary) + '</p>' +
      '<h4 class="mt-16 mb-8" style="font-size:14.5px">推荐准备</h4>' +
      '<div>' + c.prepare.map(function (x) { return '<span class="tag">' + esc(x) + '</span>'; }).join('') + '</div></div></section>' +
      '<section class="section"><h2>申报材料结构导航</h2><p class="section-sub">点开每一项，看这一段该写什么。</p>' +
      c.materialNav.map(function (m, i) {
        return '<details class="acc"' + (i === 0 ? ' open' : '') + '><summary>' + esc(m.title) + '</summary>' +
          '<div class="acc-body"><p class="small">' + esc(m.detail) + '</p></div></details>';
      }).join('') + '</section>' +
      '<section class="section"><div class="grid grid-2">' +
        '<div class="card"><div class="card-head"><h3>研究问题检查表</h3><span class="spacer"></span><span class="badge badge-brand">' + qMet + ' / ' + c.questionChecklist.length + '</span></div>' +
          '<div class="opt-list">' + c.questionChecklist.map(function (x) {
            var on = !!qc[x];
            return '<label class="check' + (on ? ' is-on' : '') + '"><input type="checkbox" data-action="toggle-check" data-store="questionCheck" data-key="' + esc(x) + '"' + (on ? ' checked' : '') + '>' +
              '<span class="check-main">' + esc(x) + '</span></label>';
          }).join('') + '</div></div>' +
        '<div class="card"><div class="card-head"><h3>证据缺口清单</h3><span class="spacer"></span><span class="badge ' + (eMet ? 'badge-ok' : 'badge-warn') + '">已补 ' + eMet + ' / ' + c.evidenceGaps.length + '</span></div>' +
          '<p class="small muted mb-8">勾选表示这一项已经补齐；未勾选的是当前缺口。</p>' +
          '<div class="opt-list">' + c.evidenceGaps.map(function (x) {
            var on = !!eg[x];
            return '<label class="check' + (on ? ' is-on' : '') + '"><input type="checkbox" data-action="toggle-check" data-store="evidenceGaps" data-key="' + esc(x) + '"' + (on ? ' checked' : '') + '>' +
              '<span class="check-main">' + esc(x) + '</span></label>';
          }).join('') + '</div></div>' +
      '</div></section>';
  }

  var timer = { running: false, startedAt: 0, elapsed: 0, tick: null };
  function timerText(ms) {
    var s = Math.floor(ms / 1000);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
  }

  function renderDiansai() {
    var c = EHW.competitions[1];
    var mods = state.contest.modules;
    var recs = state.contest.trainings;
    return '<section class="section"><div class="card"><div class="card-head"><h2>' + esc(c.name) + '</h2></div>' +
      '<p>' + esc(c.summary) + '</p>' +
      '<div class="note note-warn mt-12"><span class="note-ico">' + ico('pin') + '</span><div>' + esc(c.note) + '</div></div></div></section>' +
      '<section class="section"><div class="card"><div class="card-head"><h3>模块训练进度</h3>' +
      '<span class="sub">0 = 未开始，1 = 了解，2 = 能做题，3 = 限时完成</span></div>' +
      '<div class="table-wrap"><table><thead><tr><th>训练模块</th><th>当前水平</th><th>说明</th></tr></thead><tbody>' +
      c.modules.map(function (m) {
        var lv = Number(mods[m] || 0);
        return '<tr><td>' + esc(m) + '</td><td><div class="module-level">' + [0, 1, 2, 3].map(function (i) {
          return '<button data-action="module-level" data-module="' + esc(m) + '" data-level="' + i + '" aria-pressed="' + (lv === i) + '">' + i + '</button>';
        }).join('') + '</div></td><td class="small muted">' + ['未开始', '了解概念', '能独立做题', '限时完成'][lv] + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<h4 class="mt-16 mb-8" style="font-size:14.5px">推荐练习方向</h4>' +
      '<div>' + c.practice.map(function (x) { return '<span class="tag">' + esc(x) + '</span>'; }).join('') + '</div></div></section>' +
      '<section class="section"><div class="card"><div class="card-head"><h3>限时模拟记录</h3>' +
      '<span class="sub">电赛是限时制作，训练时就要计时</span></div>' +
      '<div class="row"><div class="timer-display" id="timerDisplay">' + timerText(timer.elapsed) + '</div>' +
      '<button class="btn btn-primary btn-sm" data-action="timer-start">' + (timer.running ? '计时中…' : '开始') + '</button>' +
      '<button class="btn btn-secondary btn-sm" data-action="timer-pause">暂停</button>' +
      '<button class="btn btn-ghost btn-sm" data-action="timer-reset">归零</button></div>' +
      '<form data-form="training" class="mt-16"><div class="grid grid-2">' +
        field('topic', '训练题目 / 方向', 'text', '如：电感电容测量') +
        field('result', '完成情况', 'text', '如：做出来了但误差偏大') +
        field('lost', '失分点 / 主要问题', 'textarea', '哪一步卡住、哪里超时') +
        '</div><div class="btn-row mt-12"><button class="btn btn-primary btn-sm" type="submit">保存训练记录</button>' +
      '<span class="small muted">保存时会自动记录当前用时。</span></div></form>' +
      (recs.length ? '<div class="table-wrap mt-16"><table><thead><tr><th>日期</th><th>题目</th><th>用时</th><th>完成情况</th><th>失分点</th><th></th></tr></thead><tbody>' +
        recs.map(function (r) {
          return '<tr><td>' + fmtDate(r.at) + '</td><td>' + esc(r.topic) + '</td><td class="mono">' + esc(r.duration) + '</td><td>' + esc(r.result) + '</td><td>' + esc(r.lost) + '</td>' +
            '<td><button class="btn btn-ghost btn-sm" data-action="del-record" data-kind="trainings" data-id="' + r.id + '">删除</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="empty mt-16">还没有训练记录。做完一次限时练习就记一条。</div>') +
      '</div></section>';
  }

  function field(name, label, type, placeholder, value) {
    var input = type === 'textarea'
      ? '<textarea name="' + name + '" placeholder="' + esc(placeholder || '') + '">' + esc(value || '') + '</textarea>'
      : '<input type="' + type + '" name="' + name + '" placeholder="' + esc(placeholder || '') + '" value="' + esc(value || '') + '"' +
        (type === 'number' ? ' step="any" min="0"' : '') + '>';
    return '<label class="field"><span class="field-label">' + esc(label) + '</span>' + input + '</label>';
  }

  function renderChuangxin() {
    var c = EHW.competitions[2];
    var kinds = [
      { kind: 'interviews', title: '用户访谈记录', fields: EHW.competitions[2].interviewFields },
      { kind: 'competitors', title: '竞品对比表', fields: EHW.competitions[2].competitorFields },
      { kind: 'costs', title: '成本估算表', fields: EHW.competitions[2].costFields },
      { kind: 'trials', title: '试用反馈记录', fields: EHW.competitions[2].trialFields }
    ];
    return '<section class="section"><div class="card"><div class="card-head"><h2>' + esc(c.name) + '</h2></div>' +
      '<p>' + esc(c.summary) + '</p>' +
      '<div class="mt-12">' + c.prepare.map(function (x) { return '<span class="tag">' + esc(x) + '</span>'; }).join('') + '</div>' +
      '<div class="note note-info mt-12"><span class="note-ico">' + ico('note') + '</span><div>访谈、竞品和成本数据必须来自真实记录，不要生成虚构内容。</div></div></div></section>' +
      kinds.map(function (k) {
        var list = state.contest[k.kind] || [];
        var editing = state.ui.editing && state.ui.editing.kind === k.kind ? state.ui.editing : null;
        return '<section class="section"><div class="card"><div class="card-head"><h3>' + esc(k.title) + '</h3>' +
          '<span class="sub">' + list.length + ' 条记录</span></div>' +
          '<form data-form="record" data-kind="' + k.kind + '"><div class="grid grid-2">' +
          k.fields.map(function (f) {
            return field(f, f, f === '原话记录' || f === '反馈内容' ? 'textarea' : 'text', '');
          }).join('') + '</div>' +
          '<div class="btn-row mt-12"><button class="btn btn-primary btn-sm" type="submit">' + (editing ? '保存修改' : '添加记录') + '</button>' +
          (editing ? '<button class="btn btn-ghost btn-sm" data-action="cancel-edit">取消编辑</button>' : '') + '</div></form>' +
          (list.length ? '<div class="table-wrap mt-16"><table><thead><tr>' +
            k.fields.map(function (f) { return '<th>' + esc(f) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' +
            list.map(function (r) {
              return '<tr>' + k.fields.map(function (f) { return '<td>' + esc(r[f] || '') + '</td>'; }).join('') +
                '<td class="nowrap"><button class="btn btn-ghost btn-sm" data-action="edit-record" data-kind="' + k.kind + '" data-id="' + r.id + '">编辑</button>' +
                '<button class="btn btn-ghost btn-sm" data-action="del-record" data-kind="' + k.kind + '" data-id="' + r.id + '">删除</button></td></tr>';
            }).join('') + '</tbody></table></div>' : '<div class="empty mt-16">还没有记录。</div>') +
          '</div></section>';
      }).join('');
  }

  function renderMaturity() {
    var checks = state.contest.maturity;
    var reached = -1;
    EHW.maturityEvidence.forEach(function (e) { if (checks[e.id]) reached = Math.max(reached, e.level); });
    var next = EHW.maturityLevels[reached + 1];
    return '<section class="section"><div class="card"><div class="card-head"><h2>竞赛准备成熟度</h2>' +
      '<span class="sub">用证据分级，不用“获奖概率”这种数字</span></div>' +
      '<p class="small muted mb-12">勾选你已经具备的证据：</p>' +
      '<div class="opt-list">' + EHW.maturityEvidence.map(function (e) {
        var on = !!checks[e.id];
        return '<label class="check' + (on ? ' is-on' : '') + '"><input type="checkbox" data-action="toggle-check" data-store="maturity" data-key="' + e.id + '"' + (on ? ' checked' : '') + '>' +
          '<span class="check-main"><strong>' + EHW.maturityLevels[e.level].level + '</strong> ' + esc(e.text) + '</span></label>';
      }).join('') + '</div>' +
      '<div class="note note-info mt-16"><span class="note-ico">' + ico('chart') + '</span><div><strong>当前：' +
      (reached >= 0 ? EHW.maturityLevels[reached].level + ' ' + esc(EHW.maturityLevels[reached].name) : '尚未达到 L0') + '</strong>' +
      (next ? '。下一级需要：' + esc(next.level + ' ' + next.name + '（' + next.evidence + '）') : '。') + '</div></div>' +
      '<div class="note note-warn mt-12"><span class="note-ico">' + ico('warn') + '</span><div>' + esc(EHW.maturityDisclaimer) + '</div></div></div></section>' +
      '<section class="section"><h2>成熟度阶梯</h2><div class="ladder">' +
      EHW.maturityLevels.map(function (lv, i) {
        return '<div class="ladder-item' + (i <= reached ? ' is-reached' : '') + (i === reached + 1 ? ' is-target' : '') + '">' +
          '<span class="ladder-lv">' + lv.level + '</span>' +
          '<div><div class="strong">' + esc(lv.name) + '</div><div class="small muted">证据：' + esc(lv.evidence) + '</div></div></div>';
      }).join('') + '</div></section>';
  }

  function renderRoadmap() {
    var T = EHW.twoYear;
    var stages = ['Q1', 'Q2', 'Q3', 'Q4', 'Y2Q1', 'Y2Q2', 'Y2Q3', 'Y2Q4'];
    var curIdx = stages.indexOf(state.milestone.stage);
    var html = '<section class="section"><div class="card"><div class="card-head"><h2>两年总路线</h2>' +
      '<span class="sub">第一年验证成果，第二年冲击竞赛</span></div>' +
      '<div class="note note-info"><span class="note-ico">' + ico('compass') + '</span><div>第一年 Q1 基础与查新 → Q2 最小硬件 → Q3 算法与对照实验 → Q4 独立验证 → 项目评审 → 第二年深化 / 调整 / 转向。</div></div>' +
      '<div class="row mt-12"><span class="small muted">设置当前项目阶段：</span>' +
      stages.map(function (s, i) {
        var label = i < 4 ? '第一年 ' + s : '第二年 Q' + (i - 3);
        return '<button class="chip" data-action="set-stage" data-stage="' + s + '" aria-pressed="' + (state.milestone.stage === s) + '">' + label + '</button>';
      }).join('') + '</div></div></section>';

    html += '<section class="section"><h2>第一年四个阶段</h2><div class="timeline">' +
      T.year1.map(function (q, i) {
        return '<div class="tl-item' + (i < curIdx ? ' is-done' : '') + '"><div class="tl-card">' +
          '<h4><span class="tl-q">' + q.q + '</span>' + esc(q.name) + '</h4>' +
          '<div class="tl-cols">' +
            '<div class="tl-col"><h5>学习</h5><ul>' + q.learn.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
            '<div class="tl-col"><h5>项目</h5><ul>' + q.project.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
            '<div class="tl-col"><h5>交付</h5><ul>' + q.deliver.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
          '</div></div></div>';
      }).join('') + '</div></section>';

    html += '<section class="section"><div class="card"><div class="card-head"><h3>一年末决策门槛</h3></div>' +
      '<p class="small muted mb-12">' + esc(T.gateNote) + '</p>' +
      '<div class="table-wrap"><table><thead><tr><th>维度</th><th>验收目标</th></tr></thead><tbody>' +
      T.gates.map(function (g) { return '<tr><td class="row-head">' + esc(g.dim) + '</td><td>' + esc(g.target) + '</td></tr>'; }).join('') +
      '</tbody></table></div>' +
      '<div class="grid grid-3 mt-16">' + T.decisions.map(function (d) {
        var cls = d.tone === 'ok' ? 'fact-known' : d.tone === 'warn' ? 'fact-assume' : 'fact-risk';
        return '<div class="fact-box ' + cls + '"><h4>' + esc(d.name) + '</h4><p class="small">' + esc(d.criteria) + '</p></div>';
      }).join('') + '</div>' +
      '<div class="note note-risk mt-12"><span class="note-ico">' + ico('warn') + '</span><div>网站不能因为你勾选了大量任务就默认建议继续。决策必须基于验收证据。</div></div></div></section>';

    html += '<section class="section"><h2>第二年四个阶段</h2><div class="timeline">' +
      T.year2.map(function (q) {
        return '<div class="tl-item"><div class="tl-card"><h4><span class="tl-q">' + q.q + '</span>' + esc(q.name) + '</h4>' +
          '<p class="small mt-8">' + esc(q.detail) + '</p></div></div>';
      }).join('') + '</div>' +
      '<div class="note note-warn mt-12"><span class="note-ico">' + ico('pin') + '</span><div>' + esc(T.noPromise) + '</div></div></section>';
    return html;
  }

  /* ============ 页面：实验室成长 ============ */
  PAGES.lab = function () {
    var html = '<section class="section"><div class="card"><div class="card-head"><h2>入组前准备</h2>' +
      '<span class="sub">勾选你已经完成的项</span></div><div class="opt-list cols-2">' +
      EHW.lab.beforeJoin.map(function (x) {
        var on = !!state.labChecklist[x];
        return '<label class="check' + (on ? ' is-on' : '') + '"><input type="checkbox" data-action="toggle-check" data-store="labChecklist" data-key="' + esc(x) + '"' + (on ? ' checked' : '') + '>' +
          '<span class="check-main">' + esc(x) + '</span></label>';
      }).join('') + '</div></div></section>';

    html += '<section class="section"><div class="card"><div class="card-head"><h3>联系老师的话术</h3>' +
      '<span class="spacer"></span><button class="btn btn-secondary btn-sm" data-action="copy-script">复制话术</button></div>' +
      '<div class="note note-info" style="display:block"><p>' + esc(EHW.lab.script) + '</p></div>' +
      '<p class="small muted mt-8">按实际情况修改后再发送，不要直接照抄。</p></div></section>';

    html += '<section class="section"><h2>第一个月行动表</h2><div class="table-wrap"><table>' +
      '<thead><tr><th>时间</th><th>行动</th><th>验收</th><th style="width:80px">完成</th></tr></thead><tbody>' +
      EHW.lab.firstMonth.map(function (r, i) {
        var on = !!state.labMonth[i];
        return '<tr><td class="row-head">' + esc(r.week) + '</td><td>' + esc(r.action) + '</td><td>' + esc(r.accept) + '</td>' +
          '<td><input type="checkbox" data-action="lab-month" data-idx="' + i + '"' + (on ? ' checked' : '') + ' aria-label="标记完成"></td></tr>';
      }).join('') + '</tbody></table></div></section>';

    html += '<section class="section"><div class="card"><div class="card-head"><h2>实验室条件采集</h2>' +
      '<span class="sub">尚未确认的项目标成「待确认」，不能自动当作没有资源</span></div>' +
      '<div class="table-wrap"><table><thead><tr><th style="width:190px">条件</th><th style="width:150px">状态</th><th>具体说明</th></tr></thead><tbody>' +
      EHW.lab.conditionFields.map(function (f) {
        var c = state.labConditions[f.id] || { status: 'unknown', value: '' };
        return '<tr><td class="row-head">' + esc(f.name) + '</td>' +
          '<td><select data-action="lab-status" data-field="' + f.id + '">' +
          ['unknown', 'confirmed', 'unavailable'].map(function (s) {
            var label = { unknown: '待确认', confirmed: '已确认', unavailable: '不可用' }[s];
            return '<option value="' + s + '"' + (c.status === s ? ' selected' : '') + '>' + label + '</option>';
          }).join('') + '</select></td>' +
          '<td><input type="text" data-action="lab-value" data-field="' + f.id + '" value="' + esc(c.value || '') + '" placeholder="' + esc(f.hint) + '"></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="btn-row mt-16"><button class="btn btn-primary" data-action="save-lab">保存并更新路线</button>' +
      '<span class="small muted">保存后会根据已确认的平台替换硬件分支。</span></div>' +
      '<div class="note note-warn mt-12"><span class="note-ico">' + ico('warn') + '</span><div>安全培训未完成前不要操作设备；电流测量和电力电子实验必须经过指导人员审核。</div></div>' +
      '</div></section>';
    return html;
  };

  /* ============ 页面：我的进度 ============ */
  var LOG_FIELDS = ['日期', '实验目标', '硬件平台', '供电条件', '接线情况', '程序版本', '实验步骤', '结果', '问题', '原因假设', '下一步'];
  var REVIEW_FIELDS = ['本周完成了什么', '哪个知识点仍然不理解', '哪个实验结果最有价值', '遇到的最大问题', '下周最重要的三件事', '实际投入了多少小时', '是否需要调整学习路线'];

  PAGES.progress = function () {
    var ms = state.milestone;
    var msProject = ms.projectId ? EHW.projectById(ms.projectId) : null;
    var weekHours = state.timeLog.filter(function (t) { return t.week === weekKey(new Date()); })
      .reduce(function (s, t) { return s + Number(t.hours || 0); }, 0);
    var streak = calcStreak();
    var acceptedWeeks = progress.weeks.filter(function (w) { return w.accepted; });

    var html = '<section class="section"><div class="grid grid-4">' +
      stat('路线完成度', progress.percent + '%', progress.done + ' / ' + progress.total + ' 项任务') +
      stat('已通过能力验收', progress.done + ' 项', acceptedWeeks.length + ' 个周阶段验收') +
      stat('当前项目阶段', msProject ? '项目 ' + msProject.id : '未选择', stageName(ms.stage)) +
      stat('本周投入', weekHours + ' 小时', '连续记录 ' + streak + ' 周') +
      '</div>' +
      '<div class="note note-warn mt-12"><span class="note-ico">' + ico('wrench') + '</span><div>待解决问题：<strong>' + progress.blocked + ' 项</strong>。' +
      (progress.blocked ? '在任务详情里写清原因，路线调整时用得上。' : '目前没有阻塞任务。') + '</div></div></section>';

    /* 任务总览 */
    var filter = state.ui.progressFilter;
    var all = [];
    route.weeks.forEach(function (w) {
      if (w.state === 'skipped') return;
      w.tasks.forEach(function (t) { all.push({ task: t, week: w }); });
    });
    var list = all.filter(function (x) {
      var st = taskState(x.task.id).status;
      if (filter === 'all') return true;
      return st === filter;
    });
    html += '<section class="section"><div class="card"><div class="card-head"><h2>任务总览</h2>' +
      '<span class="spacer"></span><div class="filter-group">' +
      [['all', '全部'], ['not_started', '未开始'], ['in_progress', '进行中'], ['done', '已完成'], ['blocked', '遇到问题']].map(function (f) {
        return '<button class="chip" data-action="progress-filter" data-value="' + f[0] + '" aria-pressed="' + (filter === f[0]) + '">' + f[1] + '</button>';
      }).join('') + '</div></div>' +
      (list.length ? list.map(function (x) { return renderTask(x.task, { showWeek: x.week.id + ' · ' + x.week.week.title }); }).join('')
        : '<div class="empty">没有符合该状态的任务。</div>') +
      '</div></section>';

    /* 学习时间 */
    html += '<section class="section"><div class="card"><div class="card-head"><h3>学习时间记录</h3>' +
      '<span class="sub">按周记录，和计划时间对比</span></div>' +
      '<form data-form="time"><div class="grid grid-3">' +
        field('week', '周次', 'text', '如 2026-W49', weekKey(new Date())) +
        field('hours', '小时数', 'number', '如 3.5') +
        field('note', '备注', 'text', '做了什么') +
      '</div><div class="btn-row mt-12"><button class="btn btn-primary btn-sm" type="submit">添加记录</button></div></form>' +
      (state.timeLog.length ? '<div class="table-wrap mt-16"><table><thead><tr><th>周次</th><th>小时</th><th>备注</th><th></th></tr></thead><tbody>' +
        state.timeLog.slice().reverse().slice(0, 12).map(function (t) {
          return '<tr><td class="mono">' + esc(t.week) + '</td><td>' + esc(t.hours) + '</td><td>' + esc(t.note || '') + '</td>' +
            '<td><button class="btn btn-ghost btn-sm" data-action="del-time" data-id="' + t.id + '">删除</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="empty mt-16">还没有时间记录。</div>') +
      '</div></section>';

    /* 成果材料（AI 专题） */
    var evKeys = Object.keys(state.ai.evidence || {}).filter(function (k) { return (state.ai.evidence[k] || []).length; });
    if (evKeys.length || state.ai.enabled) {
      html += '<section class="section"><div class="card"><div class="card-head"><h3>成果材料</h3>' +
        '<span class="sub">来自「计算机与 AI 实践」的任务，写申报材料时直接取用</span></div>' +
        (evKeys.length ? evKeys.map(function (tid) {
          return '<div class="mb-12"><div class="strong small">' + esc(taskTitle(tid)) + '</div>' +
            '<ul class="small">' + state.ai.evidence[tid].map(function (e) {
              return '<li>' + esc(e.note || '') + (e.link ? ' <a href="' + esc(e.link) + '" target="_blank" rel="noopener noreferrer">打开链接 ↗</a>' : '') +
                ' <span class="tiny muted">' + fmtDate(e.at) + '</span></li>';
            }).join('') + '</ul></div>';
        }).join('') : '<div class="empty">还没有材料。在任务详情页的「验收」里可以保存结论和链接。</div>') +
        '<p class="small muted mt-8">实验日志在下面，两者一起构成项目材料。</p></div></section>';
    }

    /* 实验日志 */
    html += renderRecordSection('logs', '实验记录', LOG_FIELDS, state.logs,
      '记录真实发生的实验：做了什么、结果如何、哪里失败、下一步验证什么。');

    /* 每周复盘 */
    html += renderRecordSection('reviews', '每周复盘', REVIEW_FIELDS, state.reviews,
      '复盘不是总结口号，是找到下周真正要改的地方。');

    /* 阶段验收 */
    html += '<section class="section"><div class="card"><div class="card-head"><h3>阶段验收</h3>' +
      '<span class="sub">每个周阶段都可以提交一次验收记录</span></div>' +
      '<div class="table-wrap"><table><thead><tr><th>周次</th><th>主题</th><th>状态</th><th>说明</th><th></th></tr></thead><tbody>' +
      progress.weeks.filter(function (w) { return w.state !== 'skipped'; }).map(function (w) {
        var rec = state.weekAccept[w.id];
        return '<tr><td class="mono">' + esc(w.id) + '</td><td>' + esc(w.title) + '</td>' +
          '<td>' + (rec ? '<span class="badge badge-ok">已验收</span>' : '<span class="badge">未验收</span>') + '</td>' +
          '<td class="small">' + esc(rec ? rec.note || '' : '') + '</td>' +
          '<td><button class="btn btn-ghost btn-sm" data-action="submit-week-accept" data-week="' + w.id + '">' + (rec ? '修改' : '提交') + '</button></td></tr>';
      }).join('') + '</tbody></table></div></div></section>';

    /* 项目里程碑 */
    html += '<section class="section"><div class="card"><div class="card-head"><h3>项目里程碑</h3></div>' +
      '<div class="grid grid-2">' +
        '<label class="field"><span class="field-label">当前项目</span><select data-action="milestone-project">' +
          '<option value="">未选择</option>' +
          EHW.projects.map(function (p) {
            return '<option value="' + p.id + '"' + (ms.projectId === p.id ? ' selected' : '') + '>项目 ' + p.id + '：' + esc(p.name) + '</option>';
          }).join('') + '</select></label>' +
        '<div class="field"><span class="field-label">当前阶段</span><div class="filter-group">' +
          ['Q1', 'Q2', 'Q3', 'Q4', 'Y2Q1', 'Y2Q2', 'Y2Q3', 'Y2Q4'].map(function (s) {
            return '<button class="chip" data-action="set-stage" data-stage="' + s + '" aria-pressed="' + (ms.stage === s) + '">' + stageName(s) + '</button>';
          }).join('') + '</div></div>' +
      '</div>' +
      (msProject ? '<p class="small mt-12">第一年最小可行版本：' + esc(msProject.mvp) + '</p>' : '') +
      '</div></section>';

    /* 备份 */
    html += '<section class="section"><div class="card"><div class="card-head"><h3>数据备份</h3>' +
      '<span class="sub">数据保存在本机浏览器，清除浏览器数据可能导致进度丢失</span></div>' +
      '<div class="btn-row">' +
        '<button class="btn btn-primary" data-action="export-data">导出备份</button>' +
        '<button class="btn btn-secondary" data-action="import-data">导入备份</button>' +
        '<button class="btn btn-danger" data-action="clear-data">清空本地数据</button>' +
      '</div>' +
      '<input type="file" id="importFile" accept="application/json,.json" hidden>' +
      (S.storageAvailable() ? '' : '<div class="note note-risk mt-12"><span class="note-ico">' + ico('warn') + '</span><div>当前浏览器无法使用本地存储，刷新页面后进度会丢失。请及时导出备份。</div></div>') +
      '</div></section>';
    return html;
  };

  function stageName(s) {
    return { Q1: '第一年 Q1 基础与选题', Q2: '第一年 Q2 最小硬件', Q3: '第一年 Q3 算法与对照', Q4: '第一年 Q4 独立验证', Y2Q1: '第二年 Q1 工程化', Y2Q2: '第二年 Q2 团队与多场景', Y2Q3: '第二年 Q3 赛事专项', Y2Q4: '第二年 Q4 参赛与固化' }[s] || s;
  }

  function calcStreak() {
    var keys = {};
    state.timeLog.forEach(function (t) { keys[t.week] = true; });
    var d = new Date(), n = 0;
    for (var i = 0; i < 52; i++) {
      if (keys[weekKey(d)]) n++;
      else if (i > 0) break;
      d.setDate(d.getDate() - 7);
    }
    return n;
  }

  function renderRecordSection(kind, title, fields, list, hint) {
    var editing = state.ui.editing && state.ui.editing.kind === kind ? state.ui.editing : null;
    var editRec = editing ? list.find(function (r) { return r.id === editing.id; }) : null;
    return '<section class="section"><div class="card"><div class="card-head"><h3>' + esc(title) + '</h3>' +
      '<span class="sub">' + list.length + ' 条</span></div>' +
      '<p class="small muted mb-12">' + esc(hint) + '</p>' +
      '<form data-form="record" data-kind="' + kind + '"><div class="grid grid-2">' +
      fields.map(function (f, i) {
        var type = (f === '结果' || f === '实验步骤' || f === '问题' || f === '原因假设' || f === '本周完成了什么' || f === '下周最重要的三件事' || f === '遇到的最大问题') ? 'textarea' : 'text';
        var val = editRec ? (editRec[f] || '') : '';
        var input = type === 'textarea'
          ? '<textarea name="' + esc(f) + '" placeholder="填写' + esc(f) + '">' + esc(val) + '</textarea>'
          : '<input type="text" name="' + esc(f) + '" value="' + esc(val) + '" placeholder="填写' + esc(f) + '">';
        return '<label class="field"><span class="field-label">' + esc(f) + '</span>' + input + '</label>';
      }).join('') + '</div>' +
      '<div class="btn-row mt-12"><button class="btn btn-primary btn-sm" type="submit">' + (editing ? '保存修改' : '保存记录') + '</button>' +
      (editing ? '<button class="btn btn-ghost btn-sm" data-action="cancel-edit">取消编辑</button>' : '') + '</div></form>' +
      (list.length ? '<div class="stack mt-16">' + list.slice().reverse().slice(0, 10).map(function (r) {
        return '<details class="acc"><summary>' + esc(r['日期'] || r['实验目标'] || r['本周完成了什么'] || fmtDate(r.at)) +
          '<span class="sum-right">' + esc(r['硬件平台'] || r['实验目标'] || '') + '</span></summary>' +
          '<div class="acc-body"><div class="grid grid-2">' + fields.map(function (f) {
            return '<div class="small"><span class="muted">' + esc(f) + '：</span>' + esc(r[f] || '—') + '</div>';
          }).join('') + '</div>' +
          '<div class="btn-row mt-12"><button class="btn btn-ghost btn-sm" data-action="edit-record" data-kind="' + kind + '" data-id="' + r.id + '">编辑</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="del-record" data-kind="' + kind + '" data-id="' + r.id + '">删除</button></div></div></details>';
      }).join('') + '</div>' : '<div class="empty mt-16">还没有记录。做完一次实验就写一条。</div>') +
      '</div></section>';
  }

  /* ============ 页面：词典 ============ */
  PAGES.glossary = function () {
    var q = state.ui.glossaryQuery.trim().toLowerCase();
    var cat = state.ui.glossaryCat;
    var favOnly = state.ui.glossaryFavOnly;
    var understoodCount = Object.keys(state.understood).filter(function (k) { return state.understood[k]; }).length;

    var list = EHW.glossary.filter(function (t) {
      if (cat !== 'all' && t.cat !== cat) return false;
      if (favOnly && state.favorites.terms.indexOf(t.id) === -1) return false;
      if (q) {
        var hay = (t.term + ' ' + (t.alias || []).join(' ') + ' ' + t.plain + ' ' + t.analogy + ' ' + t.when).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var html = '<section class="section"><div class="card"><div class="card-head"><h2>新手词典</h2>' +
      '<span class="sub">已理解 ' + understoodCount + ' / ' + EHW.glossary.length + ' 个术语</span></div>' +
      '<div class="grid grid-2">' +
        '<label class="field"><span class="field-label">搜索术语或解释</span>' +
        '<input type="search" id="glossarySearch" value="' + esc(state.ui.glossaryQuery) + '" placeholder="例如：ADC、采样率、基线"></label>' +
        '<div class="field"><span class="field-label">按类别筛选</span><div class="filter-group">' +
        '<button class="chip" data-action="glossary-cat" data-cat="all" aria-pressed="' + (cat === 'all') + '">全部</button>' +
        EHW.glossaryCategories.map(function (c) {
          return '<button class="chip" data-action="glossary-cat" data-cat="' + c.id + '" aria-pressed="' + (cat === c.id) + '">' + esc(c.name) + '</button>';
        }).join('') + '</div></div>' +
      '</div>' +
      '<div class="filter-group mt-12"><span class="fg-label">显示</span>' +
        '<button class="chip" data-action="glossary-fav" aria-pressed="' + favOnly + '">只看收藏（' + state.favorites.terms.length + '）</button>' +
        (q || cat !== 'all' || favOnly ? '<button class="chip" data-action="glossary-clear">清除条件</button>' : '') +
      '</div></div></section>';

    html += '<section class="section"><div class="grid grid-2">' +
      (list.length ? list.map(function (t) {
        var catName = (EHW.glossaryCategories.find(function (c) { return c.id === t.cat; }) || {}).name || '';
        var fav = state.favorites.terms.indexOf(t.id) > -1;
        var got = !!state.understood[t.id];
        return '<article class="glossary-card">' +
          '<div class="gc-term">' + esc(t.term) +
            (t.alias && t.alias.length ? '<span class="tiny muted">（' + esc(t.alias.join(' / ')) + '）</span>' : '') +
            '<span class="badge" style="margin-left:auto">' + esc(catName) + '</span></div>' +
          '<div class="gc-plain">' + esc(t.plain) + '</div>' +
          '<div class="gc-line"><b>生活类比：</b>' + esc(t.analogy) + '</div>' +
          '<div class="gc-line"><b>什么时候会用：</b>' + esc(t.when) + '</div>' +
          '<div class="gc-foot">' +
            '<button class="btn btn-ghost btn-sm" data-action="fav-term" data-id="' + t.id + '">' + (fav ? '取消收藏' : '收藏') + '</button>' +
            '<button class="btn ' + (got ? 'btn-secondary' : 'btn-ghost') + ' btn-sm" data-action="understood-term" data-id="' + t.id + '">' + (got ? '✓ 我已理解' : '标记我已理解') + '</button>' +
            (t.related || []).map(function (w) {
              return '<button class="chip" data-action="go-week" data-week="' + w + '">' + w + ' 相关课程</button>';
            }).join('') +
          '</div></article>';
      }).join('') : '<div class="empty">没有匹配的术语。试试换个关键词或清除筛选。</div>') +
      '</div></section>';
    return html;
  };

  /* ============ 页面：资源库 ============ */
  function resourceItemHtml(it) {
    return '<article class="card"><div class="row mb-8">' +
      '<span class="badge">' + esc(it.type) + '</span>' +
      (it.official ? '<span class="badge badge-ok">官方</span>' : '<span class="badge badge-warn">非官方</span>') +
      '<span class="badge badge-brand">' + esc(it.stage) + '</span>' +
      (it.lang ? '<span class="badge">' + esc(it.lang) + '</span>' : '') + '</div>' +
      '<div class="strong">' + esc(it.name) + '</div>' +
      '<p class="small mt-8">' + esc(it.use) + '</p>' +
      (it.chapter ? '<p class="small mt-8"><span class="ct-label">指定章节</span>' + esc(it.chapter) + '</p>' : '') +
      (it.tool ? '<p class="small mt-8"><span class="ct-label">所用工具</span>' + esc(it.tool) + '</p>' : '') +
      (it.access ? '<p class="small mt-8"><span class="ct-label">访问条件</span>' + esc(it.access) + '</p>' : '') +
      (it.tasks && it.tasks.length ? '<div class="mt-8"><span class="tiny muted">对应任务：</span>' + it.tasks.map(function (t) {
        return t.indexOf('AI-') === 0
          ? '<button class="chip" data-action="ai-open-task" data-id="' + t + '">' + t + '</button> '
          : '<button class="chip" data-action="go-week" data-week="' + t + '">' + t + '</button> ';
      }).join('') + '</div>' : '') +
      (it.note ? '<div class="note note-info mt-8" style="padding:8px 12px"><span class="note-ico">' + ico('pin') + '</span><div class="tiny">' + esc(it.note) + '</div></div>' : '') +
      '<div class="row mt-12"><span class="tiny muted">最近核对：' + esc(it.checked) + '</span>' +
      (it.url ? '<a class="btn btn-secondary btn-sm" style="margin-left:auto" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">打开链接 ↗</a>'
        : '<span class="tiny muted" style="margin-left:auto">无固定链接，按实验室实际工具选择</span>') +
      '</div></article>';
  }

  function resourceMatches(it, q, lang) {
    if (lang && (it.lang || '').indexOf(lang) < 0) return false;
    if (!q) return true;
    var hay = [it.name, it.use, it.type, it.stage, it.chapter, it.tool, it.access, (it.tasks || []).join(' ')].join(' ').toLowerCase();
    return hay.indexOf(q.toLowerCase()) > -1;
  }

  PAGES.resources = function () {
    var q = (state.ui.resQuery || '').trim();
    var lang = state.ui.resLang || '';
    var langs = (EHW.resourceFilters && EHW.resourceFilters.langs) || [];
    var groups = EHW.resources.map(function (g) {
      var items = g.items.filter(function (it) { return resourceMatches(it, q, lang); });
      return { name: g.name, items: items };
    }).filter(function (g) { return g.items.length; });
    var total = groups.reduce(function (n, g) { return n + g.items.length; }, 0);

    var head = '<section class="section"><div class="card">' +
      '<div class="card-head"><h2>按需要查，不用一次看完</h2>' +
        '<span class="sub">每条都写清语言、工具、指定章节、访问条件和核验日</span></div>' +
      '<div class="filter-group mb-12"><span class="fg-label">语言</span>' +
        '<button class="chip" data-action="res-lang" data-lang="" aria-pressed="' + (!lang) + '">全部</button>' +
        langs.map(function (l) {
          return '<button class="chip" data-action="res-lang" data-lang="' + esc(l) + '" aria-pressed="' + (lang === l) + '">' + esc(l) + '</button>';
        }).join('') + '</div>' +
      '<label class="field"><span class="field-label">搜关键词（课程名、章节、任务 ID、工具）</span>' +
        '<input type="search" id="resSearch" value="' + esc(q) + '" placeholder="例如：串口 / W04 / AI-A-02B / Git"></label>' +
      '<p class="small muted mt-8">当前显示 ' + total + ' 条。' + (q || lang ? '清空筛选可看全部。' : '') + '</p>' +
      (q || lang ? '<div class="btn-row mt-8"><button class="btn btn-ghost btn-sm" data-action="res-clear">清空筛选</button></div>' : '') +
      '</div></section>';

    var body = groups.length
      ? groups.map(function (g) {
        return '<section class="section"><h2>' + esc(g.name) + '</h2>' +
          '<div class="grid grid-2">' + g.items.map(resourceItemHtml).join('') + '</div></section>';
      }).join('')
      : '<div class="empty">没有匹配的资源。换一个关键词，或清空语言筛选。</div>';

    return head + body +
      '<div class="note note-info"><span class="note-ico">' + ico('link') + '</span><div>外部链接在新窗口打开。外部资源不可用时，本页其余内容仍可阅读。赛事规则以官方发布为准。</div></div>';
  };

  /* ============ 弹窗 / 浮层 ============ */
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 2600);
  }

  function openModal(html) {
    var m = $('#modal');
    m.innerHTML = '<div class="modal-box">' + html + '</div>';
    m.hidden = false;
    var focusable = m.querySelector('textarea, input, button');
    if (focusable) focusable.focus();
  }
  function closeModal() {
    var m = $('#modal');
    m.hidden = true;
    m.innerHTML = '';
  }

  function showTerm(id, anchor) {
    var t = EHW.termById(id);
    if (!t) return;
    var pop = $('#termPop');
    var got = !!state.understood[t.id];
    var fav = state.favorites.terms.indexOf(t.id) > -1;
    pop.innerHTML = '<div class="tp-term">' + esc(t.term) +
      '<button class="btn btn-ghost btn-sm tp-close" data-action="close-term" aria-label="关闭">✕</button></div>' +
      '<div class="tp-plain">' + esc(t.plain) + '</div>' +
      '<div class="tp-line"><b>生活类比：</b>' + esc(t.analogy) + '</div>' +
      '<div class="tp-line"><b>什么时候会用：</b>' + esc(t.when) + '</div>' +
      '<div class="tp-foot">' +
        '<button class="btn btn-secondary btn-sm" data-action="understood-term" data-id="' + t.id + '">' + (got ? '✓ 我已理解' : '标记我已理解') + '</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="fav-term" data-id="' + t.id + '">' + (fav ? '取消收藏' : '收藏') + '</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="open-glossary">在词典中查看</button>' +
      '</div>';
    pop.hidden = false;
    var r = anchor.getBoundingClientRect();
    var w = pop.offsetWidth, h = pop.offsetHeight;
    var left = Math.min(Math.max(12, r.left), window.innerWidth - w - 12);
    var top = r.bottom + 8;
    if (top + h > window.innerHeight - 12) top = Math.max(12, r.top - h - 8);
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    pop.dataset.term = id;
  }
  function closeTerm() { $('#termPop').hidden = true; }

  /* ============ 交互：点击 ============ */
  var ACTIONS = {
    nav: function (el) {
      state.ui.page = el.dataset.page;
      state.ui.from = null;
      closeDrawer();
      S.save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'toggle-drawer': function () {
      var sb = $('#sidebar');
      var open = !sb.classList.contains('is-open');
      sb.classList.toggle('is-open', open);
      $('#backdrop').hidden = !open;
    },
    'close-drawer': closeDrawer,
    'set-hours': function (el) {
      var h = S.setRegularHours(Number(el.dataset.hours));
      render();
      if (!$('#modal').hidden) openSettings();
      toast('已按每周 ' + h + ' 小时重新生成路线，任务量已调整。');
    },
    'res-lang': function (el) {
      state.ui.resLang = el.dataset.lang || '';
      S.save();
      render();
    },
    'res-clear': function () {
      state.ui.resLang = '';
      state.ui.resQuery = '';
      S.save();
      render();
    },
    'open-settings': openSettings,    'close-modal': closeModal,

    term: function (el) { showTerm(el.dataset.term, el); },
    'close-term': closeTerm,
    'open-glossary': function () {
      closeTerm();
      state.ui.page = 'glossary';
      S.save();
      render();
    },

    'toggle-task': function (el) {
      var id = el.dataset.id, st = taskState(id);
      setTaskStatus(id, st.status === 'done' ? 'not_started' : 'done');
    },
    'set-status': function (el) { setTaskStatus(el.dataset.id, el.dataset.status); },
    'toggle-task-body': function (el) {
      var id = el.dataset.id;
      state.ui.openTasks[id] = !state.ui.openTasks[id];
      S.save();
      render();
    },
    'toggle-accept': function (el) {
      var id = el.dataset.id, i = Number(el.dataset.index);
      var st = state.taskStates[id] || (state.taskStates[id] = { status: 'not_started', checks: [], note: '' });
      st.checks = st.checks || [];
      st.checks[i] = el.checked;
      if (st.status === 'not_started' && el.checked) st.status = 'in_progress';
      S.save();
      render();
    },
    'save-blocked': function (el) {
      var id = el.dataset.id;
      var input = document.querySelector('[data-blocked-input="' + id + '"]');
      var st = state.taskStates[id] || (state.taskStates[id] = { status: 'blocked', checks: [], note: '' });
      st.note = input ? input.value.trim() : '';
      S.save();
      render();
      toast('已保存问题原因。');
    },

    'submit-week-accept': function (el) {
      var id = el.dataset.week;
      var w = weekOf(id);
      var rec = state.weekAccept[id];
      openModal('<h2>提交阶段验收：' + esc(id + ' · ' + (w ? w.week.title : '')) + '</h2>' +
        '<p class="modal-sub">验收任务：' + esc(w ? w.week.acceptance : '') + '</p>' +
        '<label class="field"><span class="field-label">验收结果说明（写下你实际做到了什么、还有什么没做到）</span>' +
        '<textarea id="acceptNote" placeholder="例如：三个任务都通过，串口回显连续发送 100 字节不丢；但中断部分还没做。">' + esc(rec ? rec.note || '' : '') + '</textarea></label>' +
        '<div class="modal-foot"><button class="btn btn-ghost" data-action="close-modal">取消</button>' +
        '<button class="btn btn-primary" data-action="save-week-accept" data-week="' + id + '">保存验收</button></div>');
    },
    'save-week-accept': function (el) {
      var id = el.dataset.week;
      var note = ($('#acceptNote') || {}).value || '';
      state.weekAccept[id] = { note: note.trim(), at: new Date().toISOString() };
      S.save();
      closeModal();
      render();
      toast('阶段验收已保存。');
    },

    'start-assess': function () {
      state.ui.draft = JSON.parse(JSON.stringify(state.profile));
      state.ui.wizStep = 0;
      state.ui.assessMode = 'wizard';
      state.ui.page = 'assessment';
      S.save();
      render();
    },
    /* ---------- 虚拟开发板（课程入口，保留旧草稿与旧验收） ---------- */
    'warm-level': function (el) {
      var lvl = Number(el.dataset.level);
      state.ui.warmLevel = lvl;
      if (state.ui.page === 'sim') {
        var les = EHW.simCourse.lessons.filter(function (l) { return l.warmLevel === lvl; })[0];
        if (les) state.ui.simId = les.id;
      }
      S.save();
      render(); /* 灯和监视器在模块变量里，重绘不清空 */
    },
    'sim-lesson': function (el) {
      var les = EHW.simLessonById(el.dataset.id);
      if (!les) return;
      state.ui.simId = les.id;
      state.ui.warmLevel = les.warmLevel;
      S.save();
      render();
    },
    'sim-run': function () { warmRun(); },
    'sim-clear': function () {
      warmToken++;
      warmMon = ['— 监视器已清空 —'];
      warmMonRender();
    },
    'sim-reset-code': function () {
      var lvl = Math.min(state.ui.warmLevel || 0, EHW.firstTask.levels.length - 1);
      state.warm.code[lvl] = EHW.firstTask.levels[lvl].code;
      S.save();
      var ta = $('#simCode');
      if (ta) ta.value = state.warm.code[lvl];
    },
    'sim-fill': function (el) {
      var lvl = Number(el.dataset.level);
      var ex = EHW.firstTask.levels[lvl] && EHW.firstTask.levels[lvl].extra;
      if (!ex) return;
      state.warm.code[lvl] = ex.code;
      S.save();
      var ta = $('#simCode');
      if (ta) ta.value = ex.code;
    },
    /* 预设：先用现成代码看现象，再让学生自己改（§4 SIM-2 / SIM-3） */
    'sim-preset': function (el) {
      var ms = Number(el.dataset.ms) || 500;
      var code = 'led(true);\nwait(' + ms + ');\nled(false);\nwait(' + ms + ');\nled(true);\nwait(' + ms + ');\nled(false);\nwait(' + ms + ');';
      var lvl = Math.min(state.ui.warmLevel || 0, EHW.firstTask.levels.length - 1);
      state.warm.code[lvl] = code;
      S.save();
      var ta = $('#simCode');
      if (ta) ta.value = code;
      warmRun();
    },
    'sim-send-preset': function () {
      var les = EHW.simLessonById(state.ui.simId);
      var text = (les && les.preset && les.preset.text) || 'hello, board!';
      var code = 'print("' + text + '");';
      var lvl = Math.min(state.ui.warmLevel || 0, EHW.firstTask.levels.length - 1);
      state.warm.code[lvl] = code;
      S.save();
      var ta = $('#simCode');
      if (ta) ta.value = code;
      warmRun();
    },
    'open-sim': function (el) {
      var les = EHW.simLessonById(el.dataset.id) || EHW.simCourse.lessons[0];
      state.ui.from = state.ui.page;
      state.ui.simId = les.id;
      state.ui.warmLevel = les.warmLevel;
      state.ui.page = 'sim';
      closeTerm();
      S.save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    /* ---------- 起点三问 ---------- */
    'start-open': function () {
      state.ui.assessMode = 'start';
      state.ui.startStep = 0;
      state.ui.page = 'assessment';
      S.save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'start-goto': function (el) { state.ui.startStep = Number(el.dataset.index); S.save(); render(); },
    'start-prev': function () { state.ui.startStep = Math.max(0, (state.ui.startStep || 0) - 1); S.save(); render(); },
    'start-next': function () {
      var steps = startSteps();
      state.ui.startStep = Math.min((state.ui.startStep || 0) + 1, steps.length - 1);
      S.save();
      render();
    },
    'start-skip': function (el) {
      /* 跳过 = 用这一问的默认值，不阻塞流程 */
      var steps = startSteps();
      var s = steps.filter(function (x) { return x.id === el.dataset.step; })[0];
      if (s && state.start[s.key] == null) {
        state.start[s.key] = s.defaultMap != null ? s.defaultMap : s.options[s.options.length - 1].id;
      }
      if ((state.ui.startStep || 0) < steps.length - 1) state.ui.startStep = (state.ui.startStep || 0) + 1;
      S.save();
      render();
    },
    'start-finish': function () {
      var rec = L.startRecommend({
        want: state.start.want, code: state.start.code, hours: state.start.hours,
        device: state.start.device, model: state.start.model
      });
      state.direction = rec.direction === 'unsure' ? null : rec.direction;
      /* 只改三问涉及的字段：实验室条件、兴趣、目标留给完整评估（§3 最后一条） */
      Object.keys(rec.profilePatch).forEach(function (k) { state.profile[k] = rec.profilePatch[k]; });
      if (rec.ai.enabled) {
        state.ai.enabled = true;
        state.ai.routes = rec.ai.routes;
        state.ai.mainRoute = rec.ai.mainRoute;
        state.ai.level = Object.assign({}, state.ai.level, rec.ai.level);
      }
      state.start.notes = rec.pending;
      state.start.done = true;
      state.ui.assessMode = 'result';
      S.setRegularHours(rec.hours);
      S.save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast('起点已生成。已完成的记录保持不变。');
    },
    'pick-direction': function (el) {
      var dir = el.dataset.id;
      state.direction = dir;
      state.start.want = dir;
      var rec = L.startRecommend({
        want: state.start.want, code: state.start.code, hours: state.start.hours,
        device: state.start.device, model: state.start.model
      });
      if (rec.ai.enabled && !state.ai.enabled) {
        state.ai.enabled = true;
        state.ai.routes = rec.ai.routes;
        state.ai.mainRoute = rec.ai.mainRoute;
        state.ai.level = Object.assign({}, state.ai.level, rec.ai.level);
      }
      state.start.notes = rec.pending;
      state.start.done = true;
      S.save();
      render();
      toast('已换到「' + (EHW.directions.filter(function (d) { return d.id === dir; })[0] || {}).name + '」。后续任务已重排，已完成记录保留。');
    },

    /* ---------- 导学 ---------- */
    'open-onboarding': function (el) {
      var o = EHW.onboardingById(el.dataset.id);
      if (!o) return;
      state.ui.from = state.ui.page;
      state.ui.onboardId = o.id;
      state.ui.page = 'onboarding';
      closeTerm();
      S.save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'ob-run': function (el) { obRun(el.dataset.id, el.dataset.act); },
    'ob-finish': function (el) {
      var o = EHW.onboardingById(el.dataset.id);
      if (!o || !obAllCorrect(o)) return;
      state.onboarding.done[o.id] = new Date().toISOString();
      if (obAdded(o.id)) {
        state.taskStates[o.id] = Object.assign({}, state.taskStates[o.id] || {}, { status: 'done' });
      }
      S.save();
      render();
      toast('已记录「已完成导学」。');
    },
    'ob-add-week': function (el) {
      var id = el.dataset.id;
      if (obAdded(id)) return;
      state.onboarding.added[id] = true;
      if (obDone(id)) {
        state.taskStates[id] = Object.assign({}, state.taskStates[id] || {}, { status: 'done' });
      }
      S.save();
      render();
      toast('已加入本周计划，会出现在首页和「我的进度」里。');
    },
    'go-back': function () {
      var from = state.ui.from;
      state.ui.from = null;
      state.ui.page = from && PAGE_META[from] ? from : 'dashboard';
      S.save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'cancel-assess': function () {
      state.ui.assessMode = 'result';
      state.ui.draft = null;
      if (!state.assessed) { state.ui.page = 'dashboard'; }
      S.save();
      render();
    },
    'wiz-goto': function (el) {
      state.ui.wizStep = Number(el.dataset.index);
      S.save();
      render();
    },
    'wiz-prev': function () { state.ui.wizStep = Math.max(0, state.ui.wizStep - 1); S.save(); render(); },
    'wiz-next': function () {
      if (!wizValid()) return;
      state.ui.wizStep = Math.min(EHW.assessmentSteps.length - 1, state.ui.wizStep + 1);
      S.save();
      render();
    },
    'wiz-finish': function () {
      if (!wizValid()) return;
      state.profile = JSON.parse(JSON.stringify(state.ui.draft));
      state.assessed = true;
      state.quickAssessed = false;
      state.ui.assessMode = 'result';
      state.ui.draft = null;
      state.branchOverride = null;
      S.save();
      render();
      toast('路线已生成。已完成的任务记录保持不变。');
    },
    'reset-recommend': function () {
      S.resetRecommendations();
      state.ui.draft = null;
      state.ui.assessMode = 'result';
      state.assessed = true;
      S.save();
      render();
      toast('已恢复默认建议，已完成记录保留。');
    },

    'set-branch': function (el) {
      state.branchOverride = el.dataset.branch;
      S.save();
      render();
      toast('已切换到' + EHW.branches[el.dataset.branch].name + '。');
    },
    'open-lesson': function (el) {
      state.ui.lessonId = el.dataset.lesson;
      state.ui.page = 'lesson';
      S.save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'set-toolchain': function (el) {
      state.ui.toolchain = el.dataset.tc;
      S.save();
      render();
    },
    'download-sample-csv': function (el) {
      var L1 = EHW.lessons[el.dataset.lesson];
      if (!L1 || !L1.sampleCsv) return;
      var blob = new Blob(['\uFEFF' + L1.sampleCsv.rows.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = L1.sampleCsv.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
      toast('示例 CSV 已下载，用表格工具打开就能画曲线。');
    },
    'scroll-to': function (el) {
      var t = document.getElementById(el.dataset.target);
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    'ai-enable': function (el) {
      state.ai.enabled = true;
      if (!state.ai.routes.length) state.ai.routes = ['A'];
      if (!state.ai.mainRoute) state.ai.mainRoute = 'A';
      S.save();
      render();
      if (el.dataset.withAbility) {
        var a = document.getElementById('aiAbility');
        if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      toast('专题已启用，首页会显示合并后的本周计划。');
    },
    'ai-ability-finish': function () {
      var missing = EHW.ai.abilityCheck.filter(function (q) { return !q.multi && !state.ai.ability[q.id]; });
      if (missing.length) { toast('还有 ' + missing.length + ' 项没选：' + missing.map(function (q) { return q.name; }).join('、')); return; }
      state.ai.abilityDone = true;
      state.ai.abilitySkipped = false;
      S.save();
      render();
      toast('能力检查已完成，路线起点已按你的情况调整。');
    },
    'ai-skip-ability': function () {
      state.ai.abilitySkipped = true;
      state.ai.abilityDone = false;
      S.save();
      render();
      toast('已按零基础起步，随时可以回来补做能力检查。');
    },
    'ai-redo-ability': function () {
      state.ai.ability = {};
      state.ai.abilitySkipped = false;
      state.ai.abilityDone = false;
      S.save();
      render();
      var a = document.getElementById('aiAbility');
      if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    'ai-cond': function (el) {
      state.ai.conds[el.dataset.value] = el.checked;
      S.save();
      render();
    },
    'ai-toggle-route': function (el) {
      var rid = el.dataset.route;
      var i = state.ai.routes.indexOf(rid);
      if (i > -1) {
        state.ai.routes.splice(i, 1);
        if (state.ai.mainRoute === rid) state.ai.mainRoute = state.ai.routes[0] || null;
      } else {
        state.ai.routes.push(rid);
        if (!state.ai.mainRoute) state.ai.mainRoute = rid;
      }
      state.ai.enabled = true;
      S.save();
      render();
    },
    'ai-set-main': function (el) {
      state.ai.mainRoute = el.dataset.route;
      S.save();
      render();
      toast('已设为主路线，优先排它的任务。');
    },
    'ai-open-task': function (el) {
      state.ui.aiTaskId = el.dataset.id;
      state.ui.page = 'aiTask';
      S.save();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'ai-week-hours': function (el) {
      var v = el.value.trim();
      var key = weekKey(new Date());
      if (v === '') delete state.ai.weekOverride;
      else state.ai.weekOverride = { weekKey: key, hours: Math.max(0, Number(v) || 0) };
      S.save();
      render();
    },
    'ai-regular-hours': function (el) {
      var v = Number(el.value);
      if (isNaN(v) || v < 0) return;
      S.setRegularHours(v);
      render();
    },
    'ai-del-deadline': function (el) {
      state.ai.deadlines = state.ai.deadlines.filter(function (d) { return d.id !== el.dataset.id; });
      S.save();
      render();
    },
    'ai-del-evidence': function (el) {
      var list = state.ai.evidence[el.dataset.task] || [];
      state.ai.evidence[el.dataset.task] = list.filter(function (e) { return e.id !== el.dataset.id; });
      S.save();
      render();
    },
    'auto-branch': function () {
      state.branchOverride = null;
      S.save();
      render();
      toast('已恢复自动选择。');
    },
    'toggle-week': function (el) {
      var id = el.dataset.week;
      var isOpen = state.ui.openWeeks[id] || progress.currentWeekId === id;
      state.ui.openWeeks[id] = !isOpen;
      S.save();
      render();
    },
    'expand-all': function () {
      route.weeks.forEach(function (w) { state.ui.openWeeks[w.id] = true; });
      S.save(); render();
    },
    'collapse-all': function () {
      state.ui.openWeeks = {};
      route.weeks.forEach(function (w) { state.ui.openWeeks[w.id] = false; });
      S.save(); render();
    },
    'go-week': function (el) {
      var id = el.dataset.week;
      closeTerm();
      state.ui.page = 'learning';
      state.ui.openWeeks[id] = true;
      S.save();
      render();
      var target = document.getElementById('week-' + id);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },

    'toggle-filter': function (el) {
      var g = el.dataset.group, v = el.dataset.value;
      var cur = state.ui.filters[g] || [];
      if (typeof v === 'string' && /^\d$/.test(v)) v = Number(v);
      var i = cur.indexOf(v);
      if (i > -1) cur.splice(i, 1); else cur.push(v);
      state.ui.filters[g] = cur;
      S.save(); render();
    },
    'toggle-independent': function () {
      state.ui.filters.independent = !state.ui.filters.independent;
      S.save(); render();
    },
    'clear-filters': function () {
      state.ui.filters = {};
      S.save(); render();
    },
    'open-project': function (el) {
      state.ui.detailId = el.dataset.id;
      state.ui.page = 'projectDetail';
      S.save(); render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'fav-project': function (el) {
      toggleIn(state.favorites.projects, el.dataset.id);
      S.save(); render();
    },
    'toggle-compare': function (el) {
      var id = el.dataset.id;
      if (state.compare.indexOf(id) > -1) {
        state.compare = state.compare.filter(function (x) { return x !== id; });
      } else {
        if (state.compare.length >= 3) { toast('最多同时比较 3 个项目。'); return; }
        state.compare.push(id);
      }
      S.save(); render();
    },
    'clear-compare': function () { state.compare = []; S.save(); render(); },
    'set-milestone': function (el) {
      state.milestone.projectId = el.dataset.id;
      S.save(); render();
      toast('已设为当前项目。');
    },
    'gate-check': function (el) {
      state.milestone.gates[el.dataset.dim] = el.checked;
      S.save(); render();
    },

    'comp-tab': function (el) { state.ui.compTab = el.dataset.tab; S.save(); render(); },
    'toggle-check': function (el) {
      var store = el.dataset.store, key = el.dataset.key;
      if (store === 'labChecklist') {
        state.labChecklist[key] = el.checked;
      } else {
        state.contest[store] = state.contest[store] || {};
        state.contest[store][key] = el.checked;
      }
      S.save(); render();
    },
    'module-level': function (el) {
      state.contest.modules[el.dataset.module] = Number(el.dataset.level);
      S.save(); render();
    },
    'timer-start': function () {
      if (timer.running) return;
      timer.running = true;
      timer.startedAt = Date.now() - timer.elapsed;
      timer.tick = setInterval(function () {
        timer.elapsed = Date.now() - timer.startedAt;
        var d = $('#timerDisplay');
        if (d) d.textContent = timerText(timer.elapsed);
      }, 500);
      render();
    },
    'timer-pause': function () {
      if (!timer.running) return;
      clearInterval(timer.tick);
      timer.running = false;
      timer.elapsed = Date.now() - timer.startedAt;
      render();
    },
    'timer-reset': function () {
      clearInterval(timer.tick);
      timer.running = false;
      timer.elapsed = 0;
      render();
    },
    'edit-record': function (el) {
      state.ui.editing = { kind: el.dataset.kind, id: el.dataset.id };
      S.save(); render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'cancel-edit': function () { state.ui.editing = null; S.save(); render(); },
    'del-record': function (el) {
      var kind = el.dataset.kind, id = el.dataset.id;
      var list = kind === 'logs' ? state.logs : kind === 'reviews' ? state.reviews : state.contest[kind];
      var next = list.filter(function (r) { return r.id !== id; });
      if (kind === 'logs') state.logs = next;
      else if (kind === 'reviews') state.reviews = next;
      else state.contest[kind] = next;
      S.save(); render();
      toast('已删除。');
    },

    'copy-script': function () {
      var text = EHW.lab.script;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('话术已复制到剪贴板。'); },
          function () { fallbackCopy(text); });
      } else fallbackCopy(text);
    },
    'lab-month': function (el) {
      state.labMonth[el.dataset.idx] = el.checked;
      S.save(); render();
    },
    'save-lab': function () {
      syncLabToProfile();
      S.save();
      render();
      toast('实验室条件已保存，路线已更新。');
    },

    'progress-filter': function (el) { state.ui.progressFilter = el.dataset.value; S.save(); render(); },
    'del-time': function (el) {
      state.timeLog = state.timeLog.filter(function (t) { return t.id !== el.dataset.id; });
      S.save(); render();
    },
    'set-stage': function (el) { state.milestone.stage = el.dataset.stage; S.save(); render(); },

    'export-data': function () {
      var blob = new Blob([S.exportJSON()], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'embedded-growth-backup-' + today() + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
      toast('备份已导出。');
    },
    'import-data': function () {
      var input = $('#importFile');
      if (!input) {
        input = document.createElement('input');
        input.type = 'file';
        input.id = 'importFile';
        input.accept = 'application/json,.json';
        input.hidden = true;
        document.body.appendChild(input);
      }
      input.click();
    },
    'clear-data': function () {
      openModal('<h2>清空本地数据？</h2>' +
        '<p class="modal-sub">这会删除评估结果、任务状态、实验记录和复盘，且无法撤销。建议先导出备份。</p>' +
        '<div class="modal-foot"><button class="btn btn-ghost" data-action="close-modal">取消</button>' +
        '<button class="btn btn-danger" data-action="confirm-clear">确认清空</button></div>');
    },
    'confirm-clear': function () {
      S.reset();
      closeModal();
      render();
      toast('本地数据已清空。');
    },

    'glossary-cat': function (el) { state.ui.glossaryCat = el.dataset.cat; S.save(); render(); },
    'glossary-fav': function () { state.ui.glossaryFavOnly = !state.ui.glossaryFavOnly; S.save(); render(); },
    'glossary-clear': function () {
      state.ui.glossaryCat = 'all';
      state.ui.glossaryFavOnly = false;
      state.ui.glossaryQuery = '';
      S.save(); render();
    },
    'fav-term': function (el) {
      toggleIn(state.favorites.terms, el.dataset.id);
      S.save();
      var pop = $('#termPop');
      if (!pop.hidden && pop.dataset.term === el.dataset.id) showTerm(el.dataset.id, pop);
      render();
    },
    'understood-term': function (el) {
      var id = el.dataset.id;
      state.understood[id] = !state.understood[id];
      S.save();
      render();
      toast(state.understood[id] ? '已标记为理解。' : '已取消标记。');
    }
  };

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast('话术已复制。'); } catch (e) { toast('复制失败，请手动选中复制。'); }
    document.body.removeChild(ta);
  }

  function toggleIn(arr, v) {
    var i = arr.indexOf(v);
    if (i > -1) arr.splice(i, 1); else arr.push(v);
  }

  function setTaskStatus(id, status) {
    var st = state.taskStates[id] || (state.taskStates[id] = { status: 'not_started', checks: [], note: '' });
    st.status = status;
    st.updatedAt = new Date().toISOString();
    if (status === 'blocked') state.ui.openTasks[id] = true;
    S.save();
    render();
    var msg = { done: '任务已完成，进度已更新。', blocked: '已标记为遇到问题，请填写原因。', in_progress: '已标记为进行中。', not_started: '已重置为未开始。' }[status];
    if (msg) toast(msg);
  }

  function closeDrawer() {
    $('#sidebar').classList.remove('is-open');
    $('#backdrop').hidden = true;
  }

  function wizValid() {
    var d = state.ui.draft;
    if (!d) return true;
    if (!d.interests || !d.interests.length) { toast('请至少选择一个兴趣方向。'); return false; }
    if (d.interests.indexOf(d.primaryInterest) === -1) d.primaryInterest = d.interests[0];
    if (!d.goals || !d.goals.length) { toast('请至少选择一个目标。'); return false; }
    return true;
  }

  function syncLabToProfile() {
    var c = state.labConditions;
    var r = [];
    var plat = c.platform && c.platform.status === 'confirmed' ? (c.platform.value || '') : '';
    if (/stm32/i.test(plat)) r.push('stm32');
    if (/esp32/i.test(plat)) r.push('esp32');
    ['sensors', 'instruments', 'vision', 'power'].forEach(function (k) {
      if (c[k] && c[k].status === 'confirmed') r.push(k);
    });
    if (r.length === 0) r.push('unknown');
    if (L.has(state.profile.labResources, 'no_access')) r.push('no_access');
    state.profile.labResources = r;
  }

  function openSettings() {
    var p = state.profile;
    openModal('<h2>设置</h2><p class="modal-sub">所有数据保存在本机浏览器，不上传服务器。</p>' +
      '<div class="stack">' +
        '<div class="field"><span class="field-label">每周投入时间</span><div class="seg">' +
        [6, 8, 10].map(function (h) {
          return '<button data-action="set-hours" data-hours="' + h + '" aria-pressed="' + (Number(p.weeklyHours) === h) + '">' + h + ' 小时</button>';
        }).join('') + '</div></div>' +
        '<div class="small muted">版本：' + VERSION + '　基础：' + esc(route.levelText) + '　平台分支：' + esc(EHW.branches[route.branch.id].name) + '</div>' +
        '<div class="note note-warn"><span class="note-ico">' + ico('warn') + '</span><div>清除浏览器数据、换浏览器或使用隐私模式可能导致进度丢失，请定期导出备份。</div></div>' +
        '<div class="btn-row">' +
          '<button class="btn btn-secondary btn-sm" data-action="export-data">导出备份</button>' +
          '<button class="btn btn-secondary btn-sm" data-action="import-data">导入备份</button>' +
          '<button class="btn btn-ghost btn-sm" data-action="reset-recommend">恢复默认建议</button>' +
          '<button class="btn btn-danger btn-sm" data-action="clear-data">清空本地数据</button>' +
        '</div>' +
      '</div>' +
      '<div class="modal-foot"><button class="btn btn-primary" data-action="close-modal">完成</button></div>');
  }

  /* ============ 事件绑定 ============ */
  document.addEventListener('click', function (e) {
    state = S.get(); // 导入备份 / 清空数据后状态对象会被替换，这里统一重新同步
    var el = e.target.closest('[data-action]');
    if (!el) {
      if (!e.target.closest('#termPop')) closeTerm();
      if (e.target.id === 'modal') closeModal();
      if (e.target.id === 'backdrop') closeDrawer();
      return;
    }
    var fn = ACTIONS[el.dataset.action];
    if (fn) {
      if (el.tagName === 'INPUT' && el.type === 'checkbox') return; // 交给 change
      e.preventDefault();
      fn(el, e);
    }
  });

  document.addEventListener('change', function (e) {
    state = S.get();
    var el = e.target;
    var action = el.dataset.action;
    if (!action) return;
    if (action === 'wiz-pick') {
      var step = el.dataset.step;
      var v = el.dataset.value;
      if (step === 'weeklyHours') v = Number(v);
      state.ui.draft[step] = v;
      S.save(); render();
    } else if (action === 'wiz-multi') {
      var st = el.dataset.step, val = el.dataset.value;
      var arr = state.ui.draft[st] || [];
      if (el.checked && arr.indexOf(val) === -1) arr.push(val);
      if (!el.checked) arr = arr.filter(function (x) { return x !== val; });
      state.ui.draft[st] = arr;
      if (st === 'interests' && arr.indexOf(state.ui.draft.primaryInterest) === -1) {
        state.ui.draft.primaryInterest = arr[0] || '';
      }
      S.save(); render();
    } else if (action === 'wiz-primary') {
      state.ui.draft.primaryInterest = el.dataset.value;
      S.save(); render();
    } else if (action === 'start-pick') {
      state.start[el.dataset.key] = el.dataset.key === 'hours' ? Number(el.dataset.value) : el.dataset.value;
      /* 选完「想先试试什么」后，追问会跟着方向变；切回第 1 问时清掉不匹配的追问答案 */
      if (el.dataset.key === 'want') {
        var fu = EHW.startFollowups[el.dataset.value];
        if (!fu) { delete state.start.device; delete state.start.model; }
      }
      S.save(); render();
    } else if (action === 'ob-answer') {
      state.onboarding.answers[el.dataset.id] = state.onboarding.answers[el.dataset.id] || {};
      state.onboarding.answers[el.dataset.id][el.dataset.q] = el.dataset.value;
      S.save(); render();
    } else if (action === 'ai-ability') {
      var qid = el.dataset.q;
      state.ai.ability[qid] = el.dataset.value;
      /* 能力检查按维度映射到路线起点：编程可以跳级，接口或项目能力从基础起步 */
      EHW.ai.routes.forEach(function (r) {
        var ranks = (r.levelFrom || []).map(function (id) {
          var qq = EHW.ai.abilityCheck.filter(function (x) { return x.id === id; })[0];
          var opt = qq && qq.options.filter(function (o) { return o.id === state.ai.ability[id]; })[0];
          return LEVEL_RANK[opt ? opt.level : 'zero'];
        });
        var lowest = ranks.length ? Math.min.apply(null, ranks) : 0;
        state.ai.level[r.id] = Object.keys(LEVEL_RANK).filter(function (k) { return LEVEL_RANK[k] === lowest; })[0];
      });
      var codeOpt = EHW.ai.abilityCheck[0].options.filter(function (o) { return o.id === state.ai.ability['ab-code']; })[0];
      state.ai.abilityLevel = codeOpt ? codeOpt.level : 'zero';
      S.save(); render();
    } else if (action === 'lab-status') {
      var f = el.dataset.field;
      state.labConditions[f] = state.labConditions[f] || { status: 'unknown', value: '' };
      state.labConditions[f].status = el.value;
      S.save();
    } else if (action === 'lab-value') {
      var f2 = el.dataset.field;
      state.labConditions[f2] = state.labConditions[f2] || { status: 'unknown', value: '' };
      state.labConditions[f2].value = el.value;
      S.save();
    } else if (action === 'milestone-project') {
      state.milestone.projectId = el.value;
      S.save(); render();
    } else if (ACTIONS[action]) {
      ACTIONS[action](el, e);
    }
  });

  document.addEventListener('input', function (e) {
    state = S.get();
    var el = e.target;
    if (el.id === 'glossarySearch') {
      state.ui.glossaryQuery = el.value;
      var pos = el.selectionStart;
      S.save();
      render();
      var next = $('#glossarySearch');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    } else if (el.id === 'troubleSearch') {      /* 排错索引：只重绘结果区，避免输入框失焦 */
      state.ui.troubleQuery = el.value;
      S.save();
      var box = $('#troubleResults');
      if (box) box.innerHTML = renderTroubleResults(el.value);
    } else if (el.dataset.action === 'lab-value') {
      var f = el.dataset.field;
      state.labConditions[f] = state.labConditions[f] || { status: 'unknown', value: '' };
      state.labConditions[f].value = el.value;
      S.save();
    } else if (el.id === 'simCode') {
      /* 热身练习：代码随打随存，不重绘（避免光标丢失、运行结果被清掉） */
      var wl = Math.min(state.ui.warmLevel || 0, EHW.firstTask.levels.length - 1);
      state.warm.code[wl] = el.value;
      S.save();
    } else if (el.id === 'resSearch') {
      /* 资源库搜索：只重绘结果区，避免输入框失焦 */
      state.ui.resQuery = el.value;
      S.save();
      var pos2 = el.selectionStart;
      render();
      var next2 = $('#resSearch');
      if (next2) { next2.focus(); next2.setSelectionRange(pos2, pos2); }
    } else if (el.dataset.action === 'start-hours') {
      var hv = Number(el.value);
      if (el.value !== '' && !isNaN(hv)) {
        state.start.hours = Math.max(1, Math.min(20, hv));
        S.save();
      }
    }
  });

  document.addEventListener('submit', function (e) {
    state = S.get();
    var form = e.target;
    if (!form.dataset || !form.dataset.form) return;
    e.preventDefault();
    var data = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (el.name) data[el.name] = el.value.trim();
    });
    var kind = form.dataset.kind;
    if (form.dataset.form === 'training') {
      if (!data.topic) { toast('请填写训练题目。'); return; }
      state.contest.trainings.push({
        id: uid(), at: new Date().toISOString(), topic: data.topic,
        duration: timerText(timer.elapsed), result: data.result || '', lost: data.lost || ''
      });
      toast('训练记录已保存。');
    } else if (form.dataset.form === 'time') {
      var h = Number(data.hours);
      if (!data.week || !h || h <= 0) { toast('请填写周次和有效小时数。'); return; }
      state.timeLog.push({ id: uid(), week: data.week, hours: h, note: data.note || '' });
      toast('时间记录已保存。');
    } else if (form.dataset.form === 'deadline') {
      if (!data.label || !data.date) { toast('请填写名称和截止日期。'); return; }
      var reqSel = form.elements.required;
      var reqIds = reqSel ? Array.prototype.filter.call(reqSel.options, function (o) { return o.selected; }).map(function (o) { return o.value; }) : [];
      state.ai.deadlines.push({
        id: uid(), label: data.label, date: data.date,
        verified: data.verified === '1', required: reqIds, scope: 'official'
      });
      toast('截止日期已添加，必需成果会优先排期。');
    } else if (form.dataset.form === 'evidence') {
      var tid = form.dataset.task;
      if (!data.note && !data.link) { toast('请填写结论或材料链接。'); return; }
      state.ai.evidence[tid] = state.ai.evidence[tid] || [];
      state.ai.evidence[tid].push({ id: uid(), at: new Date().toISOString(), note: data.note || '', link: data.link || '' });
      toast('材料已保存。');
    } else if (form.dataset.form === 'record') {
      var list = kind === 'logs' ? state.logs : kind === 'reviews' ? state.reviews : state.contest[kind];
      var editing = state.ui.editing && state.ui.editing.kind === kind ? state.ui.editing : null;
      var hasValue = Object.keys(data).some(function (k) { return data[k]; });
      if (!hasValue) { toast('请至少填写一项内容。'); return; }
      if (editing) {
        var target = list.find(function (r) { return r.id === editing.id; });
        if (target) Object.keys(data).forEach(function (k) { target[k] = data[k]; });
        state.ui.editing = null;
        toast('修改已保存。');
      } else {
        data.id = uid();
        data.at = new Date().toISOString();
        list.push(data);
        toast('记录已保存。');
      }
    }
    S.save();
    render();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeTerm();
      if (!$('#modal').hidden) closeModal();
      closeDrawer();
    }
    if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('week-head')) {
      e.target.click();
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target.id === 'importFile') {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var res = S.importJSON(String(reader.result || ''));
        render();
        toast(res.message);
      };
      reader.onerror = function () { toast('读取文件失败，请重试。'); };
      reader.readAsText(file);
      e.target.value = '';
    }
  });

  window.addEventListener('hashchange', function () {
    var page = window.location.hash.replace('#', '');
    if (PAGE_META[page] && page !== state.ui.page) {
      state.ui.page = page;
      S.save();
      render();
    }
  });

  /* ============ 启动 ============ */
  function init() {
    state = S.load();
    ensureUi();
    var hashPage = window.location.hash.replace('#', '');
    if (PAGE_META[hashPage]) state.ui.page = hashPage;
    render();
  }

  EHW.app = { render: render, toast: toast };
  init();
})();
