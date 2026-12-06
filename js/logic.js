/* 推荐与路线生成逻辑（对应 16 章规则、19.3 逻辑与页面分离）
   页面组件不写条件判断，只调用这里的函数。 */
window.EHW = window.EHW || {};

(function () {
  var L = {};

  /* ---------- 基础工具 ---------- */
  L.has = function (arr, v) { return Array.isArray(arr) && arr.indexOf(v) > -1; };

  L.cLevelName = function (p) {
    return { A: 'C 语言基础较弱', B: 'C 语言基础中等', C: 'C 语言基础较好', D: '能独立写小程序' }[p.cLevel] || '未评估';
  };

  L.mcuLevelName = function (p) {
    return { none: '单片机零基础', led: '点亮过 LED', sensor: '能读传感器', project: '做过完整小项目' }[p.mcuLevel] || '未评估';
  };

  L.optionName = function (stepId, value) {
    var step = EHW.assessmentSteps.find(function (s) { return s.id === stepId; });
    if (!step) return String(value);
    var opt = step.options.find(function (o) { return String(o.id) === String(value); });
    return opt ? opt.name : String(value);
  };

  /* 实验室资源 → 可用能力集合 */
  L.resources = function (p) {
    var r = p.labResources || [];
    var known = [];
    if (L.has(r, 'stm32') || L.has(r, 'esp32')) known.push('mcu');
    if (L.has(r, 'sensors')) known.push('sensors');
    if (L.has(r, 'instruments')) known.push('instruments');
    if (L.has(r, 'vision')) known.push('vision');
    if (L.has(r, 'power')) known.push('power');
    if (L.has(r, 'imu')) known.push('imu');
    return {
      known: known,
      unconfirmed: L.has(r, 'unknown') || known.length === 0,
      noAccess: L.has(r, 'no_access'),
      has: function (k) { return known.indexOf(k) > -1; }
    };
  };

  /* ---------- 平台分支选择 ---------- */
  L.pickBranch = function (p, override) {
    if (override && EHW.branches[override]) return { id: override, manual: true };
    var r = L.resources(p);
    if (p.primaryInterest === 'ai_vision' && r.has('vision')) return { id: 'vision', manual: false };
    if (p.primaryInterest === 'power' && r.has('power')) return { id: 'power', manual: false };
    if (L.has(p.labResources, 'stm32')) return { id: 'stm32', manual: false };
    if (L.has(p.labResources, 'esp32')) return { id: 'esp32', manual: false };
    if (r.has('vision') && p.primaryInterest === 'ai_vision') return { id: 'vision', manual: false };
    return { id: 'unknown', manual: false };
  };

  L.branchReason = function (p, branchId) {
    var r = L.resources(p);
    switch (branchId) {
      case 'stm32': return '实验室有 STM32 开发板，先掌握 GPIO、UART、ADC，再做项目。';
      case 'esp32': return '实验室有 ESP32 开发板，先有线调试，再做无线通信。';
      case 'vision': return '有相机与光源，且你的第一兴趣是机器视觉；MCU 共通基础仍要保留。';
      case 'power': return '有低压电源和电子负载；只做低压实验，并需要导师审核。';
      default: return r.noAccess
        ? '暂时无法进入实验室，先用能借到的开发板完成通用入门闭环。'
        : '主控平台尚未确认，先做通用入门闭环，不急着定最终题目。';
    }
  };

  /* ---------- 学习阶段 ---------- */
  L.phaseOfWeek = function (weekId) {
    if (weekId.indexOf('W00') === 0) return { id: 'remedial', name: 'C 语言补基础' };
    if (['W01', 'W02', 'W03'].indexOf(weekId) > -1) return { id: 'basic', name: '基础入门' };
    if (['W04', 'W05', 'W06', 'W07', 'W08'].indexOf(weekId) > -1) return { id: 'hardware', name: '硬件入门与数据采集' };
    if (['W09', 'W10', 'W11'].indexOf(weekId) > -1) return { id: 'data', name: '数据分析入门' };
    return { id: 'integrate', name: '系统整合' };
  };

  /* ---------- 每周任务可见性（对应 7.6） ---------- */
  L.tasksForWeek = function (week, hours) {
    var core = week.tasks.filter(function (t) { return t.type === 'core'; });
    var ext = week.tasks.filter(function (t) { return t.type === 'extend'; });
    var list = core.slice();
    if (hours >= 8) list = list.concat(ext);
    if (hours >= 10) {
      var isCodeWeek = week.id.indexOf('W00') === 0 || week.id === 'W01' || week.id === 'W02';
      list.push({
        id: week.id + '-PLUS-01',
        title: isCodeWeek ? '额外练习题与复盘（10 小时路线）' : '重复实验与数据分析（10 小时路线）',
        minutes: 45,
        difficulty: 'intermediate',
        type: 'plus',
        acceptance: isCodeWeek
          ? ['再独立写一个同类小程序', '记录这次用到的函数和思路']
          : ['把核心实验重复一次', '记录两次结果的差异', '写一句原因假设']
      });
    }
    return list;
  };

  /* ---------- 生成周计划（含跳过 / 压缩规则，对应 16.1、16.2） ---------- */
  L.buildWeeks = function (p) {
    var hours = Number(p.weeklyHours) || 8;
    var order = [];
    if (p.cLevel === 'A') order = order.concat(EHW.cRemedialWeeks);
    order = order.concat(EHW.weeks);

    var state = {};
    var notes = {};

    if (p.cLevel === 'C') {
      state.W01 = 'compressed'; notes.W01 = '你学过指针和结构体：快速复习即可，但模块化验收仍要完成。';
      state.W02 = 'compressed'; notes.W02 = '重点补 Git 与多文件工程拆分。';
    }
    if (p.cLevel === 'D') {
      state.W01 = 'skipped'; notes.W01 = '你已能独立写小程序：跳过复习，但建议先看一眼验收标准。';
      state.W02 = 'skipped'; notes.W02 = '已掌握模块化：跳过。仍需完成第 4 周的平台验收。';
      state.W03 = 'compressed'; notes.W03 = '快速过一遍测量与限流电阻，不必做完整练习。';
    }
    if (p.mcuLevel === 'led') {
      state.W04 = 'compressed'; notes.W04 = '你点亮过 LED：重点补开发环境、引脚说明和按键读取。';
    }
    if (p.mcuLevel === 'sensor') {
      state.W04 = 'skipped'; notes.W04 = '已有基础：跳过。';
      state.W05 = 'compressed'; notes.W05 = '重点补定时器与中断的稳定用法。';
      state.W06 = 'compressed'; notes.W06 = '重点补 ADC 换算与采样率概念。';
      state.W07 = 'compressed'; notes.W07 = '重点补 I²C / SPI 原理与异常处理。';
    }
    if (p.mcuLevel === 'project') {
      ['W04', 'W05', 'W06', 'W07'].forEach(function (id) {
        state[id] = 'skipped'; notes[id] = '你做过完整小项目：跳过基础外设，直接进入数据与分析。';
      });
    }

    return order.map(function (w) {
      var st = state[w.id] || 'active';
      var tasks = L.tasksForWeek(w, hours);
      return {
        week: w,
        id: w.id,
        state: st,
        note: notes[w.id] || '',
        tasks: tasks,
        minutes: tasks.reduce(function (s, t) { return s + t.minutes; }, 0)
      };
    });
  };

  /* ---------- 项目推荐（对应 8.5） ---------- */
  var ratingScore = function (text) {
    if (!text) return 0;
    if (text.indexOf('高') === 0) return 2;
    if (text.indexOf('中高') === 0) return 1.5;
    if (text.indexOf('中') === 0) return 1;
    if (text.indexOf('低') === 0) return 0.5;
    return 1;
  };

  L.evaluateProject = function (project, p) {
    var r = L.resources(p);
    var reasons = [];
    var uncertainties = [];
    var notFirst = false;
    var needResource = false;
    var score = 0;

    var missing = project.resourceKeys.filter(function (k) { return !r.has(k); });
    var optionalMissing = (project.optionalResources || []).filter(function (k) { return !r.has(k); });

    /* 硬性条件：设备「未确认」不等于「没有」，两种情况分开处理 */
    var unknownMode = r.unconfirmed && !r.noAccess;
    if (project.resourceKeys.indexOf('vision') > -1 && !r.has('vision')) {
      notFirst = true;
      reasons.push(unknownMode ? '视觉平台尚未确认，不作为第一推荐。' : '没有相机与光源平台，不作为第一推荐。');
    }
    if (project.resourceKeys.indexOf('power') > -1 && !r.has('power')) {
      notFirst = true;
      reasons.push(unknownMode ? '电力电子设备与指导尚未确认，不作为第一推荐。' : '没有低压电源、电子负载和专业指导，不作为第一推荐。');
    }
    if (unknownMode) {
      if (project.resourceKeys.indexOf('mcu') > -1) {
        reasons.push('主控平台未确认：先做低成本采集入门，不要求立即做完整系统。');
      }
      if (project.resourceKeys.indexOf('imu') > -1) {
        reasons.push('IMU / 可穿戴资源尚未确认，确认后再决定是否开展。');
      }
      if (project.resourceKeys.indexOf('instruments') > -1) {
        reasons.push('示波器 / 万用表是否可用尚未确认。');
      }
      if (project.hardwareCost === '低') {
        score += 1;
        reasons.push('硬件投入低，适合在设备未确认时先起步。');
      }
    } else {
      if (project.resourceKeys.indexOf('imu') > -1 && !r.has('imu')) {
        needResource = true;
        reasons.push('需要补充 IMU / 可穿戴资源后才能开展。');
      }
      if (project.resourceKeys.indexOf('instruments') > -1 && !r.has('instruments')) {
        needResource = true;
        reasons.push('需要确认示波器 / 万用表是否可用。');
      }
      if (project.resourceKeys.indexOf('mcu') > -1 && !r.has('mcu')) {
        needResource = true;
        reasons.push('没有可用的主控开发板：先借一块板子完成采集入门。');
      }
      if (project.resourceKeys.indexOf('sensors') > -1 && !r.has('sensors')) {
        needResource = true;
        reasons.push('需要确认可用的传感器型号。');
      }
      if (project.hardwareCost === '低' && missing.length) {
        score += 1;
        reasons.push('硬件投入低：可以先做单传感器采集版本，再逐步扩展。');
      }
    }
    if (project.minHours > Number(p.weeklyHours)) {
      reasons.push('该项目建议每周 ' + project.minHours + ' 小时以上，你当前是 ' + p.weeklyHours + ' 小时：建议缩小范围或组队。');
      score -= 1;
    }
    if (project.teamNeeded && (p.teamStatus === 'solo' || p.teamStatus === 'unsure')) {
      reasons.push('需要团队协作：前期先做个人模块，后期再组队。');
      score -= 1;
    }

    /* 偏好排序 */
    if (project.interestTags.indexOf(p.primaryInterest) > -1) {
      score += 3;
      reasons.push('与你的第一优先级方向一致。');
    } else if (project.interestTags.some(function (t) { return L.has(p.interests, t); })) {
      score += 1;
      reasons.push('与你的兴趣方向相关。');
    }
    if (L.has(p.goals, 'dachuang')) score += ratingScore(project.compare.dachuang);
    if (L.has(p.goals, 'diansai')) score += ratingScore(project.compare.diansai);
    if (missing.length === 0 && !r.unconfirmed) {
      score += 2;
      reasons.push('实验室资源基本满足。');
    } else if (missing.length === 0) {
      score += 1;
      reasons.push('所需资源类型已列出，但仍需确认具体型号。');
    }
    if (project.independent && p.teamStatus === 'solo') {
      score += 1;
      reasons.push('可以独立起步，适合先做个人模块。');
    }
    if (p.mcuLevel === 'none' && project.difficulty === '低') {
      score += 1;
      reasons.push('入门难度低，适合单片机零基础起步。');
    }
    if (optionalMissing.length > 0) {
      uncertainties.push('可选资源未确认：' + optionalMissing.map(function (k) {
        return { mcu: '主控板', sensors: '传感器', instruments: '仪器', vision: '视觉平台', power: '电源与负载', imu: 'IMU' }[k];
      }).join('、') + '。');
    }

    /* 不确定项 */
    if (r.unconfirmed) uncertainties.push('实验室设备尚未完全确认，推荐结果可能随条件变化。');
    uncertainties.push('创新点需要先做论文 / 专利 / 产品查新。');
    if (p.mcuLevel === 'none') uncertainties.push('你还没有单片机实践经验，前四周以建立采集闭环为主。');

    var status;
    if (notFirst) status = '暂不首选';
    else if (needResource) status = '需要补充资源';
    else if (score >= 4) status = '推荐';
    else status = '可考虑';

    return {
      project: project,
      status: status,
      score: score,
      reasons: reasons,
      uncertainties: uncertainties
    };
  };

  var statusRank = { '推荐': 0, '可考虑': 1, '需要补充资源': 2, '暂不首选': 3 };

  L.recommendProjects = function (p) {
    return EHW.projects
      .map(function (proj) { return L.evaluateProject(proj, p); })
      .sort(function (a, b) {
        if (statusRank[a.status] !== statusRank[b.status]) return statusRank[a.status] - statusRank[b.status];
        return b.score - a.score;
      });
  };

  /* ---------- 待确认事项 ---------- */
  L.pendingItems = function (p, labConditions) {
    var r = L.resources(p);
    var items = [];
    if (r.noAccess) items.push('进入实验室的时间与安全培训待确认');
    if (r.unconfirmed) items.push('实验室主控平台待确认');
    if (!r.has('instruments')) items.push('示波器 / 万用表是否可用待确认');
    if (!r.has('sensors')) items.push('可用的传感器型号待确认');
    if (!r.has('mcu')) items.push('能借到哪一块开发板待确认');
    var unknownFields = (labConditions || []).filter(function (c) { return c.status === 'unknown'; });
    if (unknownFields.length) {
      var names = unknownFields.slice(0, 3).map(function (c) { return c.name; }).join('、');
      items.push('实验室条件表还有 ' + unknownFields.length + ' 项待确认（' + names + (unknownFields.length > 3 ? ' 等' : '') + '）');
    }
    if (p.teamStatus === 'solo' || p.teamStatus === 'unsure') items.push('队友与分工待确认（可后期处理）');
    return items;
  };

  /* ---------- 生成完整路线 ---------- */
  L.generateRoute = function (p, options) {
    options = options || {};
    var hours = Number(p.weeklyHours) || 8;
    var branch = L.pickBranch(p, options.branchOverride);
    var weeks = L.buildWeeks(p);
    var recs = L.recommendProjects(p);
    var phase = L.phaseOfWeek(weeks[0].id);

    var focus = [];
    if (p.cLevel === 'A') focus.push('先把 C 语言补到能写函数和数组');
    else focus.push('用 C 语言完成模块化程序');
    if (p.mcuLevel === 'none' || p.mcuLevel === 'led') focus.push('建立 MCU 开发闭环：编译、下载、GPIO、串口');
    else focus.push('把传感器数据稳定采上来并存成 CSV');
    focus.push('用 Python 画图并做简单分析');
    if (hours === 6) focus.push('每周只做 1 个核心知识点 + 1 个动手任务 + 1 次复盘');
    if (hours === 10) focus.push('增加重复实验与数据分析，不增加过多新技术');

    var reasonText = '你目前是「' + L.cLevelName(p) + '」，「' + L.mcuLevelName(p) + '」，每周投入 ' + hours + ' 小时。';
    if (p.mcuLevel === 'none') {
      reasonText += '建议先完成 GPIO、串口和一个传感器采集，不建议立即训练深度学习模型——项目第一步是获得可靠数据，而不是先做 AI 分类。';
    } else if (p.mcuLevel === 'led') {
      reasonText += '你已经点亮过 LED，接下来把定时器、串口和传感器采集补齐，就能做出第一个采集终端。';
    } else {
      reasonText += '你已有硬件基础，重点转向数据质量、滤波与信号分析，并开始对照实验。';
    }
    if (p.cLevel === 'A') reasonText += '因为 C 语言基础较弱，路线前面加了 3 周补基础，否则后面写固件会非常吃力。';
    if (p.cLevel === 'D') reasonText += '因为你能独立写小程序，前两周已跳过，但仍需完成第 4 周的平台验收。';

    return {
      generatedAt: new Date().toISOString(),
      profileSnapshot: JSON.parse(JSON.stringify(p)),
      levelText: L.cLevelName(p) + ' · ' + L.mcuLevelName(p),
      phase: phase,
      focus: focus,
      branch: branch,
      branchReason: L.branchReason(p, branch.id),
      weeks: weeks,
      recommendations: recs,
      allocation: L.allocationFor(hours),
      hoursRule: L.hoursRuleFor(hours),
      pending: L.pendingItems(p, options.labConditions),
      reasonText: reasonText
    };
  };

  /* ---------- 进度计算（对应 13.5） ---------- */
  L.calcProgress = function (route, taskStates, weekAccept) {
    var total = 0, done = 0, blocked = 0, inProgress = 0;
    var weeks = route.weeks.map(function (w) {
      var t = 0, d = 0;
      if (w.state !== 'skipped') {
        w.tasks.forEach(function (task) {
          var st = (taskStates[task.id] || {}).status || 'not_started';
          t += 1; total += 1;
          if (st === 'done') { d += 1; done += 1; }
          else if (st === 'blocked') blocked += 1;
          else if (st === 'in_progress') inProgress += 1;
        });
      }
      return {
        id: w.id, title: w.week.title, state: w.state, total: t, done: d,
        accepted: !!(weekAccept && weekAccept[w.id])
      };
    });
    var percent = total ? Math.round(done / total * 100) : 0;
    var current = weeks.find(function (w) { return w.state !== 'skipped' && w.done < w.total; });
    var allDone = total > 0 && done === total;
    return {
      total: total, done: done, blocked: blocked, inProgress: inProgress,
      percent: percent, weeks: weeks, currentWeekId: current ? current.id : null,
      allDone: allDone,
      phase: allDone ? { id: 'project', name: '项目原型与数据验证' } : L.phaseOfWeek(current ? current.id : weeks[0].id)
    };
  };

  /* 最近 4 周任务（首页 / 结果页使用） */
  L.upcomingWeeks = function (route, taskStates, count) {
    var out = [];
    for (var i = 0; i < route.weeks.length && out.length < (count || 4); i++) {
      var w = route.weeks[i];
      if (w.state === 'skipped') continue;
      var remaining = w.tasks.filter(function (t) {
        return ((taskStates[t.id] || {}).status || 'not_started') !== 'done';
      });
      if (remaining.length === 0) continue;
      out.push({ week: w.week, id: w.id, state: w.state, note: w.note, tasks: remaining });
    }
    return out;
  };

  /* 本周三项重点：取当前周未完成任务的前 3 项 + 实验室待确认 */
  L.weeklyFocus = function (route, taskStates, pending) {
    var up = L.upcomingWeeks(route, taskStates, 1);
    var items = [];
    if (up.length) {
      up[0].tasks.slice(0, 2).forEach(function (t) {
        items.push({ type: 'task', task: t, weekId: up[0].id });
      });
    }
    if (pending && pending.length) items.push({ type: 'pending', text: pending[0] });
    return items.slice(0, 3);
  };

  /* 项目对比结论（对应 8.6） */
  L.compareConclusion = function (ids, p) {
    var evals = ids.map(function (id) {
      return L.evaluateProject(EHW.projectById(id), p);
    }).filter(Boolean);
    var best = evals.slice().sort(function (a, b) { return b.score - a.score; })[0];
    var needConfirm = [];
    evals.forEach(function (e) {
      e.reasons.forEach(function (r) {
        if (r.indexOf('确认') > -1 || r.indexOf('补充') > -1) needConfirm.push(e.project.name + '：' + r);
      });
    });
    var notNow = [];
    evals.forEach(function (e) {
      (e.project.notNow || []).slice(0, 2).forEach(function (n) { notNow.push(e.project.name + '：' + n); });
    });
    return {
      best: best,
      needConfirm: needConfirm,
      notNow: notNow,
      reason: best ? best.reasons.join(' ') : ''
    };
  };

  /* ---------- 动态排程（对应改版设计 §6） ---------- */
  var BUFFER = 0.8; // 可安排任务时间占 80%，其余作为部署、调试和沟通缓冲

  L.weekKeyOf = function (d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dayNum = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    var weekNo = Math.ceil((((t - yearStart) / 86400000) + 1) / 7);
    return t.getUTCFullYear() + '-W' + (weekNo < 10 ? '0' : '') + weekNo;
  };

  L.keyToDate = function (key) {
    var m = /^(\d{4})-W(\d{2})$/.exec(key);
    if (!m) return new Date();
    var jan4 = new Date(Date.UTC(Number(m[1]), 0, 4));
    var day = jan4.getUTCDay() || 7;
    var monday = new Date(jan4);
    monday.setUTCDate(jan4.getUTCDate() - day + 1 + (Number(m[2]) - 1) * 7);
    return monday;
  };

  L.addWeeks = function (key, n) {
    var d = L.keyToDate(key);
    d.setUTCDate(d.getUTCDate() + 7 * n);
    return L.weekKeyOf(d);
  };

  L.keyToISO = function (key, endOfWeek) {
    var d = L.keyToDate(key);
    if (endOfWeek) d.setUTCDate(d.getUTCDate() + 6);
    return d.toISOString().slice(0, 10);
  };

  function r1(x) { return Math.round(x * 10) / 10; }

  var COND_NAME = {
    computer: '可写代码的电脑', python: 'Python 环境', model: '模型调用环境',
    board: '开发板', data: '实验数据', team: '队友或导师'
  };
  L.condName = function (c) { return COND_NAME[c] || c; };

  /* input:
     regularHours   常规每周时间
     weekOverride   {weekKey, hours} 本周总可用时间（可填 0）
     loggedThisWeek 本周已登记实作用时（分钟）
     startWeekKey   起始周（默认当前周）
     tasks          [{id, minutes, deps[], cond, type:'core'|'optional', contiguous, steps[], route, fallbackId}]
     done           {taskId:true}
     conds          {computer:true, model:false, ...}
     deadlines      [{id, label, date, required:[taskId], verified, scope}]
     mainRoute      学生主路线 id
     返回：weeks / thisWeek / blocked / unscheduled / nextTask / milestone / deadlineReports */
  L.schedule = function (input) {
    input = input || {};
    var regular = Number(input.regularHours) || 0;
    var logged = Number(input.loggedThisWeek) || 0;
    var startKey = input.startWeekKey || L.weekKeyOf(new Date());
    var ov = input.weekOverride;
    var override = ov && ov.weekKey === startKey ? Number(ov.hours) : null;
    var availThis = override === null ? regular : override;
    var done = input.done || {};
    var conds = input.conds || {};
    var deadlines = (input.deadlines || []).filter(function (d) { return d.verified && d.date; });
    var mainRoute = input.mainRoute || null;

    /* 1) 去重：公共任务只占一次工时 */
    var seen = {}, tasks = [];
    (input.tasks || []).forEach(function (t, i) {
      if (seen[t.id]) {
        if (t.route && seen[t.id].sharedWith.indexOf(t.route) === -1) seen[t.id].sharedWith.push(t.route);
        return;
      }
      var copy = {};
      Object.keys(t).forEach(function (k) { copy[k] = t[k]; });
      copy.order = i;
      copy.sharedWith = t.route ? [t.route] : [];
      seen[t.id] = copy;
      tasks.push(copy);
    });
    var byId = {};
    tasks.forEach(function (t) { byId[t.id] = t; });

    /* 2) 分类：已完成 / 待条件 / 待排 */
    var blocked = [], pending = [], unscheduled = [];
    tasks.forEach(function (t) {
      if (done[t.id]) return;
      if (t.cond && !conds[t.cond]) {
        blocked.push({ id: t.id, cond: t.cond, reason: '缺少' + L.condName(t.cond), fallbackId: t.fallbackId || null });
        return;
      }
      pending.push(t);
    });
    var changed = true, guard = 0;
    while (changed && guard++ < 30) {
      changed = false;
      pending = pending.filter(function (t) {
        var bad = (t.deps || []).filter(function (d) {
          return byId[d] && !done[d] && blocked.some(function (b) { return b.id === d; });
        });
        if (bad.length) {
          blocked.push({ id: t.id, dep: bad[0], reason: '前置任务 ' + bad[0] + ' 待条件', fallbackId: t.fallbackId || null });
          changed = true;
          return false;
        }
        return true;
      });
    }
    /* 待条件任务没有自己的替代练习时，继承前置任务的替代练习 */
    blocked.forEach(function (b) {
      if (b.fallbackId) return;
      var t = byId[b.id];
      (t && t.deps || []).forEach(function (d) {
        var db = blocked.filter(function (x) { return x.id === d; })[0];
        if (db && db.fallbackId && !b.fallbackId) b.fallbackId = db.fallbackId;
      });
    });

    /* 3) 优先级：已核验截止 > 主路线 > 原始顺序 */
    var deadlineRank = {};
    deadlines.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (d, i) {
      (d.required || []).forEach(function (id) { if (deadlineRank[id] === undefined) deadlineRank[id] = i; });
    });
    function prio(t) {
      if (deadlineRank[t.id] !== undefined) return 0;
      if (mainRoute && t.route === mainRoute) return 1;
      return 2;
    }
    pending.sort(function (a, b) { return prio(a) - prio(b) || a.order - b.order; });

    /* 4) 装入每周（内部统一用分钟，避免小时/分钟混用） */
    var regularMin = regular * 60;
    var availThisMin = availThis * 60;
    var capThis = Math.max(0, BUFFER * availThisMin - logged);
    var maxCap = Math.max(capThis, BUFFER * regularMin);
    pending = pending.filter(function (t) {
      if (t.contiguous && t.minutes > maxCap) {
        unscheduled.push({ id: t.id, reason: '需要连续时段，单次 ' + t.minutes + ' 分钟超过每周可用容量（约 ' + Math.round(maxCap) + ' 分钟）' });
        return false;
      }
      return true;
    });

    var weeks = [], remaining = pending.slice(), placed = {}, idx = 0, MAXW = 120;
    var curCap = capThis;
    while (remaining.length && idx < MAXW) {
      var items = [], used = 0, progress = true;
      while (progress && remaining.length) {
        progress = false;
        for (var i = 0; i < remaining.length; i++) {
          var t = remaining[i];
          var depsOk = (t.deps || []).every(function (d) { return !byId[d] || done[d] || placed[d]; });
          if (!depsOk) continue;
          var left = curCap - used;
          if (t.contiguous) {
            if (t.minutes > left) continue;
            items.push({ id: t.id, minutes: t.minutes, partial: false, priority: prio(t) });
            used += t.minutes;
          } else if (t.minutes <= left) {
            items.push({ id: t.id, minutes: t.minutes, partial: false, priority: prio(t) });
            used += t.minutes;
          } else {
            var n = (t.steps || []).length;
            var per = n ? t.minutes / n : t.minutes;
            var fit = Math.floor(left / per);
            if (fit < 1) continue;
            items.push({ id: t.id, minutes: Math.round(per * fit), partial: true, stepsDone: fit, stepsTotal: n, priority: prio(t) });
            used += per * fit;
          }
          placed[t.id] = true;
          remaining.splice(i, 1);
          progress = true;
          break;
        }
      }
      weeks.push({ weekKey: L.addWeeks(startKey, idx), capacityMin: Math.round(curCap), usedMin: Math.round(used), capacity: r1(curCap / 60), used: r1(used / 60), items: items });
      idx++;
      curCap = BUFFER * regularMin;
      if (curCap <= 0) break;
    }
    remaining.forEach(function (t) {
      unscheduled.push({ id: t.id, reason: regular <= 0 ? '常规每周时间为 0，无法排期' : '超出排期范围（超过 ' + MAXW + ' 周）' });
    });

    /* 5) 里程碑与截止倒排 */
    var thisWeek = weeks[0] || { weekKey: startKey, capacityMin: 0, usedMin: 0, capacity: 0, used: 0, items: [] };
    var nextTask = null;
    for (var w = 0; w < weeks.length && !nextTask; w++) {
      if (weeks[w].items.length) nextTask = { id: weeks[w].items[0].id, minutes: weeks[w].items[0].minutes, weekKey: weeks[w].weekKey };
    }
    var coreLeft = tasks.filter(function (t) { return t.type !== 'optional' && !done[t.id]; });
    var coreBlocked = coreLeft.filter(function (t) { return blocked.some(function (b) { return b.id === t.id; }) || unscheduled.some(function (u) { return u.id === t.id; }); });
    var lastCoreWeek = null;
    weeks.forEach(function (wk) {
      if (wk.items.some(function (it) { var t = byId[it.id]; return t && t.type !== 'optional'; })) lastCoreWeek = wk.weekKey;
    });
    var milestone;
    if (regular <= 0) milestone = { date: null, label: '待确认', reason: '常规每周时间为 0' };
    else if (coreBlocked.length) milestone = { date: null, label: '待确认', reason: '有 ' + coreBlocked.length + ' 项必做任务待条件或排不下' };
    else if (!lastCoreWeek) milestone = { date: null, label: '已完成', reason: '没有剩余必做任务' };
    else milestone = { date: L.keyToISO(lastCoreWeek, true), label: L.keyToISO(lastCoreWeek, true), reason: '' };

    var reports = deadlines.map(function (d) {
      var req = (d.required || []).filter(function (id) { return byId[id] && !done[id]; });
      var needMin = req.reduce(function (s, id) { return s + byId[id].minutes; }, 0);
      var avail = 0, k = startKey, n = 0;
      while (n < 200) {
        var wkStart = L.keyToISO(k);
        if (wkStart > d.date) break;
        var cap = n === 0 ? capThis : BUFFER * regularMin;
        if (d.date < L.keyToISO(k, true)) {
          /* 截止落在本周中间：按剩余天数折算，避免高估「截止前还能排多少」 */
          var days = (new Date(d.date + 'T00:00:00Z') - new Date(wkStart + 'T00:00:00Z')) / 86400000 + 1;
          cap = cap * Math.min(1, Math.max(0, days / 7));
        }
        avail += cap;
        k = L.addWeeks(k, 1); n++;
      }
      var cum = 0, k2 = startKey, m = 0;
      while (cum < needMin && m < 200) {
        cum += m === 0 ? capThis : BUFFER * regularMin;
        k2 = L.addWeeks(k2, 1); m++;
      }
      var earliest = cum >= needMin && needMin > 0 ? L.keyToISO(L.addWeeks(k2, -1), true) : (needMin === 0 ? d.date : null);
      var short = Math.max(0, needMin - avail);
      return {
        id: d.id, label: d.label, date: d.date, scope: d.scope || 'official',
        requiredIds: req, needHours: r1(needMin / 60), availableHours: r1(avail / 60),
        shortfallHours: r1(short / 60), earliestFinish: earliest,
        alternatives: short > 0 ? [
          '先交最小成果：只做 ' + req.slice(0, 3).join('、') + (req.length > 3 ? ' 等必需项' : ''),
          '把选做任务移出本周，先保证必需项',
          '临时提高每周时间，或申请调整范围',
          '和导师确认哪些成果可以延后'
        ] : []
      };
    });

    var totalLeft = tasks.filter(function (t) { return !done[t.id]; })
      .reduce(function (s, t) { return s + t.minutes; }, 0);

    return {
      regularHours: regular,
      thisWeek: {
        weekKey: startKey, available: availThis, override: override !== null,
        logged: logged, capacityMin: Math.round(capThis), capacity: r1(capThis / 60),
        paused: availThis === 0, items: thisWeek.items
      },
      weeks: weeks,
      blocked: blocked,
      unscheduled: unscheduled,
      nextTask: nextTask,
      milestone: milestone,
      deadlineReports: reports,
      totalRemainingHours: r1(totalLeft / 60)
    };
  };

  /* ---------- WARM-01 虚拟开发板：微型语言解析（v1.7）
     新生第一次写程序，最常见的失败不是逻辑错，而是标点、大小写、括号。
     所以只允许 4 种语句，逐行解析；任何看不懂的行都返回「行号 + 修法」，
     且永远不可能写出死循环卡死页面（repeat 次数封顶、执行步数封顶）。 */
  L.warmParse = function (code) {
    function err(line, msg) { return { ok: false, line: line, msg: msg }; }

    function stripComment(s) { /* 去掉 // 注释，引号里的不算 */
      var q = null, out = '';
      for (var k = 0; k < s.length; k++) {
        var c = s[k];
        if (q) { out += c; if (c === q) q = null; }
        else if (c === '"' || c === "'") { q = c; out += c; }
        else if (c === '/' && s[k + 1] === '/') return out;
        else out += c;
      }
      return out;
    }
    function splitStatements(s) { /* 按引号外的分号拆成多条语句 */
      var parts = [], cur = '', q = null;
      for (var k = 0; k < s.length; k++) {
        var c = s[k];
        if (q) { cur += c; if (c === q) q = null; }
        else if (c === '"' || c === "'") { q = c; cur += c; }
        else if (c === ';') { parts.push(cur); cur = ''; }
        else cur += c;
      }
      parts.push(cur);
      return parts;
    }
    function fullWidthOutsideQuotes(s) { /* 引号外的全角字符 → 新手第一个坑 */
      var q = null;
      for (var k = 0; k < s.length; k++) {
        var c = s[k];
        if (q) { if (c === q) q = null; }
        else if (c === '"' || c === "'") q = c;
        else if (s.charCodeAt(k) > 0xFF) return c;
      }
      return null;
    }

    var lines = String(code || '').split('\n');
    var prog = [];
    var stack = [];
    var m, i, j, piece, fw;

    for (i = 0; i < lines.length; i++) {
      var pieces = splitStatements(stripComment(lines[i]));
      for (j = 0; j < pieces.length; j++) {
        piece = pieces[j].trim();
        if (!piece) continue;
        if (piece === '}') {
          if (!stack.length) return err(i + 1, '这个「}」前面没有对应的 repeat(次数) {。');
          var blk = stack.pop();
          (stack.length ? stack[stack.length - 1].body : prog).push(blk);
          continue;
        }
        if (piece === '{') return err(i + 1, '单独的「{」不能出现。循环要写成 repeat(次数) {，把要重复的动作用下一行写，最后一行单独写一个「}」。');
        if ((m = piece.match(/^repeat\s*\(\s*(\d+)\s*\)\s*\{\s*$/))) {
          stack.push({ repeat: Math.min(parseInt(m[1], 10), 200), body: [] });
          continue;
        }
        if ((m = piece.match(/^led\s*\(\s*(true|false)\s*\)$/))) {
          (stack.length ? stack[stack.length - 1].body : prog).push({ op: 'led', on: m[1] === 'true' });
          continue;
        }
        if ((m = piece.match(/^wait\s*\(\s*(\d+(?:\.\d+)?)\s*\)$/))) {
          (stack.length ? stack[stack.length - 1].body : prog).push({ op: 'wait', ms: Math.min(Math.max(parseFloat(m[1]), 0), 5000) });
          continue;
        }
        if ((m = piece.match(/^print\s*\(\s*"([^"]*)"\s*\)$/))) {
          (stack.length ? stack[stack.length - 1].body : prog).push({ op: 'print', text: m[1] });
          continue;
        }
        /* 认不出来：先给最可能的修法，再兜底 */
        fw = fullWidthOutsideQuotes(piece);
        if (fw) return err(i + 1, '代码里出现了中文或全角字符「' + fw + '」。写程序请把输入法切成英文（引号里的文字不受影响）。这是新手的第一个坑：中文标点和英文标点看起来几乎一样，程序却分得清清楚楚。');
        if (/^led/.test(piece)) return err(i + 1, 'led 的括号里只能填 true（亮）或 false（灭），而且是小写，例如 led(true)。');
        if (/^wait/.test(piece)) return err(i + 1, 'wait 的括号里必须是数字（毫秒），例如 wait(500) 表示等 0.5 秒。');
        if (/^print/.test(piece)) return err(i + 1, 'print 的文字要用英文双引号包住，例如 print("hello");。');
        if (/^repeat/.test(piece)) return err(i + 1, '循环这样写：repeat(5) { ——括号里是次数，后面跟一个 {，要重复的动作用下一行写，最后一行单独写一个 }。');
        return err(i + 1, '这一行我看不懂：「' + (piece.length > 24 ? piece.slice(0, 24) + '…' : piece) + '」。这块虚拟板只认识四种命令：led(true/false)、wait(毫秒)、print("文字")、repeat(次数) { … }。');
      }
    }
    if (stack.length) return err(lines.length, 'repeat 的「{」还缺少一个配对的「}」——每个 { 都要有一个 } 收尾。');
    if (!prog.length) return err(0, '程序是空的——至少写一条命令再运行。');
    return { ok: true, prog: prog };
  };

  /* 每周时间分配：6 / 8 / 10 用既有方案；2 / 4 / 自填按比例缩放，且任何模式都保留复盘 */
  L.allocationFor = function (hours) {
    var h = Number(hours) || 6;
    if (EHW.timeAllocation[h]) return EHW.timeAllocation[h];
    var base = EHW.timeAllocation[8];
    var k = h / 8;
    var items = base.items.map(function (i) {
      return { name: i.name, h: Math.max(0.5, Math.round(i.h * k * 2) / 2) };
    });
    return { label: h < 6 ? '精简路线' : (h > 10 ? '加强路线' : '标准路线'), items: items };
  };

  L.hoursRuleFor = function (hours) {
    var h = Number(hours) || 6;
    if (EHW.hoursRule[h]) return EHW.hoursRule[h];
    if (h < 6) return '每周时间较少：只排核心任务，保留复盘；拓展与加练先不做。';
    if (h > 10) return '每周时间较多：增加实验重复与数据分析，不一次塞入过多新技术。';
    return '显示标准任务。';
  };

  /* ---------- 起点三问 → 一条推荐（v1.8 §3） ----------
     只给一条推荐和简短理由，并写明预估时长、是否需要设备、完成条件和下一步。
     选「还不清楚」时不生成具体路线，改为先看方向卡与导学。 */
  L.startRecommend = function (a) {
    a = a || {};
    var want = a.want || 'unsure';
    var code = a.code || 'none';
    var hours = Number(a.hours) || 6;
    var device = a.device || 'unknown';
    var cLevel = { none: 'A', course: 'B', solo: 'D', unsure: 'A' }[code] || 'A';
    var base = {
      want: want, code: code, hours: hours, device: device,
      profilePatch: { cLevel: cLevel, weeklyHours: hours },
      pending: [],
      ai: { enabled: false, routes: [], mainRoute: null, level: {} }
    };
    var pending = base.pending;

    if (want === 'unsure') {
      return Object.assign(base, {
        direction: 'unsure',
        showDirections: true,
        title: '先各看一节导学，再决定方向',
        onboarding: 'OB-HW',
        reason: '你还不确定想从哪开始——这很正常。三节导学各 5—8 分钟，都不需要开发板；哪一节让你想继续，就从哪一节开始。',
        minutes: '每节约 5—8 分钟',
        needs: '不需要开发板，也不需要模型账号',
        done: '看完一节导学，能说出它解决什么问题',
        next: { label: '从「让设备动起来」开始', onboarding: 'OB-HW' }
      });
    }

    if (want === 'hardware') {
      if (device === 'board') pending.push('开发板型号待确认：知道型号后到「实验室成长」补上，路线会自动换成对应分支');
      if (device === 'phone') pending.push('暂时只有手机：先完成概念类导学与模拟练习；需要电脑的任务会标出「需要电脑」');
      if (device === 'none') pending.push('还没有开发板：先做虚拟开发板三节，拿到板子后从 W04 接着做');
      var altHw = code === 'solo' && device === 'board'
        ? { label: '已有基础？直接看 W04 跟做课', lesson: 'W04' }
        : (code === 'none' || code === 'unsure'
          ? { label: '完全没写过代码？先补 C 基础 W00A', week: 'W00A' }
          : { label: '先看虚拟开发板第 2 节：让灯按节奏闪', sim: 'SIM-2' });
      return Object.assign(base, {
        direction: 'hardware',
        title: '从「让设备动起来」开始',
        onboarding: 'OB-HW',
        reason: '你想先让设备动起来。第一节只看一件事：程序怎样让一盏灯改变状态——这是以后判断程序有没有跑成功的第一种现象。',
        minutes: '约 5 分钟',
        needs: '不需要开发板（网页演示设备）',
        done: '能选出熄灯动作，并说明灯是因为收到指令才改变',
        next: { label: '开始第一节导学', onboarding: 'OB-HW' },
        alt: altHw
      });
    }

    if (want === 'software') {
      base.ai = { enabled: true, routes: ['A'], mainRoute: 'A', level: { A: 'zero' } };
      if (device === 'phone') pending.push('暂时只有手机：导学与读数判断可以先做；写脚本和做页面需要电脑');
      return Object.assign(base, {
        direction: 'software',
        title: '从「做一个有用的软件」开始',
        onboarding: 'OB-SW',
        reason: '你想先做软件。第一节先看懂一件事：多一条记录，结果为什么会变——这是所有数据处理和页面的起点。',
        minutes: '约 5—8 分钟',
        needs: '不需要开发板；后续写脚本需要电脑',
        done: '能预判加入哪一条会超限，并说出依据是「和阈值比较」',
        next: { label: '开始第一节导学', onboarding: 'OB-SW' },
        alt: { label: '跳过导学，直接读一份实验数据（AI-EX-01）', task: 'AI-EX-01' }
      });
    }

    /* want === 'ai' */
    base.ai = { enabled: true, routes: ['C'], mainRoute: 'C', level: { C: 'zero' } };
    if (device === 'phone') pending.push('暂时只有手机：导学可以先做；调用模型和本地工具需要电脑');
    pending.push('模型调用条件可稍后补：没有模型账号时先用站内样例练判断');
    return Object.assign(base, {
      direction: 'ai',
      title: '从「用 AI 帮忙解决问题」开始',
      onboarding: 'OB-AI',
      reason: '你想先学会用 AI。第一节不教怎么提问，而是教更重要的一件事：这条回答的依据在哪里。',
      minutes: '约 5—8 分钟',
      needs: '不需要模型账号（站内样例）',
      done: '能找到原句，并选择「需核对另一块板的说明」',
      next: { label: '开始第一节导学', onboarding: 'OB-AI' },
      alt: { label: '跳过导学，直接给答案找依据（AI-EX-03）', task: 'AI-EX-03' }
    });
  };

  /* 常规预算与本周临时预算：统一读取同一份有效值（§6 S5） */
  L.budget = function (s) {
    s = s || {};
    var ai = s.ai || {};
    var regular = Number(ai.regularHours != null ? ai.regularHours : (s.profile || {}).weeklyHours) || 0;
    var ov = ai.weekOverride && ai.weekOverride.weekKey ? ai.weekOverride : null;
    return { regular: regular, override: ov };
  };

  /* 已选择「加入本周」的导学，生成可追踪任务（§6 S1）；加入后只出现一次 */
  L.onboardingTaskList = function (added) {
    return (EHW.onboarding || []).filter(function (o) { return added && added[o.id]; }).map(function (o) {
      return {
        id: o.id, minutes: o.minutesNum || 6, deps: [], cond: null, type: 'core',
        contiguous: false, route: 'ob', title: o.name, onboarding: true
      };
    });
  };

  EHW.logic = L;
})();
