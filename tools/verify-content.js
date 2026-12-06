/* 内容完整性自检：课程、项目、路线数据的引用一致性与必填字段
   运行：node tools/verify-content.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
['js/data-glossary.js', 'js/data-learning.js', 'js/data-projects.js', 'js/data-lessons.js',
  'js/data-lessons-extra.js', 'js/data-ai.js', 'js/data-ai-extra.js', 'js/data-projects-v18.js', 'js/data-ai-v18.js', 'js/data-onboarding.js', 'js/data-misc.js', 'js/data-resources-v18.js', 'js/logic.js']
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

/* ---------- 首访导学与方向卡（v1.8 §2–§4） ---------- */
console.log('\n首访导学与方向卡');
check('三张方向卡字段齐全', EHW.directions.length === 3 &&
  EHW.directions.every((d) => d.id && d.name && d.sample && d.plain && d.onboarding && d.action && d.minutes && d.needs),
  EHW.directions.map((d) => d.name).join(' / '));
check('方向卡指向存在的导学', EHW.directions.every((d) => !!EHW.onboardingById(d.onboarding)));
check('三节导学字段完整', EHW.onboarding.length === 3 &&
  EHW.onboarding.every((o) => o.id && o.name && o.scene && o.observe && o.questions.length >= 2 && o.done && o.next.length && o.sampleNote),
  EHW.onboarding.map((o) => o.id).join(','));
check('每问有且仅有一个正确答案', EHW.onboarding.every((o) => o.questions.every((q) => q.options.filter((x) => x.ok).length === 1)));
check('三个方向各有导学', ['hardware', 'software', 'ai'].every((dir) => EHW.onboarding.some((o) => o.direction === dir)));
check('导学后续入口都指向存在的内容', EHW.onboarding.every((o) => o.next.every((n) =>
  (n.sim && EHW.simLessonById(n.sim)) || (n.task && EHW.aiTask(n.task)) || (n.lesson && EHW.lessons[n.lesson]) ||
  (n.week && EHW.weekById(n.week)) || n.aiRoute)));
check('三问齐全且第一问含「还不清楚」', EHW.startSteps.length === 3 && EHW.startSteps[0].options.some((o) => o.id === 'unsure'));
check('三问都有跳过默认值', EHW.startSteps.every((s) => s.defaultMap !== undefined));
check('时间可选 2/4/6 或自填', EHW.startSteps[2].options.map((o) => o.id).join() === '2,4,6' && EHW.startSteps[2].allowCustom === true);
check('三问第一问写入的字段与推荐函数一致', EHW.startSteps[0].key === 'want');
check('三问字段名与推荐函数一致', EHW.startSteps.map((s) => s.key).join() === 'want,code,hours');
check('推荐下一步都是导学，并给跳过导学的次级入口', ['hardware','software','ai'].every((w) => { const r = EHW.logic.startRecommend({ want: w, code: 'none', hours: 6, device: 'none' }); return r.next.onboarding && r.alt && (r.alt.task || r.alt.lesson || r.alt.week || r.alt.sim); }));
check('有基础 + 有板 → 次级入口直达 W04', EHW.logic.startRecommend({ want: 'hardware', code: 'solo', hours: 6, device: 'board' }).alt.lesson === 'W04');
check('任意每周小时数都有时间分配与规则（2/4/6/8/10/12/自填）', [2,4,6,8,10,12,3.5].every((h) => { const a = EHW.logic.allocationFor(h); const r = EHW.logic.hoursRuleFor(h); return a && a.label && a.items.length === 5 && a.items.every((i) => i.h > 0) && !!r; }));
check('任何模式都保留复盘', [2,4,6,8,10,12].every((h) => EHW.logic.allocationFor(h).items.some((i) => i.name === '复盘')));
check('三问生成的路线不会因小时数报错', [2,4,6].every((h) => { const r = EHW.logic.generateRoute(Object.assign({}, EHW.defaultProfile, { weeklyHours: h }), {}); return !!(r && r.allocation && r.allocation.label && r.hoursRule); }));
check('三个方向都有追问', ['hardware', 'software', 'ai'].every((d) => EHW.startFollowups[d] && EHW.startFollowups[d].options.length >= 2));

console.log('\n起点推荐（§3 一条推荐 + 理由 + 时长 / 设备 / 完成条件 / 下一步）');
const L8 = EHW.logic;
const recHw = L8.startRecommend({ want: 'hardware', code: 'none', hours: 6, device: 'none' });
check('硬件方向 → OB-HW 且不启用 AI 专题', recHw.onboarding === 'OB-HW' && recHw.direction === 'hardware' && recHw.ai.enabled === false);
check('硬件方向补「还没有开发板」待确认', recHw.pending.some((p) => p.indexOf('开发板') > -1));
const recSw = L8.startRecommend({ want: 'software', code: 'course', hours: 4, device: 'computer' });
check('软件方向 → 启用 A 路线', recSw.ai.enabled && recSw.ai.routes.join() === 'A' && recSw.onboarding === 'OB-SW');
check('软件方向映射 C 基础等级', recSw.profilePatch.cLevel === 'B' && recSw.profilePatch.weeklyHours === 4);
const recAi = L8.startRecommend({ want: 'ai', code: 'none', hours: 2, device: 'phone' });
check('AI 方向 → 启用 C 路线并给待确认', recAi.ai.routes.join() === 'C' && recAi.pending.length > 0);
const recUn = L8.startRecommend({ want: 'unsure' });
check('还不清楚 → 只展示方向卡，不生成路线', recUn.showDirections === true && recUn.direction === 'unsure');
check('推荐都写明时长 / 设备 / 完成条件 / 下一步', [recHw, recSw, recAi, recUn].every((r) => r.minutes && r.needs && r.done && r.next && r.reason));

console.log('\n导学加入本周与预算统一（§6 S1 / S5）');
check('已加入的导学生成可追踪任务', L8.onboardingTaskList({ 'OB-HW': true, 'OB-SW': true }).length === 2);
check('未加入的导学不进计划', L8.onboardingTaskList({}).length === 0);
check('加入后只出现一次（ID 唯一）', new Set(L8.onboardingTaskList({ 'OB-HW': true, 'OB-SW': true, 'OB-AI': true }).map((t) => t.id)).size === 3);
check('导学任务不影响技能统计（不在周计划里）', !EHW.weeks.some((w) => w.tasks.some((t) => t.id.indexOf('OB-') === 0)));
check('常规预算统一读取（通用入口）', L8.budget({ profile: { weeklyHours: 6 }, ai: {} }).regular === 6);
check('常规预算统一读取（AI 入口优先）', L8.budget({ profile: { weeklyHours: 6 }, ai: { regularHours: 8 } }).regular === 8);
check('本周临时预算单独读取', L8.budget({ profile: { weeklyHours: 6 }, ai: { weekOverride: { weekKey: '2026-W49', hours: 2 } } }).override.hours === 2);

console.log('\n虚拟开发板课程（§4 移位后）');
check('模拟课程三节齐全', EHW.simCourse.lessons.length === 3 &&
  EHW.simCourse.lessons.every((l) => l.id && l.name && l.steps.length >= 3 && l.explain && l.check),
  EHW.simCourse.lessons.map((l) => l.id).join(','));
check('每节映射到 WARM-01 既有三关（草稿与旧验收继续有效）',
  EHW.simCourse.lessons.every((l, i) => l.warmLevel === i && !!EHW.firstTask.levels[l.warmLevel]));
check('第 2 节有两个预设、第 3 节有预设消息',
  EHW.simCourse.lessons[1].presets.length === 2 && !!EHW.simCourse.lessons[2].preset.text);
check('模拟课程直达 W04 / W05', EHW.simCourse.links.length === 2 && EHW.simCourse.links.every((l) => EHW.lessons[l.lesson]));
check('说明与 C 语言 / 板卡配置 / 真实串口的关系', EHW.simCourse.relation.length >= 3);

/* ---------- 课程关节修正（v1.8 §11.3 / §11.4） ---------- */
console.log('\n课程关节修正（§11.3 / §11.4）');
const R = (id) => ai.routes.find((r) => r.id === id);
const T = (rid, id) => R(rid).tasks.find((t) => t.id === id);
const IX = (rid, id) => R(rid).tasks.findIndex((t) => t.id === id);

check('A：有无数据库页面练习，且排在数据库之前', !!T('A', 'AI-A-02B') && IX('A', 'AI-A-02B') < IX('A', 'AI-A-03'));
check('A：数据库任务依赖页面练习', T('A', 'AI-A-03').deps.join() === 'AI-A-02B');
check('A：页面练习不碰数据库与后端', T('A', 'AI-A-02B').steps.join().indexOf('数据库') < 0 && T('A', 'AI-A-02B').note);
check('B：扩充人工样本在首次模型调用之后', IX('B', 'AI-B-05') > IX('B', 'AI-B-02') && T('B', 'AI-B-05').deps.join() === 'AI-B-02');
check('B：逐项对比依赖扩充后的人工样本', T('B', 'AI-B-06').deps.join() === 'AI-B-05');
check('B：查「自信读错」在逐项对比之后', T('B', 'AI-B-03').deps.join() === 'AI-B-06');
check('B：模型任务都有离线替代练习', ['AI-B-02', 'AI-B-03', 'AI-B-06', 'AI-B-07'].every((id) => !!T('B', id).fallbackId));
check('C：先定义查询输入与可引用结果格式', !!T('C', 'AI-C-01B') && T('C', 'AI-C-02').deps.join() === 'AI-C-01B');
check('D：划分测试集接在两个准备任务之后', T('D', 'AI-D-04').deps.join() === 'AI-D-01,AI-D-02');
check('D：正式比较依赖划分测试集（不相互依赖）', T('D', 'AI-D-03').deps.join() === 'AI-D-04' && T('D', 'AI-D-04').deps.indexOf('AI-D-03') < 0);
check('D：错误分析用正式比较结果', T('D', 'AI-D-05').deps.join() === 'AI-D-03');
check('D：展示顺序与依赖一致', ['AI-D-01', 'AI-D-02', 'AI-D-04', 'AI-D-03', 'AI-D-05'].every((id, i, arr) => i === 0 || IX('D', arr[i - 1]) < IX('D', id)));
check('D：起点随依赖更新', R('D').startByLevel.script === 'AI-D-04');
check('E：图搜索改接图表示与队列入门', !!T('E', 'AI-E-G1') && T('E', 'AI-E-05').deps.join() === 'AI-E-G1');
check('E：动态规划改接递推与状态', !!T('E', 'AI-E-P1') && T('E', 'AI-E-07').deps.join() === 'AI-E-P1');
check('E：新前置任务排在被依赖任务之前', IX('E', 'AI-E-G1') < IX('E', 'AI-E-05') && IX('E', 'AI-E-P1') < IX('E', 'AI-E-07'));
check('E：限时模拟按已掌握题型选题', T('E', 'AI-E-08').steps.some((s) => s.indexOf('已掌握') > -1));
check('B / C 有离线样例说明', !!(ai.offlineNote && ai.offlineNote.B && ai.offlineNote.C));

/* 任务依赖无环（§8 批次 2：发布前必须确认） */
function hasCycle(route) {
  const byId = {};
  route.tasks.forEach((t) => { byId[t.id] = t; });
  const state = {};
  let cycle = null;
  function visit(id, stack) {
    if (state[id] === 2) return;
    if (state[id] === 1) { cycle = stack.concat(id).join('→'); return; }
    state[id] = 1;
    (byId[id].deps || []).forEach((d) => { if (byId[d]) visit(d, stack.concat(id)); });
    state[id] = 2;
  }
  route.tasks.forEach((t) => visit(t.id, []));
  return cycle;
}
const cycles = ai.routes.map((r) => ({ id: r.id, c: hasCycle(r) })).filter((x) => x.c);
check('五条路线任务依赖无环', cycles.length === 0, cycles.map((x) => x.id + ':' + x.c).join(' '));

/* ---------- 资源库与项目链路（v1.8 §5 / §12 / §13） ---------- */
console.log('\n资源库与项目链路');
const res = EHW.resources;
const allItems = res.reduce((n, g) => n + g.items.length, 0);
check('资源分组已扩充', res.length >= 10, res.map((g) => g.name).join(' / '));
check('每条资源都有核验日', res.every((g) => g.items.every((it) => !!it.checked)));
check('课程资源写清语言 / 工具 / 章节 / 访问条件', res.filter((g) => g.id.indexOf('course-') === 0)
  .every((g) => g.items.every((it) => it.lang && it.tool && it.chapter && it.access)));
check('资源可回到唯一任务（任务 ID 都存在）', res.every((g) => g.items.every((it) => (it.tasks || []).every((t) =>
  t.indexOf('AI-') === 0 ? !!EHW.aiTask(t) : !!EHW.weekById(t)))));
check('资源库有语言筛选项', !!(EHW.resourceFilters && EHW.resourceFilters.langs.length >= 3));
check('§13 已核对入口都在资源库里', [
  'icourse163.org/course/ZJU-199001', 'cs50.harvard.edu/python', 'cs50.harvard.edu/x/syllabus',
  'missing.csail.mit.edu', 'jiangxiekeji.com/tutorial/32.html', 'doc.embedfire.com', 'st.com/content/st_com',
  'docs.espressif.com', 'developer.mozilla.org', 'fullstackopen.com', 'huggingface.co/learn/computer-vision-course',
  'huggingface.co/learn/agents-course', 'datawhalechina/all-in-rag', 'developers.google.com/machine-learning',
  'docs.pytorch.org/tutorials/beginner/basics', 'oi-wiki.org', 'cses.fi', 'jwc.shmtu.edu.cn', 'jsjds.blcu.edu.cn',
  'ccpc.io', 'moe.gov.cn'
].every((u) => allItems && JSON.stringify(res).indexOf(u) > -1));

const hwProjects = EHW.projects;
check('硬件项目都有「今天能做什么」', hwProjects.every((p) => !!p.todayStep), hwProjects.map((p) => p.id).join(','));
check('硬件项目都有「先做顺序」与「下一阶段」', hwProjects.every((p) => !!p.stageLine && !!p.nextStage));
check('软件项目都有三段链路与数据来源', EHW.ai.projects.every((p) => !!p.todayStep && !!p.stageLine && !!p.nextStage && !!p.dataFrom));
check('样例与实测分开标注', !!(EHW.dataOriginNote && EHW.dataOriginNote.sample && EHW.dataOriginNote.measured));
check('项目首任务存在（可开关联任务）', EHW.ai.projects.every((p) => !!EHW.aiTask(p.firstTask)));
check('W08 示例数据可下载且带参考结论', !!(EHW.lessons.W08.sampleCsv && EHW.lessons.W08.sampleCsv.name && EHW.lessons.W08.sampleCsv.answer));

console.log('\n' + (failures ? '有 ' + failures + ' 项未通过' : '内容完整性全部通过'));
process.exit(failures ? 1 : 0);
