/* 计算机与 AI 实践 · v1.8 课程关节修正（改版清单 §11.3 / §11.4）
   任务 ID 保持稳定；这里只做依赖重排、补前置任务和少量内容校正。
   依赖：需在 data-ai.js、data-ai-extra.js 之后加载。 */
window.EHW = window.EHW || {};

(function () {
  /* 只在 AI 专题数据已加载时生效（部分自检只加载硬件路线数据） */
  if (!EHW.ai || !Array.isArray(EHW.ai.routes)) return;
  function route(id) { return (EHW.ai.routes || []).filter(function (r) { return r.id === id; })[0]; }
  function task(r, id) { return r ? r.tasks.filter(function (t) { return t.id === id; })[0] : null; }
  function insertBefore(r, beforeId, t) {
    if (task(r, t.id)) return;
    var i = r.tasks.findIndex(function (x) { return x.id === beforeId; });
    if (i < 0) r.tasks.push(t); else r.tasks.splice(i, 0, t);
  }
  function setDeps(r, id, deps) { var t = task(r, id); if (t) t.deps = deps; }

  /* ---------- A 软件：在数据库之前先做一个能打开、能反馈的页面（§11.3） ---------- */
  var A = route('A');
  if (A) {
    insertBefore(A, 'AI-A-03', {
      id: 'AI-A-02B', stage: '接口和网页',
      title: '用 HTML 和少量 JavaScript 显示一份固定数据并切换阈值',
      minutes: 50, deps: ['AI-A-02'], cond: 'computer', type: 'core', level: 'script',
      steps: [
        '写一个页面，把 5 条固定读数显示成表格',
        '加一个阈值输入框，用少量 JavaScript 重新判断',
        '把超过阈值的行标出来',
        '分别指出页面里「输入、处理、结果」是哪三段'
      ],
      acceptance: ['页面能打开并显示数据', '改阈值后超限的行会跟着变', '能指出输入 / 处理 / 结果三部分'],
      project: '实验数据看板'
    });
    /* 页面练习在前，数据库与接口在后：顺序按清单 §11.3 */
    setDeps(A, 'AI-A-03', ['AI-A-02B']);
    var aNote = task(A, 'AI-A-02B');
    if (aNote) aNote.note = '这一步不碰数据库和后端：先做出一个能打开、能反馈的页面。';
  }

  /* ---------- B 多模态：先人工校对 → 第一次调用 → 扩充人工样本 → 逐项对比 → 查误读（§11.3） ---------- */
  var B = route('B');
  if (B) {
    setDeps(B, 'AI-B-05', ['AI-B-02']);   /* 扩充有人工答案的样本，放在第一次模型调用之后 */
    setDeps(B, 'AI-B-06', ['AI-B-05']);   /* 逐项对比需要先有扩充后的人工答案 */
    setDeps(B, 'AI-B-03', ['AI-B-06']);   /* 查「自信读错」放在对比之后 */
    var b02 = task(B, 'AI-B-02');
    if (b02 && !b02.fallbackId) b02.fallbackId = 'AI-B-05';
    var b03 = task(B, 'AI-B-03');
    if (b03) b03.fallbackId = 'AI-B-05';
    var b05 = task(B, 'AI-B-05');
    if (b05) b05.offline = true;
  }

  /* ---------- C 智能体：先定义查询输入与可引用的结果，再写本地只读工具（§11.3） ---------- */
  var C = route('C');
  if (C) {
    insertBefore(C, 'AI-C-02', {
      id: 'AI-C-01B', stage: '查手册',
      title: '定义查询输入和可引用的结果格式',
      minutes: 25, deps: ['AI-C-01'], cond: 'computer', type: 'core', level: 'zero',
      steps: [
        '写清一个查询要带哪些信息（板型、现象、已做过的检查）',
        '约定结果必须包含：原文段落、出处、能否支持结论',
        '用 2 个问题试写一遍'
      ],
      acceptance: ['查询输入有明确字段', '结果格式里必须有原文与出处', '两个例子都能照格式写出来'],
      project: '实验图文排错助手'
    });
    setDeps(C, 'AI-C-02', ['AI-C-01B']);
  }

  /* ---------- D 模型原理：先划分测试集，再做正式比较，避免相互依赖（§11.4） ---------- */
  var D = route('D');
  if (D) {
    var d01 = task(D, 'AI-D-01'), d02 = task(D, 'AI-D-02'),
        d03 = task(D, 'AI-D-03'), d04 = task(D, 'AI-D-04'), d05 = task(D, 'AI-D-05');
    if (d03 && d04 && d05) {
      /* D-04 接在两个准备任务之后；D-03 的正式比较依赖 D-04；D-05 用正式比较结果做错例分析 */
      d04.deps = ['AI-D-01', 'AI-D-02'];
      d03.deps = ['AI-D-04'];
      d05.deps = ['AI-D-03'];
      /* 展示顺序跟着依赖走：D-01、D-02、D-04、D-03、D-05… */
      var order = ['AI-D-01', 'AI-D-02', 'AI-D-04', 'AI-D-03', 'AI-D-05', 'AI-D-06', 'AI-D-07'];
      D.tasks.sort(function (x, y) {
        var ix = order.indexOf(x.id), iy = order.indexOf(y.id);
        return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy);
      });
      d04.stage = '数据划分';
      d03.stage = '正式比较';
      d05.stage = '错误分析';
      D.startByLevel = { zero: 'AI-D-01', script: 'AI-D-04', app: 'AI-D-05' };
    }
  }

  /* ---------- E 算法竞赛：图搜索与动态规划各自补前置（§11.4） ---------- */
  var E = route('E');
  if (E) {
    insertBefore(E, 'AI-E-05', {
      id: 'AI-E-G1', stage: '搜索、图、动态规划',
      title: '图表示与队列入门',
      minutes: 45, deps: ['AI-E-03'], cond: 'computer', type: 'core', level: 'script',
      steps: [
        '用邻接表把 5 个点、6 条边存下来',
        '写一个队列并按顺序取出元素',
        '用「访问过」标记避免重复入队',
        '手工跑一遍 3 个点的遍历顺序'
      ],
      acceptance: ['邻接表能正确存取', '队列先进先出', '遍历不会重复访问'],
      project: '校园路线查询'
    });
    insertBefore(E, 'AI-E-07', {
      id: 'AI-E-P1', stage: '搜索、图、动态规划',
      title: '递推、状态与小例题',
      minutes: 50, deps: ['AI-E-04'], cond: 'computer', type: 'core', level: 'script',
      steps: [
        '用前缀和的例子写出「状态」和「转移」',
        '先写记忆化搜索，再改成递推',
        '用 3 个小例题验证两种写法一致'
      ],
      acceptance: ['能说清状态含义', '两种写法结果一致', '小例题都跑通'],
      project: '校园路线查询'
    });
    setDeps(E, 'AI-E-05', ['AI-E-G1']);   /* 图搜索改接图表示与队列入门，不再接前缀和 */
    setDeps(E, 'AI-E-07', ['AI-E-P1']);   /* 动态规划改接递推与状态，不再接带权最短路 */
    var e08 = task(E, 'AI-E-08');
    if (e08) {
      e08.steps = [
        '按目标题组读取已掌握的题型，选一组题（不按数量硬凑）',
        '连续做 3 道题，限时 2 小时',
        '记录每题用时和是否做出',
        '复盘卡住的点，把错题记进材料'
      ];
      e08.acceptance = ['题组是按已掌握题型选的', '有 3 题的用时记录', '有复盘结论'];
    }
  }

  /* ---------- 离线样例说明（§11.3：B、C 未启用模型时先交人工判断） ---------- */
  EHW.ai.offlineNote = {
    B: '未启用模型时，先提交人工判断与标注（AI-B-01 / AI-B-05）；获得模型环境后用同一批输入补实际调用证据。',
    C: '未启用模型时，先提交引用与本地查询结果（AI-C-01 / AI-C-01B / AI-C-02）；获得模型环境后用同一批问题补实际调用证据。'
  };
})();
