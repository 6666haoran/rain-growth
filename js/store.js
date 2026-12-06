/* 本地存储与备份（对应 18.1）
   第一版不做账号系统，全部数据保存在浏览器 LocalStorage。 */
window.EHW = window.EHW || {};

(function () {
  var KEY = 'ehw-growth-v1';

  function defaults() {
    return {
      version: 1,
      profile: JSON.parse(JSON.stringify(EHW.defaultProfile)),
      assessed: false,
      quickAssessed: false,
      branchOverride: null,
      taskStates: {},
      weekAccept: {},
      logs: [],
      reviews: [],
      timeLog: [],
      favorites: { projects: [], terms: [] },
      compare: [],
      understood: {},
      labChecklist: {},
      labMonth: {},
      labConditions: {},
      contest: {
        questionCheck: {},
        evidenceGaps: {},
        maturity: {},
        modules: {},
        trainings: [],
        interviews: [],
        competitors: [],
        costs: [],
        trials: []
      },
      milestone: { projectId: '', stage: 'Q1' },
      /* 计算机与 AI 实践专题（改版设计 §8：保留现有本地键，历史任务 ID 与旧备份照常读取） */
      ai: {
        enabled: false,
        routes: [],
        mainRoute: null,
        ability: {},
        abilitySkipped: false,
        abilityDone: false,
        abilityLevel: null,
        conds: {},
        level: {},
        regularHours: null,
        weekOverride: {},
        deadlines: [],
        evidence: {}
      },
      /* 首项任务 WARM-01：三关里用户写的代码（改错后刷新也不丢） */
      warm: { code: ['', '', ''] },
      ui: { page: 'dashboard', hoursView: null, branchView: null, detailId: 'A', filters: {}, warmLevel: 0 }
    };
  }

  var state = null;

  function merge(base, patch) {
    Object.keys(patch || {}).forEach(function (k) {
      var v = patch[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
        merge(base[k], v);
      } else {
        base[k] = v;
      }
    });
    return base;
  }

  var store = {
    load: function () {
      var d = defaults();
      try {
        var raw = window.localStorage.getItem(KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') merge(d, parsed);
        }
      } catch (e) {
        console.warn('读取本地数据失败，已使用默认数据：', e);
      }
      state = d;
      return state;
    },
    get: function () {
      if (!state) store.load();
      return state;
    },
    save: function () {
      try {
        window.localStorage.setItem(KEY, JSON.stringify(state));
        return true;
      } catch (e) {
        console.warn('保存失败：', e);
        return false;
      }
    },
    update: function (fn) {
      var s = store.get();
      fn(s);
      store.save();
      return s;
    },
    reset: function () {
      state = defaults();
      store.save();
      return state;
    },
    resetRecommendations: function () {
      var s = store.get();
      s.profile = JSON.parse(JSON.stringify(EHW.defaultProfile));
      s.branchOverride = null;
      s.quickAssessed = false;
      s.ui.hoursView = null;
      s.ui.branchView = null;
      s.ai = Object.assign({}, s.ai, { regularHours: null, weekOverride: {} });
      store.save();
      return s;
    },
    exportJSON: function () {
      return JSON.stringify(store.get(), null, 2);
    },
    importJSON: function (text) {
      var parsed;
      try {
        parsed = JSON.parse(text);
      } catch (e) {
        return { ok: false, message: '文件不是有效的 JSON，无法导入。' };
      }
      if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
        return { ok: false, message: '文件缺少 profile 字段，可能不是本站的备份。' };
      }
      state = merge(defaults(), parsed);
      store.save();
      return { ok: true, message: '导入成功，已恢复 ' + Object.keys(state.taskStates).length + ' 条任务记录。' };
    },
    storageAvailable: function () {
      try {
        var k = '__ehw_test__';
        window.localStorage.setItem(k, '1');
        window.localStorage.removeItem(k);
        return true;
      } catch (e) {
        return false;
      }
    }
  };

  EHW.store = store;
})();
