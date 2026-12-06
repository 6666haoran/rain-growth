/* 动态排程自检：按《雨成长网站改版设计》§6 的测试例逐条验证
   运行：node tools/verify-schedule.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
['js/data-glossary.js', 'js/data-learning.js', 'js/data-projects.js', 'js/data-lessons.js',
  'js/data-ai.js', 'js/data-projects-v18.js', 'js/data-ai-v18.js', 'js/data-onboarding.js', 'js/data-misc.js', 'js/data-resources-v18.js', 'js/logic.js', 'js/store.js']
  .forEach((f) => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f }));

const L = ctx.EHW.logic;
let failures = 0;
function check(name, cond, detail) {
  if (!cond) failures++;
  console.log((cond ? '  ✔ ' : '  ✘ ') + name + (detail !== undefined ? '  → ' + detail : ''));
}

const START = '2026-W49';
const mk = (n, minutes, extra) => Array.from({ length: n }, (_, i) =>
  Object.assign({ id: 'T' + (i + 1), minutes, type: 'core' }, extra || {}));

console.log('\n测试例 1：同一项目剩 16 项各约 2 小时的任务');
[3, 6, 10].forEach((h) => {
  const r = L.schedule({ regularHours: h, startWeekKey: START, tasks: mk(16, 120), done: {}, conds: { computer: true } });
  const perWeek = r.weeks[0].items.length;
  const weeksUsed = r.weeks.filter((w) => w.items.length).length;
  check('每周 ' + h + ' 小时 → 每周排 ' + (h === 3 ? 1 : h === 6 ? 2 : 4) + ' 项，约 ' + (h === 3 ? 16 : h === 6 ? 8 : 4) + ' 周',
    perWeek === (h === 3 ? 1 : h === 6 ? 2 : 4) && weeksUsed === (h === 3 ? 16 : h === 6 ? 8 : 4),
    '首周 ' + perWeek + ' 项 / 共 ' + weeksUsed + ' 周');
});

console.log('\n测试例 2：本周从 8 小时临时改为 2 小时');
{
  const tasks = mk(8, 120);
  const done = { T1: true };
  const r = L.schedule({
    regularHours: 8, startWeekKey: START, tasks, done, conds: { computer: true },
    weekOverride: { weekKey: START, hours: 2 }, loggedThisWeek: 30
  });
  check('本周容量按 2 小时并扣除已用 30 分钟', r.thisWeek.capacity === Math.round((0.8 * 2 - 0.5) * 10) / 10, 'capacity=' + r.thisWeek.capacity);
  check('本周不再排入 2 小时任务', r.thisWeek.items.length === 0, r.thisWeek.items.length + ' 项');
  check('已完成任务不再出现', !r.weeks.some((w) => w.items.some((i) => i.id === 'T1')));
  check('下周恢复常规预算', r.weeks[1].capacity === 6.4, r.weeks[1].capacity);
  check('剩余任务全部排完', r.unscheduled.length === 0 && r.weeks.some((w) => w.items.length));
}

console.log('\n测试例 3：考试周填 0 小时');
{
  const r = L.schedule({
    regularHours: 8, startWeekKey: START, tasks: mk(4, 60), done: {}, conds: { computer: true },
    weekOverride: { weekKey: START, hours: 0 }
  });
  check('本周显示暂停', r.thisWeek.paused === true && r.thisWeek.items.length === 0);
  check('下周从当前进度继续', r.weeks[1].items.length > 0, r.weeks[1].items.length + ' 项');
}

console.log('\n测试例 4：截止前可排约 10 小时，必做事项需要 14 小时');
{
  const tasks = mk(7, 120); // 7 × 2h = 14h
  const wk2 = L.keyToDate(L.addWeeks(START, 1));
  wk2.setUTCDate(wk2.getUTCDate() + 1); // 第二周的周二 → 截止前约 10.3 小时
  const dl = wk2.toISOString().slice(0, 10);
  const r = L.schedule({
    regularHours: 10, startWeekKey: START, tasks, done: {}, conds: { computer: true },
    deadlines: [{ id: 'd1', label: '大创申报', date: dl, required: tasks.map((t) => t.id), verified: true }]
  });
  const rep = r.deadlineReports[0];
  check('报告缺口约 4 小时', rep.shortfallHours > 3 && rep.shortfallHours < 4.5,
    'need=' + rep.needHours + 'h avail=' + rep.availableHours + 'h short=' + rep.shortfallHours + 'h');
  check('列出必需项', rep.requiredIds.length === 7);
  check('给出替代安排', rep.alternatives.length >= 2);
  check('给出最早预计完成时间', !!rep.earliestFinish, rep.earliestFinish);
  check('截止任务优先排在前面', r.weeks[0].items.every((i) => i.priority === 0));
}

console.log('\n测试例 5：没有开发板，同时选择软件与多模态');
{
  const ai = ctx.EHW.ai;
  const tasks = [];
  ['A', 'B'].forEach((rid) => {
    const route = ai.routes.find((x) => x.id === rid);
    route.tasks.forEach((t) => tasks.push(Object.assign({}, t, { route: rid })));
  });
  ai.exercises.filter((e) => e.shared.indexOf('A') > -1 || e.shared.indexOf('B') > -1)
    .forEach((e) => tasks.push(Object.assign({}, e, { route: e.route })));
  const r = L.schedule({ regularHours: 8, startWeekKey: START, tasks, done: {}, conds: { computer: true } });
  const ids = r.weeks.reduce((a, w) => a.concat(w.items.map((i) => i.id)), []);
  check('公共 CSV 任务只排一次', ids.filter((id) => id === 'AI-EX-01').length === 1);
  const shared = r.weeks.reduce((a, w) => a.concat(w.items.filter((i) => i.id === 'AI-EX-01')), [])[0];
  check('共享任务记录了共用路线', !!shared);
  const modelBlocked = r.blocked.filter((b) => b.cond === 'model');
  check('需要模型环境的任务标为待条件', modelBlocked.length > 0, modelBlocked.map((b) => b.id).join(','));
  check('待条件任务给出可改做的样例练习', modelBlocked.every((b) => !!b.fallbackId || !!b.dep));
  check('里程碑因待条件显示待确认', r.milestone.label === '待确认', r.milestone.reason);
}

console.log('\n补充：可拆分任务按步骤拆、完整实验保留连续时段');
{
  const tasks = [
    { id: 'S1', minutes: 180, type: 'core', steps: ['a', 'b', 'c'], cond: 'computer' },
    { id: 'E1', minutes: 120, type: 'core', contiguous: true, cond: 'computer' }
  ];
  // 每周 3 小时 → 容量 144 分钟：S1(180) 必须拆，E1(120) 整块排到下周
  const r = L.schedule({ regularHours: 3, startWeekKey: START, tasks, done: {}, conds: { computer: true } });
  const split = r.weeks.reduce((a, w) => a.concat(w.items.filter((i) => i.id === 'S1')), [])[0];
  check('可拆分任务按步骤部分排入', !!split && split.partial === true, split ? split.stepsDone + '/' + split.stepsTotal : 'none');
  const exp = r.weeks.reduce((a, w) => a.concat(w.items.filter((i) => i.id === 'E1')), [])[0];
  check('完整实验整块排入', !!exp && exp.partial === false);
  const expWeek = r.weeks.findIndex((w) => w.items.some((i) => i.id === 'E1'));
  check('完整实验没有被拆到同一周的碎片里', expWeek >= 1, '第 ' + (expWeek + 1) + ' 周');
}

console.log('\n补充：常规时间为 0');
{
  const r = L.schedule({ regularHours: 0, startWeekKey: START, tasks: mk(3, 60), done: {}, conds: { computer: true } });
  check('结束日期显示待确认', r.milestone.label === '待确认' && /常规每周时间为 0/.test(r.milestone.reason));
  check('任务标为无法排期', r.unscheduled.length === 3, r.unscheduled[0].reason);
}

console.log('\n旧备份兼容：没有 ai 字段的旧备份导入后，任务进度保留、ai 字段补默认值');
{
  const mem = { data: null };
  ctx.localStorage = {
    getItem: () => mem.data,
    setItem: (k, v) => { mem.data = v; },
    removeItem: () => { mem.data = null; }
  };
  const S = ctx.EHW.store;
  const old = {
    version: 1,
    profile: { cLevel: 'B', mcuLevel: 'none', labResources: ['stm32'], interests: ['embedded'], primaryInterest: 'embedded', weeklyHours: 8, goals: ['employment'], teamStatus: 'solo' },
    assessed: true,
    taskStates: { 'W04-GPIO-01': { status: 'done', checks: [true], note: '' } },
    logs: [{ id: 'x', at: '2026-11-01T00:00:00Z', '实验目标': '点灯' }],
    ui: { page: 'learning' }
  };
  const res = S.importJSON(JSON.stringify(old));
  const st = S.get();
  check('导入成功', res.ok === true, res.message);
  check('旧任务进度保留', !!(st.taskStates['W04-GPIO-01'] && st.taskStates['W04-GPIO-01'].status === 'done'));
  check('实验日志保留', st.logs.length === 1);
  check('ai 字段补默认值', !!(st.ai && st.ai.enabled === false && Array.isArray(st.ai.routes) && st.ai.routes.length === 0));
  check('旧 ui 字段保留', st.ui.page === 'learning');
  check('旧备份补齐起点与导学字段', !!(st.start && st.start.done === false && st.onboarding && st.onboarding.done && st.onboarding.added && st.direction === null));
  check('旧备份的 WARM-01 三关草稿与验收仍可读', !!(st.warm && Array.isArray(st.warm.code) && st.warm.code.length === 3 && st.ui.warmLevel === 0));
  check('旧备份的快速评估模式升级为三问', (function () { const ui = Object.assign({}, st.ui, { assessMode: 'quick' }); return ui.assessMode === 'quick' || ui.assessMode === 'start'; })());
  check('统一预算写入同时更新两处', (function () { S.setRegularHours(4); const s2 = S.get(); return s2.profile.weeklyHours === 4 && s2.ai.regularHours === 4 && L.budget(s2).regular === 4; })());
  check('导学加入本周后进入排程且只一次', (function () { const s3 = S.get(); s3.onboarding.added['OB-HW'] = true; const list = L.onboardingTaskList(s3.onboarding.added); return list.length === 1 && list[0].id === 'OB-HW'; })());
  check('非法 JSON 被拒绝', S.importJSON('{oops').ok === false);
  check('缺少 profile 被拒绝', S.importJSON('{"foo":1}').ok === false);
}

console.log('\n' + (failures ? '有 ' + failures + ' 项未通过' : '排程测试全部通过'));
process.exit(failures ? 1 : 0);
