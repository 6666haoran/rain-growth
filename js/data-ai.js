/* 计算机与 AI 实践专题（依据《雨成长网站改版设计》V1.0）
   首批：专题入口、能力检查、3 个短练习、五条路线（任务带稳定 ID / 依赖 / 条件 / 验收）。
   赛事卡只写核实过的信息；未核实的标「待核验」，不编造截止时间。 */
window.EHW = window.EHW || {};

EHW.ai = {
  id: 'ai',
  name: '计算机与 AI 实践',
  intro: '从一份实验数据开始。你可以做网页、让模型读截图，或做一个会查手册的助手。',
  primaryBtn: '开始第一个练习',
  secondaryBtn: '查看所有方向',
  fallbackTask: 'AI-EX-01',
  scriptsEntry: 'AI-A-01',
  scriptEntryLabel: '我已经会写脚本',
  noAccountNote: '首批练习用站内样例或你自己的电脑就能开始，不需要模型账号；需要真实模型或实物的地方会标出「待条件」。',

  /* ---------- 能力检查（可跳过，5–10 分钟） ---------- */
  abilityCheck: [
    {
      id: 'ab-code', name: '编程与文件', decides: '是否需要先补 Python 语法和文件处理',
      question: '给你一个函数和 5 行 CSV 读数，你能：',
      options: [
        { id: 'zero', name: '还不会写代码，需要从头学', level: 'zero' },
        { id: 'read', name: '能读懂，改一个数字或条件再运行', level: 'zero' },
        { id: 'write', name: '能自己写循环读文件并算出最大值', level: 'script' },
        { id: 'own', name: '能独立写脚本处理文件，并处理格式错误', level: 'app' }
      ]
    },
    {
      id: 'ab-api', name: '接口与调试', decides: '用固定样例、真实接口，还是工具调用练习',
      question: '看到一个接口返回的 JSON，你能：',
      options: [
        { id: 'zero', name: '看不懂，需要先解释什么是接口', level: 'zero' },
        { id: 'field', name: '能取出其中一个字段', level: 'script' },
        { id: 'fail', name: '能取出字段，并说明请求失败时怎么办', level: 'app' },
        { id: 'tool', name: '能把多个接口串起来做成一个工具', level: 'app' }
      ]
    },
    {
      id: 'ab-proj', name: '项目能力', decides: '从跟做、独立实现，还是部署与评测切入',
      question: '你做过的项目，能让同学：',
      options: [
        { id: 'zero', name: '还没有自己的项目', level: 'zero' },
        { id: 'run', name: '按我的说明跑起来', level: 'script' },
        { id: 'demo', name: '跑起来，并演示一种异常输入', level: 'app' },
        { id: 'deploy', name: '部署上线，并给出测试结果', level: 'app' }
      ]
    },
    {
      id: 'ab-cond', name: '实际条件', decides: '更换练习、识别项目阻碍或调整时间',
      question: '你现在的条件（可多选）：',
      multi: true,
      options: [
        { id: 'computer', name: '有能写代码的电脑' },
        { id: 'python', name: '电脑上有 Python' },
        { id: 'model', name: '有可用的模型调用环境' },
        { id: 'board', name: '有开发板' },
        { id: 'data', name: '有可用的实验数据' },
        { id: 'team', name: '有队友或导师' }
      ]
    }
  ],

  levels: {
    zero: { name: '零基础', teach: '给起始文件、示例输入和预期输出', accept: '能独立改一个输入，重新运行并解释结果' },
    script: { name: '会写脚本', teach: '给任务说明、输入输出和少量样例', accept: '正常输入有正确结果，异常输入有明确反馈' },
    app: { name: '能做应用', teach: '从部署、测试、数据来源、成本或对照评测切入', accept: '同学按说明能运行，能复现正常结果和一个失败案例' }
  },

  /* ---------- 首版可直接上站的三个练习 ---------- */
  exercises: [
    {
      id: 'AI-EX-01', route: 'A', shared: ['A', 'B'], minutes: 20, type: 'core', level: 'zero',
      title: '从实验 CSV 找出超限值',
      want: '我想先读懂一份实验数据',
      outcome: '一句结论 + 一份表格截图或脚本输出',
      data: [24.5, 25.1, 30.8, 28.2, 29.0], threshold: 30, unit: '℃',
      brief: '下面是 5 条虚构的温度记录。找出最大值，并标出所有大于 30 的行。',
      steps: [
        '在表里找出最大值，说出是第几条、多少度。',
        '标出所有大于 30 的行。',
        '写一句结论（例如「有 1 条超限，出现在第 3 条」）。',
        '（选做）会写代码的话，用 Python 重做一遍，输出结果要和手算一致。'
      ],
      acceptance: [
        '能说出最大值是第几条、多少度',
        '标出了全部超限行',
        '写下一句结论',
        '（选做）脚本输出与手算一致'
      ],
      answer: '参考结论：最大值 30.8 ℃（第 3 条）；大于 30 的只有第 3 条。',
      next: 'AI-A-02',
      link: '这就是「实验数据看板」的第一步：读数据 → 找异常 → 给结论。',
      evidenceHint: '把结论和表格截图（或脚本输出）存到「我的进度」的材料里。'
    },
    {
      id: 'AI-EX-02', route: 'B', shared: ['B'], minutes: 20, type: 'core', level: 'zero',
      title: '判断串口截图里读得出什么',
      want: '我想让模型看懂截图',
      outcome: '两份对照答案，读不清的字段标「无法确认」',
      brief: '同一份串口输出有清晰版和模糊版两张截图。对照两张图，分别填写能看到的序号、读数和不确定的字段。',
      steps: [
        '先只看清晰版：抄下能看到的序号和读数。',
        '再看模糊版：哪些字段还读得出来？哪些读不准？',
        '把读不准的字段明确写成「无法确认」，不要猜。',
        '写一句结论：模糊到什么程度，模型和人都会读错？'
      ],
      acceptance: [
        '两份对照答案都填了',
        '读不清的字段标了「无法确认」而不是猜',
        '写下一句关于「模糊到什么程度会读错」的结论'
      ],
      answer: '参考做法：清晰版能读全；模糊版通常只剩序号可辨，读数需要标「无法确认」。',
      next: 'AI-B-02',
      link: '这是「实验图文排错助手」的评测起点：先知道人读不清什么，再看模型会不会读错。',
      evidenceHint: '把两份对照答案存到「我的进度」的材料里。',
      needsSample: true
    },
    {
      id: 'AI-EX-03', route: 'C', shared: ['C'], minutes: 30, type: 'core', level: 'zero',
      title: '查一次实验手册',
      want: '我想做一个会查资料的助手',
      outcome: '资料标题、段落位置和检查步骤',
      brief: '下面有两条「串口无输出」案例卡。先确认案例的板卡，再在资料里找到对应说明，写出一条有依据的检查建议。',
      steps: [
        '读案例卡 A（板卡已确认）：找到对应资料，写出资料标题和段落位置。',
        '根据资料写出一条检查步骤，并说明依据是哪一句。',
        '读案例卡 B（板卡未知）：列出还需要补问哪些信息，不要硬给结论。',
        '把两条案例的答案放在一起对比：信息足够和不足时，处理方式有什么不同？'
      ],
      acceptance: [
        '写出了资料标题和段落位置',
        '检查步骤有原文依据',
        '信息不足时列出了要补问的信息，没有硬给结论'
      ],
      answer: '参考要点：板卡已确认 → 按型号查对应章节；板卡未知 → 先问型号、工具链和现象，再查。',
      next: 'AI-C-02',
      link: '这是「实验图文排错助手」的最小版本：查资料 → 给有依据的步骤 → 知道什么时候信息不足。',
      evidenceHint: '把资料标题、段落位置和检查步骤存到「我的进度」的材料里。',
      needsSample: true
    }
  ],

  /* 练习用的样例卡（站内提供，不需要外部资源） */
  samples: {
    serialClear: {
      name: '串口输出 · 清晰版',
      lines: ['count=1', 'count=2', 'count=3', 'count=4', 'count=5'],
      note: '每行都能读清序号和数字。'
    },
    serialBlur: {
      name: '串口输出 · 模糊版',
      lines: ['c□unt=1', 'c□unt=2', 'c□unt=□', 'c□unt=4', 'c□unt=5'],
      note: '字母被压缩成方块；第 3 条的读数完全糊掉。真实截图里这类情况很常见。'
    },
    caseKnown: {
      name: '案例卡 A · 板卡已确认',
      text: '现象：串口助手完全收不到数据。板卡：STM32F103C8T6，工具链：标准外设库，串口模块：CH340。资料：《STM32 入门手册》第 5 章「串口无输出的排查」：① 确认 TX/RX 交叉接线；② 确认共地；③ 确认波特率两端一致（115200）；④ 确认串口号选对。'
    },
    caseUnknown: {
      name: '案例卡 B · 板卡未知',
      text: '现象：串口助手完全收不到数据。其他信息：同学说「板子上有个小方盒，线接了四根」，型号、工具链、波特率、串口模块都不清楚。'
    }
  },

  /* ---------- 五条课程路线 ---------- */
  routes: [
    {
      id: 'A', name: '软件开发', color: 'brand',
      levelFrom: ['ab-code', 'ab-proj'],
      want: '我想做一个能用的网页或工具',
      firstOutcome: '导入一份 CSV 并画出曲线的小网页',
      startCond: '有电脑即可',
      stages: ['Python、Git', 'SQL、HTTP', '接口和网页', '测试与部署'],
      startByLevel: { zero: 'AI-A-01', script: 'AI-A-03', app: 'AI-A-05' },
      tasks: [
        { id: 'AI-A-01', stage: 'Python、Git', title: '改一段脚本，读取记录并输出最大值', minutes: 40, deps: [], cond: 'computer', type: 'core', level: 'zero',
          steps: ['打开起始文件，读懂每一行在做什么', '把固定的 5 个数字改成从 CSV 读取', '输出最大值和它的行号', '改一个输入重新运行，解释结果为什么变'],
          acceptance: ['脚本能运行并输出最大值', '能解释改动的那一行', '换一份数据结果仍然正确'], project: '实验数据看板' },
        { id: 'AI-A-02', stage: 'Python、Git', title: '用 Git 保存第一次版本', minutes: 25, deps: ['AI-A-01'], cond: 'computer', type: 'core', level: 'zero',
          steps: ['初始化仓库', '提交一次，写清改了什么', '再改一处，看 diff'],
          acceptance: ['有至少两次提交', '提交说明能看懂'], project: '实验数据看板' },
        { id: 'AI-A-03', stage: 'SQL、HTTP', title: '把读数存进一张表并查询', minutes: 60, deps: ['AI-A-02'], cond: 'computer', type: 'core', level: 'script',
          steps: ['建一张读数表（时间、数值、单位）', '把 CSV 导入', '查出超过阈值的记录'],
          acceptance: ['能查出超限记录', '能解释查询语句'], project: '实验数据看板' },
        { id: 'AI-A-04', stage: '接口和网页', title: '做一个能上传并查询 CSV 的网页', minutes: 90, deps: ['AI-A-03'], cond: 'computer', type: 'core', level: 'script',
          steps: ['做一个上传表单', '显示表格和一条曲线', '格式错误时给出明确提示'],
          acceptance: ['正常 CSV 能显示曲线', '格式错误有明确反馈'], project: '实验数据看板' },
        { id: 'AI-A-05', stage: '测试与部署', title: '给网页加测试并部署出去', minutes: 90, deps: ['AI-A-04'], cond: 'computer', type: 'core', level: 'app',
          steps: ['写 2 个正常用例和 1 个异常用例', '按说明部署到静态托管', '让同学按说明跑一遍'],
          acceptance: ['三个用例都能通过', '同学按说明能运行'], project: '实验数据看板' },
        { id: 'AI-A-06', stage: '测试与部署', title: '对比两批数据并导出结果', minutes: 60, deps: ['AI-A-05'], cond: 'computer', type: 'optional', level: 'app',
          steps: ['导入两批数据', '画出对比曲线', '导出结论和图'],
          acceptance: ['能说明两批数据的差异', '导出文件可打开'], project: '实验数据看板' }
      ]
    },
    {
      id: 'B', name: '多模态应用', color: 'ok',
      levelFrom: ['ab-code', 'ab-api', 'ab-proj'],
      want: '我想让程序看懂图片',
      firstOutcome: '让模型读一张截图，输出固定字段并核对',
      startCond: '先做人工对照练习；真实模型调用需要环境',
      stages: ['文本输入', '图像输入', '验证返回字段', '比较效果'],
      startByLevel: { zero: 'AI-EX-02', script: 'AI-B-02', app: 'AI-B-03' },
      tasks: [
        { id: 'AI-B-01', stage: '文本输入', title: '人工对照清晰与模糊截图，标出可靠读数', minutes: 20, deps: [], cond: 'computer', type: 'core', level: 'zero',
          steps: ['完成 AI-EX-02 的人工对照', '把「读得清」和「读不清」分开列出'],
          acceptance: ['两份对照答案完整', '不确定的字段标了「无法确认」'], project: '实验图文排错助手' },
        { id: 'AI-B-02', stage: '图像输入', title: '调用图像模型，输出固定字段', minutes: 70, deps: ['AI-B-01'], cond: 'model', type: 'core', level: 'script',
          steps: ['准备 3 张清晰截图', '让模型输出序号、读数、单位三个字段', '逐项和人工答案对比'],
          acceptance: ['输出字段格式固定', '能和人工答案逐项对照'], project: '实验图文排错助手', fallbackId: 'AI-B-01' },
        { id: 'AI-B-03', stage: '验证返回字段', title: '检查模型会不会「自信地读错」', minutes: 60, deps: ['AI-B-02'], cond: 'model', type: 'core', level: 'app',
          steps: ['给 3 张模糊截图', '记录模型是否拒答或给出错误读数', '写一句结论：什么情况下不能信模型'],
          acceptance: ['有错读或拒答的记录', '结论有数据支持'], project: '实验图文排错助手', fallbackId: 'AI-B-01' },
        { id: 'AI-B-04', stage: '比较效果', title: '按图像质量做一次评测', minutes: 90, deps: ['AI-B-03'], cond: 'model', type: 'optional', level: 'app',
          steps: ['准备 10 张不同清晰度的截图', '记录正确率、拒答率、耗时', '写一份评测小结'],
          acceptance: ['有评测表', '结论能指导后续使用'], project: '实验图文排错助手' }
      ]
    },
    {
      id: 'C', name: '智能体开发', color: 'warn',
      levelFrom: ['ab-api', 'ab-proj'],
      want: '我想做一个会查手册的助手',
      firstOutcome: '一个只读手册的查询工具，能给出有依据的步骤',
      startCond: '先做查资料练习；真实工具调用需要环境',
      stages: ['查手册', '调一个工具', '串联查询', '处理失败'],
      startByLevel: { zero: 'AI-EX-03', script: 'AI-C-02', app: 'AI-C-03' },
      tasks: [
        { id: 'AI-C-01', stage: '查手册', title: '用关键词把一个问题匹配到相关资料', minutes: 30, deps: [], cond: 'computer', type: 'core', level: 'zero',
          steps: ['完成 AI-EX-03 的查资料练习', '把问题改写成 3 个搜索关键词', '确认找到的资料确实相关'],
          acceptance: ['能找到相关资料', '能说明为什么相关'], project: '实验图文排错助手' },
        { id: 'AI-C-02', stage: '调一个工具', title: '加一个只读手册的查询工具', minutes: 80, deps: ['AI-C-01'], cond: 'computer', type: 'core', level: 'script',
          steps: ['把 3 篇资料整理成可检索的文本', '写一个查询函数：输入问题，输出相关段落', '记录每次查询'],
          acceptance: ['能返回相关段落', '查不到时有明确提示'], project: '实验图文排错助手', fallbackId: 'AI-C-01' },
        { id: 'AI-C-03', stage: '串联查询', title: '让助手先查资料再回答，并附原文引用', minutes: 90, deps: ['AI-C-02'], cond: 'model', type: 'core', level: 'app',
          steps: ['把查询工具接给模型', '要求回答必须附原文引用', '用 5 个问题测试'],
          acceptance: ['回答带原文引用', '引用确实支持结论'], project: '实验图文排错助手', fallbackId: 'AI-C-02' },
        { id: 'AI-C-04', stage: '处理失败', title: '处理空结果和错误', minutes: 60, deps: ['AI-C-03'], cond: 'model', type: 'core', level: 'app',
          steps: ['构造一个查不到资料的问题', '让助手说明信息不足并列出要补问的内容', '构造一次工具报错'],
          acceptance: ['空结果时不硬答', '报错时有明确反馈'], project: '实验图文排错助手', fallbackId: 'AI-C-02' }
      ]
    },
    {
      id: 'D', name: '模型原理与研究', color: 'brand',
      levelFrom: ['ab-code'],
      want: '我想知道模型是怎么学会的',
      firstOutcome: '用样例动作数据做一次规则分类，并和简单模型对比',
      startCond: '需要 Python 基础；首批只给入门任务和进阶地图',
      stages: ['Python、数学基础', '特征与分类', '独立评测', 'PyTorch 与 Transformer 进阶'],
      startByLevel: { zero: 'AI-D-01', script: 'AI-D-01', app: 'AI-D-02' },
      entryOnly: true,
      tasks: [
        { id: 'AI-D-01', stage: '特征与分类', title: '用样例动作数据做规则分类', minutes: 60, deps: [], cond: 'computer', type: 'core', level: 'zero',
          steps: ['读入样例动作数据（加速度均值、峰值）', '写一条阈值规则做分类', '数一数分错了几个'],
          acceptance: ['规则能跑通', '能说出分错的原因'], project: '可穿戴动作分类' }
      ],
      map: [
        { stage: 'Python、数学基础', items: ['数组与统计量', '线性代数直观理解', '用 NumPy 处理数据'] },
        { stage: '特征与分类', items: ['特征是什么', '规则基线', '简单分类模型', '混淆矩阵'] },
        { stage: '独立评测', items: ['按人员或批次划分测试集', '避免数据泄漏', '错误分析'] },
        { stage: 'PyTorch 与 Transformer 进阶', items: ['张量与自动求导', '训练一个小模型', '注意力机制入门'] }
      ]
    },
    {
      id: 'E', name: '算法竞赛', color: 'ok',
      levelFrom: ['ab-code'],
      want: '我想参加限时编程比赛',
      firstOutcome: '完成一道数组题并写出边界用例',
      startCond: '需要一门语言基础；首批只给入门任务和进阶地图',
      stages: ['语言', '枚举、排序、二分、前缀和', '搜索、图、动态规划', '限时模拟'],
      startByLevel: { zero: 'AI-E-01', script: 'AI-E-01', app: 'AI-E-02' },
      entryOnly: true,
      tasks: [
        { id: 'AI-E-01', stage: '枚举、排序、二分、前缀和', title: '完成一道数组题并写出边界用例', minutes: 45, deps: [], cond: 'computer', type: 'core', level: 'zero',
          steps: ['读题，写出输入输出', '先写暴力解法', '再考虑更快的做法', '写出 3 个边界用例'],
          acceptance: ['能通过样例', '边界用例能说明为什么'], project: '校园路线查询' }
      ],
      map: [
        { stage: '语言', items: ['输入输出', '数组与字符串', '函数与结构'] },
        { stage: '枚举、排序、二分、前缀和', items: ['枚举与剪枝', '排序与自定义比较', '二分查找', '前缀和与差分'] },
        { stage: '搜索、图、动态规划', items: ['深度与广度优先', '最短路', '动态规划入门'] },
        { stage: '限时模拟', items: ['限时题组', '错题复盘', '组队分工'] }
      ]
    }
  ],

  /* ---------- 软件与 AI 项目（进入项目选题库） ---------- */
  projects: [
    {
      id: 'AI-P1', name: '实验数据看板', short: '导入 CSV、画曲线、提示格式错误；进阶可接真实传感器数据。',
      route: 'A', mvp: '能导入 CSV、画出一条曲线、格式错误时给出提示的网页', firstTask: 'AI-EX-01',
      evidence: '代码、运行说明、正常与异常输入测试、演示', contest: ['4C', '大创', '软件杯'],
      coreQuestion: '学生能否自助完成「读数据 → 找异常 → 给结论」，而不必每次找人帮忙看表格？',
      link: '可接项目 A：真实传感器数据进来后，看板就是项目的展示界面。'
    },
    {
      id: 'AI-P2', name: '实验图文排错助手', short: '覆盖下载失败、灯无反应、串口无输出；文字查询返回检查步骤和原文引用。',
      route: 'C', mvp: '能对三类常见故障给出有依据的检查步骤，并说明信息不足时该问什么', firstTask: 'AI-EX-03',
      evidence: '可引用资料、案例、评测、错答记录、短演示', contest: ['大创', '4C'],
      coreQuestion: '在相同的资料和案例下，加入截图能否提高故障定位准确率？',
      link: '可直接复用 STM32 跟做课里的「常见卡点」作为案例来源。'
    },
    {
      id: 'AI-P3', name: '可穿戴动作分类', short: '用惯性传感器示例数据区分两三类动作，对比规则法和简单模型。',
      route: 'D', mvp: '能区分两三类动作，并给出规则法与简单模型的对比结果', firstTask: 'AI-D-01',
      evidence: '采集说明、数据划分、基线与结果、混淆矩阵', contest: ['大创', '4C'],
      coreQuestion: '在不同采集批次或佩戴位置下，简单模型是否仍比规则法稳定？',
      link: '可接项目 E：真实 IMU 数据进来后，先做规则基线再谈模型。'
    },
    {
      id: 'AI-P4', name: '校园路线查询', short: '在一份小型示意地图里求最短路径；进阶加权重、不可达场景和复杂度分析。',
      route: 'E', mvp: '能在小型示意地图上给出最短路线，并处理不可达情况', firstTask: 'AI-E-01',
      evidence: '图数据、边界测试、复杂度说明和演示', contest: ['蓝桥杯', 'CCPC', '4C'],
      coreQuestion: '不同规模下，哪种最短路算法更适合校园查询这类小规模图？',
      link: '可接算法竞赛路线：把图算法练熟后，限时题组里直接能用。'
    }
  ],

  /* ---------- 计算机与 AI 赛事（届次与日期只写核实过的） ---------- */
  contests: [
    {
      id: 'lanqiao', name: '蓝桥杯（软件类 / 电子类）', type: '个人限时编程与应用',
      edition: '当届报名信息以官网为准', verified: '2026-12-06',
      official: 'https://dasai.lanqiao.cn/pages/v7/dasai/competition/individual_competition.html',
      officialDeadline: '官网报名页显示：2026-10-08 10:00 — 2026-12-18 14:00（科目报名费 300 元/人）',
      schoolDeadline: '校内审核与统一报名时间请查本校教务处通知',
      status: '已核验（报名期以官网为准）',
      prep: ['按科目安排限时练习', '错题复盘', '环境验证'], route: 'E',
      note: '页面同时列出软件赛、电子赛、鸿蒙赛等科目；具体科目与组别以当届官网为准。'
    },
    {
      id: '4c', name: '中国大学生计算机设计大赛（4C）', type: '软件、AI 或物联网作品',
      edition: '2026 年为第 19 届', verified: '2026-12-06',
      official: 'https://jsjds.blcu.edu.cn/info/1042/2294.htm',
      officialDeadline: '通知未写报名与作品提交截止；国赛决赛时间为 2026-07-17 至 08-20',
      schoolDeadline: '校赛与省赛推荐时间请查本校教务处或学院通知',
      status: '已核验（届次与决赛时间）；报名截止待官方发布',
      prep: ['完整用户流程', '测试', '作品材料', '演示与答辩'], route: 'A',
      note: '共 11 个类别（含软件应用与开发、物联网、人工智能等）；使用 AI 工具须从组委会指定清单中选择或使用自有工具。'
    },
    {
      id: 'softcup', name: '中国软件杯', type: '企业命题或算法团队',
      edition: '第十五届（官网当前显示）', verified: '2026-12-06',
      official: 'https://www.cnsoftbei.com/',
      officialDeadline: '以官网赛程为准（最新动态日期 2026-08-29）',
      schoolDeadline: '校内组织与报名请查本校通知',
      status: '已核验（届次）；赛程细节待核验',
      prep: ['把现有模块与题目对照', '按赛题补功能', '整理演示'], route: 'A',
      note: '官网列有 A1–A9、B1–B4 赛题；具体赛题与要求以当届官网为准。'
    },
    {
      id: 'ccpc', name: 'CCPC 中国大学生程序设计竞赛', type: '算法团队赛',
      edition: '当届信息以官网为准', verified: '2026-12-06',
      official: 'https://ccpc.io/',
      officialDeadline: '待核验（本次未能确认该站归属与赛程）',
      schoolDeadline: '按校队安排，请查本校 ACM/算法队通知',
      status: '待核验',
      prep: ['限时模拟', '赛后复盘', '组队分工'], route: 'E',
      note: '该站标题自称官网，但归属与赛程本次未能核实；报名请以学校算法队或官方渠道为准。'
    }
  ],

  /* ---------- 课程与赛事参考（外部链接，核验日期见每条） ---------- */
  references: [
    { group: '编程与软件', items: [
      { name: 'Harvard CS50P（Python 入门）', url: 'https://cs50.harvard.edu/python/syllabus/', use: 'Python 语法与文件处理', checked: '2026-12-06' },
      { name: 'Harvard CS50x（计算机科学导论）', url: 'https://cs50.harvard.edu/x/syllabus/', use: '计算机基础与 C 语言', checked: '2026-12-06' }
    ] },
    { group: '多模态与智能体', items: [
      { name: '李宏毅 生成式 AI 与机器学习公开课', url: 'https://speech.ee.ntu.edu.tw/~hylee/GenAI-ML/2025-fall.php/index.html', use: '生成式 AI 概念入门', checked: '2026-12-06' },
      { name: 'Hugging Face Agents Course', url: 'https://huggingface.co/agents-course', use: '智能体与工具调用', checked: '2026-12-06' },
      { name: 'Datawhale Hello-Agents', url: 'https://github.com/datawhalechina/hello-agents', use: '中文智能体入门实践', checked: '2026-12-06' },
      { name: 'Datawhale All-in-RAG', url: 'https://github.com/datawhalechina/all-in-rag', use: '检索增强生成（RAG）', checked: '2026-12-06' }
    ] },
    { group: '机器学习与模型原理', items: [
      { name: 'Google Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course', use: '机器学习概念与评测', checked: '2026-12-06' }
    ] },
    { group: '赛事与大创', items: [
      { name: '教育部国创计划管理办法', url: 'https://www.moe.gov.cn/srcsite/A08/s5672/201907/t20190724_392132.html', use: '大创申报与结题要求', checked: '2026-12-06' }
    ] }
  ]
};

/* 专题任务索引：按 ID 查任务 */
EHW.aiTask = function (id) {
  var found = null;
  EHW.ai.routes.forEach(function (r) {
    r.tasks.forEach(function (t) {
      if (t.id === id) found = Object.assign({ routeId: r.id, routeName: r.name }, t);
    });
  });
  EHW.ai.exercises.forEach(function (e) {
    if (e.id === id) found = Object.assign({ routeId: e.route, routeName: '短练习', isExercise: true }, e);
  });
  return found;
};

/* 条件是否满足：条件键对应能力检查里的实际条件 */
EHW.aiCondMet = function (cond, conds) {
  if (!cond) return true;
  return !!(conds && conds[cond]);
};
