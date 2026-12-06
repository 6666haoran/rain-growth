/* 计算机与 AI 实践 · 第二批与第三批补全
   第二批：软件开发 / 多模态 / 智能体三条路线补全；看板与排错助手的最小方案步骤；大创示例
   第三批：模型原理与算法竞赛完整路线；可穿戴实验；团队分工与材料清单
   依赖：需在 data-ai.js 之后加载。任务 ID 保持稳定，只追加不改写。 */
window.EHW = window.EHW || {};

(function () {
  var ADD = {
    A: [
      { id: 'AI-A-07', stage: 'SQL、HTTP', title: '请求一个公开接口并取出字段', minutes: 45, deps: ['AI-A-02'], cond: 'computer', type: 'core', level: 'script',
        steps: ['用 Python 请求一个公开接口（无需密钥的示例接口）', '打印状态码和返回内容', '取出指定字段并打印', '故意把地址写错一次，观察失败时的返回'],
        acceptance: ['能取出指定字段', '能说明请求失败时看到了什么', '代码里有失败处理'], project: '实验数据看板' },
      { id: 'AI-A-08', stage: '接口和网页', title: '给看板加上「格式错误」的明确提示', minutes: 40, deps: ['AI-A-04'], cond: 'computer', type: 'core', level: 'script',
        steps: ['上传一份缺列的 CSV', '让页面指出缺了哪一列', '上传一份数值列有文字的 CSV', '给出能照着改的提示'],
        acceptance: ['两种错误都有明确提示', '提示说明了怎么改', '正常 CSV 不受影响'], project: '实验数据看板' },
      { id: 'AI-A-09', stage: '测试与部署', title: '写一份别人能照着跑的运行说明', minutes: 35, deps: ['AI-A-05'], cond: 'computer', type: 'core', level: 'app',
        steps: ['写清环境要求（Python 版本、依赖）', '写清启动命令和访问地址', '写清一个正常示例和一个失败示例', '让同学按说明跑一遍'],
        acceptance: ['同学按说明能跑起来', '说明里有失败示例', '没有遗漏依赖'], project: '实验数据看板' },
      { id: 'AI-A-10', stage: '测试与部署', title: '把两批数据放在一起对比并导出', minutes: 60, deps: ['AI-A-06'], cond: 'computer', type: 'optional', level: 'app',
        steps: ['导入两批数据', '画出对比曲线并标注差异', '导出图和结论'],
        acceptance: ['能说明两批数据的差异', '导出文件可打开'], project: '实验数据看板' }
    ],
    B: [
      { id: 'AI-B-05', stage: '图像输入', title: '整理 10 张截图并标注可靠字段', minutes: 50, deps: ['AI-B-01'], cond: 'computer', type: 'core', level: 'script',
        steps: ['收集 10 张不同清晰度的串口截图', '人工标注每张能读清的字段', '把「读不清」的字段单独标出', '存成一张表'],
        acceptance: ['10 张都有标注', '读不清的字段单独标出', '标注表能被人看懂'], project: '实验图文排错助手' },
      { id: 'AI-B-06', stage: '验证返回字段', title: '把模型输出和人工答案逐项对比', minutes: 60, deps: ['AI-B-02'], cond: 'model', type: 'core', level: 'script',
        steps: ['对 10 张截图跑一遍模型', '把输出写进表格', '逐项和人工标注对比', '统计正确、错误、拒答各多少'],
        acceptance: ['有对比表', '统计了正确/错误/拒答', '能指出最常错在哪'], project: '实验图文排错助手', fallbackId: 'AI-B-05' },
      { id: 'AI-B-07', stage: '比较效果', title: '记录耗时与调用成本', minutes: 40, deps: ['AI-B-06'], cond: 'model', type: 'core', level: 'app',
        steps: ['记录每张图的处理耗时', '记录调用次数与费用（如果是付费接口）', '算一次完整评测的成本', '写一句「值不值」的结论'],
        acceptance: ['有耗时与成本记录', '结论有数据支持'], project: '实验图文排错助手', fallbackId: 'AI-B-05' },
      { id: 'AI-B-08', stage: '比较效果', title: '写一份评测小结并留档', minutes: 45, deps: ['AI-B-07'], cond: 'computer', type: 'optional', level: 'app',
        steps: ['汇总正确率、拒答率、耗时、成本', '写清什么情况下不能信模型', '把评测表和小结存到材料里'],
        acceptance: ['小结有数据', '能指导后续使用'], project: '实验图文排错助手' }
    ],
    C: [
      { id: 'AI-C-05', stage: '查手册', title: '把排错案例整理成 20 条', minutes: 70, deps: ['AI-C-01'], cond: 'computer', type: 'core', level: 'script',
        steps: ['从 STM32 跟做课的「常见卡点」里挑 20 条', '每条写清现象、原因、检查步骤', '标注资料出处', '存成可检索的文本'],
        acceptance: ['20 条都有现象/原因/步骤', '每条有出处', '能被检索到'], project: '实验图文排错助手' },
      { id: 'AI-C-06', stage: '串联查询', title: '给助手加「信息不足」分支', minutes: 60, deps: ['AI-C-03'], cond: 'model', type: 'core', level: 'app',
        steps: ['构造 3 个资料里查不到的问题', '让助手说明信息不足并列出要补问的内容', '确认它没有硬答'],
        acceptance: ['3 个问题都不硬答', '都列出了要补问的信息'], project: '实验图文排错助手', fallbackId: 'AI-C-05' },
      { id: 'AI-C-07', stage: '处理失败', title: '做一次工具回归测试', minutes: 60, deps: ['AI-C-04'], cond: 'model', type: 'core', level: 'app',
        steps: ['固定 10 个问题作为回归集', '改动前后各跑一遍', '对比结果差异', '把差异记进材料'],
        acceptance: ['有回归集和两次结果', '差异有记录'], project: '实验图文排错助手', fallbackId: 'AI-C-05' },
      { id: 'AI-C-08', stage: '处理失败', title: '把助手做成能演示的小工具', minutes: 60, deps: ['AI-C-07'], cond: 'computer', type: 'optional', level: 'app',
        steps: ['做一个简单输入框和结果区', '显示引用的原文段落', '录一段 1 分钟演示'],
        acceptance: ['能输入问题并看到带引用的回答', '有演示记录'], project: '实验图文排错助手' }
    ],
    D: [
      { id: 'AI-D-02', stage: 'Python、数学基础', title: '用 NumPy 读数据并算统计量', minutes: 45, deps: [], cond: 'computer', type: 'core', level: 'zero',
        steps: ['读入样例动作数据', '算每一列的均值、最大值、标准差', '画出两列的散点图', '说出哪一列更能区分动作'],
        acceptance: ['统计量算对', '能说出哪一列更有区分度'], project: '可穿戴动作分类' },
      { id: 'AI-D-03', stage: '特征与分类', title: '算混淆矩阵并和规则基线对比', minutes: 60, deps: ['AI-D-01', 'AI-D-02'], cond: 'computer', type: 'core', level: 'script',
        steps: ['把规则分类的结果整理成混淆矩阵', '写一个简单分类模型（决策树或逻辑回归）', '在同一份数据上对比两者', '写出「模型好在哪里」'],
        acceptance: ['有混淆矩阵', '和基线是同一份数据同一套指标', '能说出提升多少'], project: '可穿戴动作分类' },
      { id: 'AI-D-04', stage: '独立评测', title: '按人员或批次划分测试集', minutes: 60, deps: ['AI-D-03'], cond: 'computer', type: 'core', level: 'script',
        steps: ['把数据按采集人员或批次分组', '用一部分组训练、另一部分组测试', '对比「随机划分」和「按组划分」的结果差异', '解释为什么按组划分更可信'],
        acceptance: ['两种划分都跑了', '能解释数据泄漏'], project: '可穿戴动作分类' },
      { id: 'AI-D-05', stage: '独立评测', title: '做一次错误分析', minutes: 50, deps: ['AI-D-04'], cond: 'computer', type: 'core', level: 'app',
        steps: ['找出分错的样本', '看它们有什么共同点（哪类动作、哪种条件）', '写一条改进方向', '记录到材料'],
        acceptance: ['列出了错例的共同点', '改进方向有依据'], project: '可穿戴动作分类' },
      { id: 'AI-D-06', stage: 'PyTorch 与 Transformer 进阶', title: '用 PyTorch 训练一个小模型', minutes: 90, deps: ['AI-D-05'], cond: 'computer', type: 'core', level: 'app',
        steps: ['把数据转成张量', '搭一个两层网络', '训练并记录损失变化', '在测试集上评估'],
        acceptance: ['训练能跑通', '损失下降', '测试集有指标'], project: '可穿戴动作分类' },
      { id: 'AI-D-07', stage: 'PyTorch 与 Transformer 进阶', title: '复现实验并做一次消融', minutes: 90, deps: ['AI-D-06'], cond: 'computer', type: 'optional', level: 'app',
        steps: ['固定随机种子复现一次结果', '去掉一个特征或一层再跑', '对比两次结果', '写一句结论'],
        acceptance: ['结果可复现', '消融对比有记录'], project: '可穿戴动作分类' }
    ],
    E: [
      { id: 'AI-E-02', stage: '枚举、排序、二分、前缀和', title: '排序与自定义比较', minutes: 40, deps: ['AI-E-01'], cond: 'computer', type: 'core', level: 'zero',
        steps: ['写一个自定义比较的排序', '处理相同值的稳定顺序', '写出 3 个边界用例'],
        acceptance: ['排序结果正确', '边界用例能说明为什么'], project: '校园路线查询' },
      { id: 'AI-E-03', stage: '枚举、排序、二分、前缀和', title: '二分查找与边界处理', minutes: 45, deps: ['AI-E-02'], cond: 'computer', type: 'core', level: 'script',
        steps: ['写出左闭右开和左闭右闭两种写法', '处理找不到的情况', '用 3 个边界用例验证'],
        acceptance: ['两种写法都能过', '找不到时返回正确'], project: '校园路线查询' },
      { id: 'AI-E-04', stage: '枚举、排序、二分、前缀和', title: '前缀和与差分', minutes: 50, deps: ['AI-E-03'], cond: 'computer', type: 'core', level: 'script',
        steps: ['用前缀和回答区间求和', '用差分处理区间更新', '对比暴力做法的时间'],
        acceptance: ['区间求和正确', '能说明为什么快'], project: '校园路线查询' },
      { id: 'AI-E-05', stage: '搜索、图、动态规划', title: '用搜索求校园最短路线', minutes: 70, deps: ['AI-E-04'], cond: 'computer', type: 'core', level: 'script',
        steps: ['把校园示意地图建成图', '用广度优先搜索求最少步数路线', '处理不可达情况', '输出路线'],
        acceptance: ['能给出最短路线', '不可达时有明确提示'], project: '校园路线查询' },
      { id: 'AI-E-06', stage: '搜索、图、动态规划', title: '带权最短路与规模对比', minutes: 80, deps: ['AI-E-05'], cond: 'computer', type: 'core', level: 'app',
        steps: ['给边加上长度权重', '实现 Dijkstra', '对比不同规模下的耗时', '写复杂度说明'],
        acceptance: ['带权最短路正确', '有复杂度和耗时对比'], project: '校园路线查询' },
      { id: 'AI-E-07', stage: '搜索、图、动态规划', title: '动态规划入门', minutes: 80, deps: ['AI-E-06'], cond: 'computer', type: 'core', level: 'app',
        steps: ['写一个经典递推题', '先写记忆化再写递推', '对比两者'],
        acceptance: ['两种写法结果一致', '能说出状态含义'], project: '校园路线查询' },
      { id: 'AI-E-08', stage: '限时模拟', title: '做一次限时题组并复盘', minutes: 120, deps: ['AI-E-07'], cond: 'computer', type: 'core', level: 'app',
        steps: ['连续做 3 道题，限时 2 小时', '记录每题用时和是否做出', '复盘卡住的点', '把错题记进材料'],
        acceptance: ['有 3 题的用时记录', '有复盘结论'], project: '校园路线查询' },
      { id: 'AI-E-09', stage: '限时模拟', title: '组队分工与模拟赛', minutes: 90, deps: ['AI-E-08'], cond: 'team', type: 'optional', level: 'app',
        steps: ['三人分工（读题、编码、测试）', '模拟一次 3 小时团队赛', '赛后复盘分工是否合理'],
        acceptance: ['有分工记录', '有赛后复盘'], project: '校园路线查询' }
    ]
  };

  var START = {
    D: { zero: 'AI-D-01', script: 'AI-D-03', app: 'AI-D-05' },
    E: { zero: 'AI-E-01', script: 'AI-E-03', app: 'AI-E-06' }
  };

  EHW.ai.routes.forEach(function (r) {
    var extra = ADD[r.id] || [];
    extra.forEach(function (t) { r.tasks.push(t); });
    if (START[r.id]) {
      r.startByLevel = START[r.id];
      r.entryOnly = false;      /* 第三批：D / E 补全为完整路线 */
    }
  });

  /* ---------- 最小方案步骤（第二批：看板与排错助手） ---------- */
  var MVP = {
    'AI-P1': [
      '能上传一份 CSV（时间、数值、单位三列）',
      '用表格或图表库画出一条曲线',
      '格式错误时指出缺哪一列、怎么改',
      '把结论和图存成可提交的材料'
    ],
    'AI-P2': [
      '覆盖三类故障：下载失败、灯无反应、串口无输出',
      '文字查询返回检查步骤，并附原文引用',
      '资料不足时列出要补问的信息，不硬答',
      '留 20 条案例做试测，记录错答'
    ],
    'AI-P3': [
      '用示例惯性数据区分两三类动作',
      '同时给出规则法基线和简单模型的结果',
      '按人员或批次划分测试集',
      '输出混淆矩阵和错误分析'
    ],
    'AI-P4': [
      '把校园示意地图建成图（点、边、长度）',
      '给出最短路线并处理不可达',
      '写清边界测试和复杂度',
      '录一段演示'
    ]
  };
  EHW.ai.projects.forEach(function (p) { if (MVP[p.id]) p.mvpSteps = MVP[p.id]; });

  /* ---------- 大创示例（第二批） ---------- */
  EHW.ai.dachuangExample = {
    title: '面向 STM32 入门实验的图文排错辅助与评估',
    question: '在相同的资料和案例下，加入截图能否提高故障定位准确率？',
    steps: [
      '先限定三类问题（下载失败、灯无反应、串口无输出），整理 20–30 个案例做试测，包含板卡不匹配、图片模糊、资料缺失等情形；标明哪些是自制样例、哪些是获准使用的真实记录。',
      '对比三种方式：关键词搜索、带引用的文字辅助、带截图的图文辅助。两个模型版本共用同一模型、手册和评测条件，并记录配置。',
      '开发样例与最终测试分开；按同一评分表记录定位是否正确、引用是否支持建议、资料不足时是否恰当处理；保存完成时间、错误类型与失败案例。',
      '项目详情关联四件成果：研究问题与假设、可运行原型、原始评测记录、演示。'
    ],
    roles: ['界面与数据', '板卡与案例', '模型与评测'],
    link: 'AI-P2',
    evidence: '案例集、评分表、原始评测记录、失败案例、演示',
    caution: '小样本用于发现问题和估计方向，不要把结论写成「已经证明」。'
  };

  /* ---------- 团队分工与材料清单（第三批） ---------- */
  EHW.ai.teamRoles = [
    { role: '界面与数据', detail: '上传、曲线、表格、材料留档；数据整理与划分' },
    { role: '板卡与案例', detail: '跟做课复现、案例采集、板卡与接线确认' },
    { role: '模型与评测', detail: '提示与工具调用、评测集、评分表、错误分析' }
  ];

  EHW.ai.teamMaterials = [
    '研究问题与假设（一句话 + 可验证）',
    '可运行原型（别人按说明能跑起来）',
    '原始评测记录（含失败案例）',
    '演示（1–2 分钟，能复现一个正常结果和一个失败结果）',
    '分工说明（每人负责什么）'
  ];

  /* ---------- 可穿戴实验（第三批） ---------- */
  EHW.ai.wearable = {
    title: '可穿戴动作分类实验',
    goal: '用惯性传感器示例数据区分两三类动作，并对比规则法与简单模型。',
    steps: [
      '采集说明：记录佩戴位置、采样率、每类动作的采集时长',
      '数据划分：按人员或批次划分训练与测试，避免同一段数据两边都出现',
      '基线：先用阈值规则做一版，作为对照',
      '模型：再用一个简单分类模型，和基线在同一套指标下比较',
      '结果：输出混淆矩阵，并做一次错误分析'
    ],
    link: 'AI-P3',
    hardware: '可接项目 E 的真实 IMU 数据；没有硬件时先用站内示例数据把流程走通。',
    caution: '定位为运动记录与训练反馈，不做医疗诊断结论。'
  };
})();
