/* 内容完整性自检：课程、项目、路线数据的引用一致性与必填字段
   运行：node tools/verify-content.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
['js/data-glossary.js', 'js/data-learning.js', 'js/data-projects.js', 'js/data-lessons.js',
  'js/data-lessons-extra.js', 'js/data-ai.js', 'js/data-ai-extra.js', 'js/data-misc.js', 'js/logic.js']
  .forEach((f) => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f }));

const EHW = ctx.EHW;
let failures = 0;
function check(name, cond, detail) {
  if (!cond) failures++;
  console.log((cond ? '  ✔ ' : '  ✘ ') + name + (detail !== undefined ? '  → ' + detail : ''));
}

/* ---------- 跟做课 ---------- */
console.log('\n跟做课（W04–W08）');
const lessonIds = Object.keys(EHW.lessons);
check('五节课都在', lessonIds.length === 5 && ['W04', 'W05', 'W06', 'W07', 'W08'].every((id) => lessonIds.includes(id)), lessonIds.join(','));
const taskIds = new Set();
EHW.weeks.forEach((w) => w.tasks.forEach((t) => taskIds.add(t.id)));
lessonIds.forEach((id) => {
  const L = EHW.lessons[id];
  const need = ['title', 'outcome', 'gear', 'minutesText', 'boardCheck', 'video', 'expected', 'triage', 'taskIds'];
  const missing = need.filter((k) => !L[k] || (Array.isArray(L[k]) && !L[k].length));
  check(id + ' 必填字段齐全', missing.length === 0, missing.join(','));
  check(id + ' 双工具链步骤齐全', !!(L.toolchains && L.toolchains.spl && L.toolchains.hal && L.toolchains.spl.steps.length >= 5 && L.toolchains.hal.steps.length >= 5));
  const badTasks = L.taskIds.filter((t) => !taskIds.has(t));
  check(id + ' 引用的任务 ID 都存在于周计划', badTasks.length === 0, badTasks.join(','));
  check(id + ' 排错分组都有条目', L.triage.every((g) => g.title && g.items.length >= 2));
});
check('W08 带示例 CSV', !!(EHW.lessons.W08.sampleCsv && EHW.lessons.W08.sampleCsv.rows.length >= 10));
check('W08 指向项目 A', EHW.lessons.W08.nextProject === 'A');
check('courseMap 五周都标记为跟做课', EHW.courseMap.every((c) => c.lesson === true));

/* ---------- 选修实验 ---------- */
console.log('\n选修实验（批次 3）');
check('三个选修', EHW.electives.length === 3, EHW.electives.map((e) => e.id).join(','));
EHW.electives.forEach((e) => {
  check(e.id + ' 字段齐全', ['title', 'outcome', 'gear', 'steps', 'expected', 'triage', 'acceptance'].every((k) => e[k] && (!Array.isArray(e[k]) || e[k].length)));
  const bad = (e.relatedTaskIds || []).filter((t) => !taskIds.has(t));
  check(e.id + ' 关联任务 ID 存在', bad.length === 0, bad.join(','));
});
const idx = EHW.troubleshootingIndex();
check('排错总索引有内容', idx.length >= 15, idx.length + ' 组');
check('排错索引每组都有条目', idx.every((g) => g.items && g.items.length));

/* ---------- AI 路线 ---------- */
console.log('\nAI 路线（批次 2 / 3）');
const ai = EHW.ai;
const allTaskIds = new Set();
ai.routes.forEach((r) => r.tasks.forEach((t) => allTaskIds.add(t.id)));
/* 起点任务和项目首任务可以是短练习，所以已知 ID 集合要把练习也算进去 */
const knownIds = new Set(allTaskIds);
ai.exercises.forEach((e) => knownIds.add(e.id));
check('任务 ID 全局唯一', allTaskIds.size === ai.routes.reduce((n, r) => n + r.tasks.length, 0));
ai.routes.forEach((r) => {
  const need = ['id', 'name', 'want', 'firstOutcome', 'startCond', 'stages', 'startByLevel', 'levelFrom', 'tasks'];
  const missing = need.filter((k) => !r[k]);
  check('路线 ' + r.id + ' 必填字段齐全', missing.length === 0, missing.join(','));
  check('路线 ' + r.id + ' 起点任务存在', ['zero', 'script', 'app'].every((lv) => knownIds.has(r.startByLevel[lv])), JSON.stringify(r.startByLevel));
  const badDeps = [];
  r.tasks.forEach((t) => (t.deps || []).forEach((d) => { if (!allTaskIds.has(d)) badDeps.push(t.id + '→' + d); }));
  check('路线 ' + r.id + ' 依赖都指向存在的任务', badDeps.length === 0, badDeps.join(','));
  const badFb = [];
  r.tasks.forEach((t) => { if (t.fallbackId && !allTaskIds.has(t.fallbackId)) badFb.push(t.id + '→' + t.fallbackId); });
  check('路线 ' + r.id + ' 替代练习都存在', badFb.length === 0, badFb.join(','));
  const badLv = r.tasks.filter((t) => !['zero', 'script', 'app'].includes(t.level)).map((t) => t.id);
  check('路线 ' + r.id + ' 任务等级合法', badLv.length === 0, badLv.join(','));
  const abIds = ai.abilityCheck.map((q) => q.id);
  check('路线 ' + r.id + ' levelFrom 指向存在的能力项', r.levelFrom.every((id) => abIds.includes(id)), r.levelFrom.join(','));
  check('路线 ' + r.id + ' 每个任务都有验收标准', r.tasks.every((t) => t.acceptance && t.acceptance.length));
});
check('A/B/C 三条路线已补全（每条 ≥ 8 项）', ['A', 'B', 'C'].every((id) => ai.routes.find((r) => r.id === id).tasks.length >= 8),
  ['A', 'B', 'C'].map((id) => id + ':' + ai.routes.find((r) => r.id === id).tasks.length).join(' '));
check('D/E 已补全为完整路线', ai.routes.filter((r) => r.id === 'D' || r.id === 'E').every((r) => r.entryOnly === false && r.tasks.length >= 6),
  ['D', 'E'].map((id) => id + ':' + ai.routes.find((r) => r.id === id).tasks.length).join(' '));
check('三条短练习都在且共享路线存在', ai.exercises.length === 3 && ai.exercises.every((e) => e.shared.every((s) => ai.routes.some((r) => r.id === s))));
check('短练习引用的下一步存在', ai.exercises.every((e) => knownIds.has(e.next)), ai.exercises.map((e) => e.id + '→' + e.next).join(' '));

/* ---------- 首项任务 WARM-01（虚拟开发板） ---------- */
console.log('\n首项任务 WARM-01（虚拟开发板三关）');
const ft = EHW.firstTask;
check('三关齐全且字段完整', Array.isArray(ft.levels) && ft.levels.length === 3 &&
  ft.levels.every((l) => l.name && l.task && l.code && l.expected && l.why && l.check),
  ft.levels ? ft.levels.map((l) => l.name).join(' / ') : '无');
ft.levels.forEach((l) => {
  const r = EHW.logic.warmParse(l.code);
  check('关卡代码可解析：' + l.name, r.ok, r.ok ? '' : '第 ' + r.line + ' 行：' + r.msg);
});
const l2 = ft.levels.find((l) => l.extra);
check('选做循环代码可解析', !!l2 && EHW.logic.warmParse(l2.extra.code).ok);
/* 新生最容易踩的坑：每一个都必须被拒绝，并给出修法 */
const badCases = [
  ['led（true）;', '全角括号'],
  ['led(True);', '大小写'],
  ['wait(abc);', 'wait 非数字'],
  ['print(hello);', 'print 缺引号'],
  ['repeat(2) {\n  led(true);', 'repeat 未闭合'],
  ['}', '多余的 }'],
  ['', '空程序'],
  ['跳舞吧', '完全不认识的指令']
];
badCases.forEach(([code, why]) => {
  const r = EHW.logic.warmParse(code);
  check('拒绝坏程序：' + why, !r.ok && r.msg.length > 4, r.ok ? '竟然解析通过了' : r.msg.slice(0, 18));
});
const okCases = [
  ['led(true)', '末尾分号可省'],
  ['led(true); led(false);', '一行多条'],
  ['print("温度 25.5;正常");', '引号里的分号与中文'],
  ['led(true); // 打开灯', '注释'],
  ['repeat(3) {\n  print("hi");\n  wait(100);\n}', '嵌套在循环里的语句']
];
okCases.forEach(([code, why]) => {
  const r = EHW.logic.warmParse(code);
  check('接受好程序：' + why, r.ok, r.ok ? '' : '第 ' + r.line + ' 行：' + r.msg);
});

/* ---------- 项目 / 大创 / 团队 ---------- */
console.log('\n项目与大创');
check('四个软件项目都有最小方案步骤', ai.projects.every((p) => p.mvpSteps && p.mvpSteps.length >= 3));
check('项目第一项任务存在', ai.projects.every((p) => knownIds.has(p.firstTask)), ai.projects.map((p) => p.id + '→' + p.firstTask).join(' '));
check('大创示例字段齐全', ['title', 'question', 'steps', 'roles', 'link', 'evidence'].every((k) => ai.dachuangExample && ai.dachuangExample[k]));
check('大创示例指向存在的项目', ai.projects.some((p) => p.id === ai.dachuangExample.link));
check('团队分工与材料清单存在', ai.teamRoles.length === 3 && ai.teamMaterials.length >= 4);
check('可穿戴实验存在且指向项目', !!ai.wearable && ai.projects.some((p) => p.id === ai.wearable.link));

/* ---------- 排程仍可用 ---------- */
console.log('\n排程（用真实数据跑一遍）');
const tasks = [];
['A', 'B', 'C', 'D', 'E'].forEach((rid) => {
  const r = ai.routes.find((x) => x.id === rid);
  r.tasks.forEach((t) => tasks.push(Object.assign({}, t, { route: rid })));
});
ai.exercises.forEach((e) => tasks.push(Object.assign({}, e, { route: e.route })));
const s = EHW.logic.schedule({ regularHours: 8, startWeekKey: '2026-W49', tasks, done: {}, conds: { computer: true, model: true, team: true } });
check('排程能跑通', s.weeks.length > 0 && s.weeks.some((w) => w.items.length), s.weeks.length + ' 周');
check('共享 CSV 任务只排一次', s.weeks.reduce((n, w) => n + w.items.filter((i) => i.id === 'AI-EX-01').length, 0) === 1);
check('没有任务被漏排', s.unscheduled.length === 0, s.unscheduled.map((u) => u.id).join(','));

console.log('\n' + (failures ? '有 ' + failures + ' 项未通过' : '内容完整性全部通过'));
process.exit(failures ? 1 : 0);
