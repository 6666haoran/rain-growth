/* 验收脚本：按说明书 21.2 的 8 组测试画像逐一检查推荐结果
   运行：node tools/verify-scenarios.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
['js/data-glossary.js', 'js/data-learning.js', 'js/data-projects.js', 'js/data-projects-v18.js', 'js/data-ai-v18.js', 'js/data-onboarding.js', 'js/data-misc.js', 'js/data-resources-v18.js', 'js/logic.js']
  .forEach((f) => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f }));

const EHW = ctx.EHW;
const L = EHW.logic;

const base = () => JSON.parse(JSON.stringify(EHW.defaultProfile));
let failures = 0;

function check(name, cond, detail) {
  const ok = !!cond;
  if (!ok) failures++;
  console.log((ok ? '  ✔ ' : '  ✘ ') + name + (detail ? '  → ' + detail : ''));
}

function report(title, profile, fn) {
  console.log('\n' + title);
  const route = L.generateRoute(profile, {});
  const progress = L.calcProgress(route, {}, {});
  fn(route, progress, profile);
}

report('用户A：C 基础弱、MCU 零基础、每周 6 小时、无平台', Object.assign(base(), {
  cLevel: 'A', mcuLevel: 'none', weeklyHours: 6, labResources: ['no_access']
}), (route, progress, p) => {
  check('路线先补 C 语言', route.weeks[0].id === 'W00A', route.weeks.slice(0, 4).map((w) => w.id).join(','));
  check('走通用入门分支', route.branch.id === 'unknown', route.branch.id);
  check('6 小时只保留核心任务', route.weeks.every((w) => w.tasks.every((t) => t.type === 'core')));
  const top = route.recommendations[0];
  check('首选项目是低成本单传感器方向（项目 A）', top.project.id === 'A', top.project.id + ' / ' + top.status);
  check('推荐理由提到先做单传感器采集', top.reasons.join(' ').indexOf('单传感器') > -1, top.reasons.join(' '));
  check('待确认事项包含进入实验室', route.pending.some((x) => x.indexOf('实验室') > -1));
});

report('用户B：C 基础中等、STM32 实验室、每周 8 小时', Object.assign(base(), {
  cLevel: 'B', mcuLevel: 'none', weeklyHours: 8, labResources: ['stm32', 'sensors', 'instruments']
}), (route) => {
  check('分支为 STM32', route.branch.id === 'stm32', route.branch.id);
  const a = route.recommendations.find((r) => r.project.id === 'A');
  check('项目 A 状态为推荐', a.status === '推荐', a.status + ' / ' + a.reasons.join(' '));
  check('标准路线从第 1 周开始', route.weeks[0].id === 'W01');
  check('8 小时包含拓展任务', route.weeks.some((w) => w.tasks.some((t) => t.type === 'extend')));
});

report('用户C：ESP32 实验室、偏物联网、每周 10 小时', Object.assign(base(), {
  cLevel: 'B', mcuLevel: 'led', weeklyHours: 10, labResources: ['esp32', 'sensors']
}), (route) => {
  check('分支为 ESP32', route.branch.id === 'esp32', route.branch.id);
  check('点亮过 LED 时第 4 周被压缩而非跳过', route.weeks.find((w) => w.id === 'W04').state === 'compressed');
  check('10 小时增加重复实验任务', route.weeks.some((w) => w.tasks.some((t) => t.type === 'plus')));
  check('不跳过基础周次', route.weeks.filter((w) => w.state === 'skipped').length === 0);
});

report('用户D：有相机、光源和视觉导师', Object.assign(base(), {
  cLevel: 'C', mcuLevel: 'none', weeklyHours: 8,
  labResources: ['stm32', 'vision', 'sensors'], interests: ['ai_vision', 'embedded'], primaryInterest: 'ai_vision'
}), (route) => {
  check('开放机器视觉分支', route.branch.id === 'vision', route.branch.id);
  check('保留 MCU 共通基础（第 4 周仍有效）', route.weeks.find((w) => w.id === 'W04').state !== 'skipped');
  const c = route.recommendations.find((r) => r.project.id === 'C');
  check('视觉项目被推荐', c.status === '推荐', c.status);
  check('C 语言基础较好时前两周被压缩', route.weeks.find((w) => w.id === 'W01').state === 'compressed');
});

report('用户E：有低压电源和电子负载', Object.assign(base(), {
  cLevel: 'B', mcuLevel: 'none', weeklyHours: 8,
  labResources: ['stm32', 'power', 'instruments'], interests: ['power'], primaryInterest: 'power'
}), (route) => {
  check('分支为电力电子', route.branch.id === 'power', route.branch.id);
  check('分支带安全提示', EHW.branches.power.note.indexOf('市电') > -1);
  const d = route.recommendations.find((r) => r.project.id === 'D');
  check('项目 D 可考虑或推荐', ['推荐', '可考虑'].indexOf(d.status) > -1, d.status);
  check('项目 D 标注需要团队', d.reasons.some((r) => r.indexOf('团队') > -1));
});

report('用户F：有 IMU 和穿戴平台', Object.assign(base(), {
  cLevel: 'B', mcuLevel: 'sensor', weeklyHours: 8,
  labResources: ['stm32', 'imu', 'sensors'], interests: ['wearable'], primaryInterest: 'wearable'
}), (route) => {
  const e = route.recommendations.find((r) => r.project.id === 'E');
  check('推荐可穿戴项目', ['推荐', '可考虑'].indexOf(e.status) > -1, e.status);
  check('明确不做医疗诊断', e.project.notNow.some((n) => n.indexOf('医疗') > -1));
  check('能读传感器时第 4 周被跳过', route.weeks.find((w) => w.id === 'W04').state === 'skipped');
});

report('用户G：没有团队', Object.assign(base(), {
  cLevel: 'B', mcuLevel: 'none', weeklyHours: 8, labResources: ['stm32', 'sensors'], teamStatus: 'solo'
}), (route) => {
  const f = route.recommendations.find((r) => r.project.id === 'F');
  check('需要团队的项目被提示组队', f.reasons.some((r) => r.indexOf('团队') > -1));
  check('独立起步项目排在前面', route.recommendations[0].project.independent === true, route.recommendations[0].project.id);
  check('待确认事项提示队友', route.pending.some((x) => x.indexOf('队友') > -1));
});

console.log('\n用户H：已完成前 12 周');
{
  const p = Object.assign(base(), { cLevel: 'B', mcuLevel: 'none', weeklyHours: 8, labResources: ['stm32', 'sensors'] });
  const route = L.generateRoute(p, {});
  const states = {};
  route.weeks.forEach((w) => w.tasks.forEach((t) => { states[t.id] = { status: 'done' }; }));
  const progress = L.calcProgress(route, states, {});
  check('不重复基础课程，进入项目阶段', progress.phase.id === 'project', progress.phase.name);
  check('完成度 100%', progress.percent === 100, progress.percent + '%');
  check('没有剩余周任务', L.upcomingWeeks(route, states, 4).length === 0);
}

console.log('\n' + (failures ? '有 ' + failures + ' 项未通过' : '全部场景通过'));
process.exit(failures ? 1 : 0);
