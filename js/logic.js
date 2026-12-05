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
      allocation: EHW.timeAllocation[hours],
      hoursRule: EHW.hoursRule[hours],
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

  EHW.logic = L;
})();
