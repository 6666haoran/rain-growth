/* 评估问答、竞赛中心、两年路线、实验室成长、资源库 */
window.EHW = window.EHW || {};

/* ---------- 分步评估（对应 5.2） ---------- */
EHW.assessmentSteps = [
  {
    id: 'cLevel', title: '编程基础', question: '你目前的 C 语言水平更接近哪一种？', type: 'single', default: 'B',
    hint: '选最接近的即可，后面随时可以改。',
    options: [
      { id: 'A', name: '只学过变量、输入输出和简单判断' },
      { id: 'B', name: '学过循环、数组、函数，能完成简单练习' },
      { id: 'C', name: '学过指针、结构体，能拆分简单程序' },
      { id: 'D', name: '能独立完成小型 C 程序' }
    ]
  },
  {
    id: 'mcuLevel', title: '硬件与单片机基础', question: '你接触过单片机或开发板吗？', type: 'single', default: 'none',
    hint: '完全没有接触过也完全没关系，路线会从零开始。',
    options: [
      { id: 'none', name: '完全没有接触过' },
      { id: 'led', name: '跟着教程点亮过 LED' },
      { id: 'sensor', name: '能读取传感器或做串口通信' },
      { id: 'project', name: '做过完整的小型硬件项目' }
    ]
  },
  {
    id: 'labResources', title: '实验室条件', question: '实验室里你能用到的设备有哪些？（可多选）', type: 'multi',
    default: ['unknown'],
    hint: '不确定的选「暂时不确定」，网站会把它标成待确认，而不是当成没有。',
    options: [
      { id: 'stm32', name: 'STM32 开发板' },
      { id: 'esp32', name: 'ESP32 开发板' },
      { id: 'sensors', name: '传感器模块' },
      { id: 'instruments', name: '示波器 / 万用表 / 信号发生器' },
      { id: 'vision', name: '工业相机 / 光源 / 视觉平台' },
      { id: 'power', name: '低压电源 / 电子负载 / 电力电子平台' },
      { id: 'imu', name: 'IMU / 可穿戴设备' },
      { id: 'unknown', name: '暂时不确定' },
      { id: 'no_access', name: '目前还不能进入实验室' }
    ]
  },
  {
    id: 'interests', title: '兴趣方向', question: '你对哪些方向感兴趣？（可多选，并选一个第一优先级）', type: 'multi+primary',
    default: ['embedded'], defaultPrimary: 'embedded',
    hint: '第一优先级决定项目推荐排序，共通基础不会因此改变。',
    options: [
      { id: 'embedded', name: '嵌入式与智能硬件' },
      { id: 'ai_vision', name: '人工智能与机器视觉' },
      { id: 'wearable', name: '智能医疗与可穿戴' },
      { id: 'measurement', name: '电子测量与仪器' },
      { id: 'power', name: '新能源与电力电子' },
      { id: 'robotics', name: '机器人与移动设备' }
    ]
  },
  {
    id: 'weeklyHours', title: '每周投入时间', question: '你每周能稳定投入多少小时？', type: 'single', default: 8,
    hint: '只调整任务量，不打乱学习顺序。',
    options: [
      { id: 6, name: '6 小时：保底路线' },
      { id: 8, name: '8 小时：标准路线' },
      { id: 10, name: '10 小时：加强路线' }
    ]
  },
  {
    id: 'goals', title: '目标', question: '你希望达成哪些目标？（可多选）', type: 'multi',
    default: ['employment', 'dachuang', 'diansai'],
    hint: '不同目标会在后续阶段打开不同的专项准备内容。',
    options: [
      { id: 'employment', name: '技术实践与就业能力' },
      { id: 'dachuang', name: '大学生创新创业训练计划（大创）' },
      { id: 'diansai', name: '全国大学生电子设计竞赛（电赛）' },
      { id: 'chuangxin', name: '中国国际大学生创新大赛' },
      { id: 'undecided', name: '先建立基础，暂时不确定比赛' }
    ]
  },
  {
    id: 'teamStatus', title: '团队情况', question: '你现在的团队情况是？', type: 'single', default: 'solo',
    hint: '前期会优先安排个人模块，后期再提示组队。',
    options: [
      { id: 'solo', name: '先独立学习' },
      { id: 'has_team', name: '已有队友' },
      { id: 'lab_team', name: '有实验室团队可以加入' },
      { id: 'unsure', name: '暂时不确定' }
    ]
  }
];

EHW.defaultProfile = {
  major: '电子信息工程',
  grade: '大一',
  cLevel: 'B',
  mcuLevel: 'none',
  labResources: ['unknown'],
  interests: ['embedded'],
  primaryInterest: 'embedded',
  weeklyHours: 8,
  goals: ['employment', 'dachuang', 'diansai'],
  teamStatus: 'solo'
};

/* ---------- 竞赛中心（对应第 11 章） ---------- */
EHW.competitions = [
  {
    id: 'dachuang',
    name: '大学生创新创业训练计划（大创）',
    short: '大创',
    summary: '更关注研究问题、创新性、实施过程、实验数据、学生自主性和项目成果。',
    prepare: ['项目背景', '研究问题', '国内外现状', '研究目标', '技术路线', '实验设计', '对照方案', '进度安排', '预期成果', '指导教师和团队分工'],
    materialNav: [
      { title: '项目背景', detail: '说明问题从哪来、为什么值得做。用真实场景和具体数据，不要空泛描述。' },
      { title: '研究问题', detail: '用一句话写清“本项目要回答什么问题”，可验证、可测量。' },
      { title: '国内外现状', detail: '列出已有方案、论文或产品，指出它们的局限，这就是你的空间。' },
      { title: '研究目标', detail: '把研究问题拆成 2—4 个可验收的目标。' },
      { title: '技术路线', detail: '画出系统框图和数据流，说明每个模块做什么。' },
      { title: '实验设计', detail: '写清对照方案、测试工况、重复次数和评价指标。' },
      { title: '进度安排', detail: '按季度或月份列出阶段成果和交付物。' },
      { title: '预期成果', detail: '写清能交付什么：原型、报告、论文、专利。区分“预期”和“已完成”。' },
      { title: '团队与指导', detail: '写清每人负责什么、指导教师提供什么支持。' }
    ],
    questionChecklist: [
      '研究问题能用一句话说清',
      '问题可以被实验验证',
      '已有明确的评价指标',
      '有对照方案（基线）',
      '创新点已做初步查新',
      '已区分“已知事实 / 设计建议 / 待验证假设”'
    ],
    evidenceGaps: [
      '还没有真实采集的数据',
      '缺少对照实验结果',
      '缺少独立测试批次',
      '创新点尚未做论文 / 专利查新',
      '还没有潜在用户或应用场景反馈',
      '缺少可复现的文档'
    ]
  },
  {
    id: 'diansai',
    name: '全国大学生电子设计竞赛（电赛）',
    short: '电赛',
    summary: '不是单纯的软件比赛。需要电子电路、实际制作、测量、调试、控制、信号处理和限时完成能力。',
    prepare: ['模拟电子技术', '数字电子技术', '单片机', '电子测量', '信号处理', '自动控制', '电源技术', '通信'],
    modules: ['模拟电子技术', '数字电子技术', '单片机', '电子测量', '信号处理', '自动控制', '电源技术', '通信'],
    practice: ['电感电容测量', '信号调制识别与参数估计', '单目视觉目标物测量', '电路模型探究', '电力电子测量与控制', '超声定位', '自动避障小车'],
    note: '题目、报名与当届规则以组委会官网（nuedc.xjtu.edu.cn）、所在赛区和学校通知为准；报名由学校统一办理。nuedc.org 为第三方试题整理站。'
  },
  {
    id: 'chuangxin',
    name: '中国国际大学生创新大赛',
    short: '创新大赛',
    summary: '重点关注创新性、应用价值、团队、用户需求和项目发展。',
    prepare: ['用户访谈', '竞品分析', '原型试用', '成本结构', '产品差异', '团队分工', '应用场景', '发展路径'],
    interviewFields: ['访谈对象', '访谈日期', '使用场景', '当前做法', '遇到的问题', '最在意的点', '原话记录', '我的结论'],
    competitorFields: ['竞品名称', '解决什么问题', '优点', '缺点', '价格 / 成本', '与我的差异'],
    costFields: ['成本项', '单价', '数量', '小计', '备注'],
    trialFields: ['试用者', '试用场景', '反馈内容', '改进建议', '是否愿意继续使用']
  }
];

/* 竞赛准备成熟度（对应 11.4） */
EHW.maturityLevels = [
  { level: 'L0', name: '想法阶段', evidence: '有问题描述' },
  { level: 'L1', name: '方案阶段', evidence: '有系统框图和技术路线' },
  { level: 'L2', name: '原型阶段', evidence: '有硬件和可运行程序' },
  { level: 'L3', name: '验证阶段', evidence: '有对照实验和测试数据' },
  { level: 'L4', name: '工程化阶段', evidence: '有稳定性、复现性和多工况测试' },
  { level: 'L5', name: '竞赛准备阶段', evidence: '有完整材料、团队分工和限时训练记录' }
];

EHW.maturityEvidence = [
  { id: 'e0', level: 0, text: '能用一段话说清要解决什么问题' },
  { id: 'e1', level: 1, text: '有系统框图和技术路线' },
  { id: 'e2', level: 2, text: '有硬件和可运行程序' },
  { id: 'e3', level: 3, text: '有对照实验和测试数据' },
  { id: 'e4', level: 4, text: '有稳定性、复现性和多工况测试' },
  { id: 'e5', level: 5, text: '有完整材料、团队分工和限时训练记录' }
];

EHW.maturityDisclaimer = '当前成熟度只反映已提供的证据，不等于获奖概率。高水平竞赛还取决于当届赛题、评审要求和其他团队表现。';

/* ---------- 两年路线（对应第 10 章） ---------- */
EHW.twoYear = {
  year1: [
    {
      q: 'Q1', name: '基础与选题确认',
      learn: ['C 语言', '基础电路', 'MCU 的 GPIO、定时器、中断、UART', 'Git 和数据手册', 'Python 串口、CSV 和绘图'],
      project: ['联系实验室', '确认主控平台', '确认传感器和仪器', '选择具体场景', '做初步论文、专利和产品查新', '完成一个传感器采集示例'],
      deliver: ['项目需求说明', '系统框图', '查新对比表', 'MCU 最小工程', '一路传感器采集结果']
    },
    {
      q: 'Q2', name: '最小可行硬件',
      learn: ['ADC、DMA、定时器', 'I²C / SPI', '基础滤波', '串口协议和数据缓存', '原理图阅读'],
      project: ['两路传感器采集', '参考输入或自检机制', '安全、可控的异常注入', '初版状态机', '数据记录'],
      deliver: ['V1 硬件', '固件', '数据记录脚本', '初步故障检测结果', '采样和误差测试报告']
    },
    {
      q: 'Q3', name: '算法与对照实验',
      learn: ['Python 数据分析', '数字滤波', '特征工程', '传统机器学习', '混淆矩阵、F1、误报率', 'MCU 资源评估'],
      project: ['建立数据集', '比较简单规则和改进算法', '比较单传感器与多传感器', '在不同工况下测试', '评估实时性和资源占用'],
      deliver: ['数据集说明', '对照实验', '算法基线', 'MCU 资源报告', '技术差异说明']
    },
    {
      q: 'Q4', name: '独立验证与项目评审',
      learn: ['重复测试与数据泄漏检查', '电路与固件完善', '用户访谈', '创新点评估'],
      project: ['不同日期 / 批次重复测试', '检查数据泄漏', '完善电路和固件', '访谈潜在用户', '评估创新空间', '决定继续、调整或停止'],
      deliver: ['V1.0 演示系统', '独立测试报告', '文献 / 专利 / 产品查新表', '一年总结和第二年计划']
    }
  ],
  gates: [
    { dim: '硬件', target: '至少两路传感器或参考输入稳定采集' },
    { dim: '固件', target: '有模块化代码、异常处理和日志' },
    { dim: '数据', target: '有标签、工况说明和独立测试批次' },
    { dim: '自检', target: '能识别至少两类可控传感器异常（适用于项目 B）' },
    { dim: '校准', target: '有参考条件下的前后误差对比；没有参考条件不宣称绝对校准' },
    { dim: '算法', target: '与简单规则基线公平对照' },
    { dim: '泛化', target: '至少在一个未参与训练的工况或批次测试' },
    { dim: '实时性', target: '测得采样周期、处理延迟和资源占用' },
    { dim: '可复现性', target: '他人按文档能重复主要实验' },
    { dim: '应用价值', target: '至少获得一类潜在用户或应用场景反馈' }
  ],
  decisions: [
    {
      key: 'continue', name: '继续', tone: 'ok',
      criteria: '硬件稳定、数据可信、方法优势能重复、独立测试成立、查新后仍有差异化空间，并且实验室支持持续。'
    },
    {
      key: 'adjust', name: '调整', tone: 'warn',
      criteria: '硬件能运行但指标不稳定；模型只在训练数据表现好；工况变化后性能下降；创新点与已有研究过于接近。调整方式：缩小场景、减少传感器、改变研究问题或更换项目。'
    },
    {
      key: 'stop', name: '停止 / 转向', tone: 'risk',
      criteria: '无法获得可信数据、无法建立可重复测试、缺乏指导和安全条件，或项目投入与时间明显不匹配。'
    }
  ],
  year2: [
    { q: 'Q1', name: '核心方法深化与工程化', detail: '优化原理图和 PCB、完善自检 / 参考电路、优化采样时序和缓存、改进质量评估或校准方法、完成多批次测试。' },
    { q: 'Q2', name: '团队组建与多场景验证', detail: '建议 3 人左右核心团队：嵌入式与系统负责人（MCU、采样、固件、系统集成）、电路与硬件负责人（模拟前端、PCB、电源、保护）、算法与数据负责人（数据分析、模型、上位机、测试）。所有成员都要能解释系统总体架构。' },
    { q: 'Q3', name: '赛事专项准备', detail: '电赛：历年题、限时制作、测量和调试；大创：研究问题、方法、实验、学生自主性和阶段成果；创新创业：用户需求、竞品、成本、试用和团队证据。' },
    { q: 'Q4', name: '参赛与成果固化', detail: '按当年官方赛程报名，完成答辩 / 展示 / 技术测试，整理代码、原理图、BOM、数据和测试报告，复盘失败指标。' }
  ],
  gateNote: '以下是项目内部建议，不是官方竞赛评分标准。网站不能因为用户已经勾选大量任务，就默认建议继续；决策必须基于验收证据。',
  noPromise: '不承诺获奖。国家级奖项受赛题、赛区、评审、团队和当届规则等因素影响。'
};

/* ---------- 实验室成长（对应第 12 章） ---------- */
EHW.lab = {
  beforeJoin: [
    '准备个人介绍',
    '复习 C 语言基础',
    '了解实验室主控平台',
    '确认可用开发板和仪器',
    '询问是否有适合新生的基础任务',
    '了解设备使用和安全规则'
  ],
  script: '老师您好，我是电子信息工程专业大一学生，想长期学习嵌入式和智能硬件。目前有 C 语言基础，正在补单片机和电路实践。我希望先从传感器采集、ADC、定时器、数据处理等基础模块做起，逐步参与实验室项目。最近我在考虑一个具备传感器自检、测量质量评估和边缘处理能力的 MCU 节点，希望先了解实验室现有平台和项目方向，再判断是否适合开展。请问实验室是否有适合大一学生参与的任务，或者可以先跟学长复现一个基础模块？',
  firstMonth: [
    { week: '第 1 周', action: '了解平台、设备和团队规则', accept: '一页调研记录' },
    { week: '第 2 周', action: '配置开发环境、复现示例', accept: '能编译、下载、运行' },
    { week: '第 3 周', action: '完成 GPIO、串口或传感器小任务', accept: '可复现代码和测试记录' },
    { week: '第 4 周', action: '独立完成模块并汇报', accept: '演示、问题清单和下一步计划' }
  ],
  conditionFields: [
    { id: 'platform', name: '主控平台', hint: '如 STM32F103、ESP32-S3' },
    { id: 'board', name: '开发板型号', hint: '具体型号和版本' },
    { id: 'sensors', name: '传感器类型', hint: '可用的传感器模块' },
    { id: 'instruments', name: '示波器 / 万用表 / 信号发生器', hint: '型号与可用时间' },
    { id: 'vision', name: '相机和光源', hint: '视觉平台情况' },
    { id: 'power', name: '低压电源和电子负载', hint: '规格与限制' },
    { id: 'borrow', name: '可借用的仪器', hint: '能带出实验室的设备' },
    { id: 'mentor', name: '指导老师或学长', hint: '联系方式与可请教时间' },
    { id: 'time', name: '每周可进入实验室的时间', hint: '如每周二、四晚' },
    { id: 'safety', name: '安全培训是否完成', hint: '未完成请勿操作设备' }
  ]
};

/* ---------- 资源库（对应第 15 章） ---------- */
EHW.resources = [
  {
    id: 'contest', name: '官方赛事',
    items: [
      { name: '全国大学生电子设计竞赛组委会官网', type: '官方网站', use: '当届通知、主要元器件与仪器设备清单、发题时间', stage: '报名与备赛期', official: true, url: 'http://nuedc.xjtu.edu.cn/', checked: '2026-12-05', note: '报名由所在学校统一向赛区组委会办理，请同步关注学校教务通知；各赛区另有赛区官网。' },
      { name: '电赛官方培训网', type: '官方平台', use: '组委会授权的培训资源、往届回顾与论坛', stage: '第二年 Q3', official: true, url: 'https://www.nuedc-training.com.cn/', checked: '2026-12-05', note: '赛区信息也可查看所在赛区官网，如上海赛区 nuedc-sh.sjtu.edu.cn、陕西赛区 nuedc.xidian.edu.cn。' },
      { name: '电赛历年试题整理（nuedc.org）', type: '第三方题库', use: '查找历届赛题做限时训练，附器件手册与学习笔记', stage: '第二年 Q3', official: false, url: 'https://nuedc.org/', checked: '2026-12-05', note: '该站首页自述为个人整理的非官方网站；报名与规则请以上方组委会官网和学校通知为准。' },
      { name: '中国国际大学生创新大赛', type: '官方网站', use: '了解赛道与参赛要求', stage: '第二年 Q3 前', official: true, url: 'https://cy.ncss.cn/', checked: '2026-12-05' },
      { name: '国家级大学生创新创业训练计划政策', type: '政策文件', use: '了解大创申报要求', stage: '第一年 Q1', official: true, url: 'https://www.moe.gov.cn/srcsite/A08/s5672/201907/t20190724_392132.html', checked: '2026-12-05' }
    ]
  },
  {
    id: 'platform', name: '开发平台',
    items: [
      { name: 'STM32 官方网站', type: '厂商官网', use: '下载数据手册与开发工具', stage: '第 4 周起', official: true, url: 'https://www.st.com/', checked: '2026-12-05' },
      { name: 'Espressif 官方文档', type: '厂商文档', use: 'ESP32 外设与示例说明', stage: '第 4 周起', official: true, url: 'https://docs.espressif.com/', checked: '2026-12-05' }
    ]
  },
  {
    id: 'research', name: '文献与专利',
    items: [
      { name: '中国知网', type: '文献数据库', use: '中文论文查新', stage: '第一年 Q1', official: true, url: 'https://www.cnki.net/', checked: '2026-12-05' },
      { name: 'IEEE Xplore', type: '文献数据库', use: '英文论文查新', stage: '第一年 Q1', official: true, url: 'https://ieeexplore.ieee.org/', checked: '2026-12-05' },
      { name: 'ScienceDirect', type: '文献数据库', use: '工程类期刊论文', stage: '第一年 Q1', official: true, url: 'https://www.sciencedirect.com/', checked: '2026-12-05' },
      { name: '国家知识产权局专利检索', type: '专利检索', use: '专利查新', stage: '第一年 Q1', official: true, url: 'https://pss-system.cponline.cnipa.gov.cn/', checked: '2026-12-05' }
    ]
  },
  {
    id: 'tools', name: '工具',
    items: [
      { name: 'VS Code', type: '代码编辑器', use: '写 C 与 Python 代码', stage: '第 1 周起', official: true, url: 'https://code.visualstudio.com/', checked: '2026-12-05' },
      { name: 'Git', type: '版本管理', use: '保存代码版本与协作', stage: '第 2 周起', official: true, url: 'https://git-scm.com/', checked: '2026-12-05' },
      { name: 'STM32CubeIDE / 平台官方 IDE', type: '开发环境', use: '编译与下载程序', stage: '第 4 周起', official: true, url: 'https://www.st.com/en/development-tools/stm32cubeide.html', checked: '2026-12-05' },
      { name: 'Python', type: '编程语言', use: '数据处理与绘图', stage: '第 9 周起', official: true, url: 'https://www.python.org/', checked: '2026-12-05' },
      { name: 'NumPy / Matplotlib', type: 'Python 库', use: '数值计算与画图', stage: '第 9 周起', official: true, url: 'https://numpy.org/', checked: '2026-12-05' },
      { name: 'OpenCV', type: 'Python 库', use: '图像处理', stage: '视觉分支', official: true, url: 'https://opencv.org/', checked: '2026-12-05' },
      { name: '串口调试工具', type: '调试工具', use: '查看与发送串口数据', stage: '第 5 周起', official: false, url: '', checked: '2026-12-05' }
    ]
  }
];

/* ---------- 各页面右侧提示（对应 2.3） ---------- */
EHW.pageTips = {
  dashboard: {
    tips: ['先看「本周三项重点」，再看项目候选。', '待确认事项会直接影响推荐，越早确认越好。'],
    next: '完成本周任务后，到「我的进度」记录一次实验日志。'
  },
  assessment: {
    tips: ['每一步都可以返回修改。', '不确定的选项选「暂时不确定」，网站会标成待确认而不是当作没有。'],
    next: '填完 7 步后生成路线，随时可以重新评估。'
  },
  learning: {
    tips: ['先做核心任务，拓展任务在时间充裕时再做。', '每个任务都有完成标准，勾完再点完成。'],
    next: '学完一周后提交一次阶段验收，记录真实结果。'
  },
  projects: {
    tips: ['先按实验室资源筛选，再看推荐理由。', '不确定项要向老师或学长确认，不要自己假设。'],
    next: '选 2—3 个项目加入比较，看清各自的风险和第一个月能做什么。'
  },
  projectDetail: {
    tips: ['注意区分「已知事实 / 设计建议 / 待验证假设」。', '待验证假设不能直接写进申报书当作结论。'],
    next: '确认实验室资源后，回到「我的起点」更新条件并重新生成路线。'
  },
  competitions: {
    tips: ['成熟度只反映已有证据，不等于获奖概率。', '不同赛事的材料不要强行合并。'],
    next: '根据目标赛事，补齐证据缺口清单里的项目。'
  },
  lab: {
    tips: ['未确认的设备标成「待确认」，不要当成没有。', '安全培训未完成前不要操作设备。'],
    next: '把确认到的平台填进实验室条件，路线会自动替换硬件分支。'
  },
  progress: {
    tips: ['遇到问题的任务要写原因，方便后续调整路线。', '定期导出一次备份，避免浏览器数据清除导致丢失。'],
    next: '每周做一次复盘，把实际投入时间和计划对比。'
  },
  glossary: {
    tips: ['点击正文里的术语也能直接看解释。', '标记「我已理解」可以追踪自己的术语掌握情况。'],
    next: '把和当前项目相关的术语先看一遍。'
  },
  resources: {
    tips: ['外部链接在新窗口打开。', '赛事规则以官方发布为准，网站内容仅作导航。'],
    next: '查新时先看官方赛事和文献数据库两类。'
  },
  lesson: {
    tips: ['跟做课以最常见的 F103C8T6 为例；其他板卡原理相同，引脚以实验室的原理图为准。', '卡住时先对照「常见卡点」归类现象，再逐条排查，不要盲目换代码。'],
    next: '完成后回到「学习路线」提交一次本周阶段验收，再进入下一课。'
  },
  ai: {
    tips: ['路线卡只看三件事：想做的事、第一个小成果、起步条件。', '起点不明确时，先做「用 20 分钟读懂一份实验数据」。', '需要模型或实物的地方会标「待条件」，先用站内样例练手。'],
    next: '做完一个练习后，把结论存到任务详情页的「成果材料」里。'
  },
  aiTask: {
    tips: ['验收标准逐条勾选，状态与「我的进度」是同一份。', '做不出来时先看「预期输出」，再把现象记到材料里。'],
    next: '完成后回到专题页看下一项任务，或调整本周可用时间。'
  }
};

/* ---------- 快速评估（首访 3 问，P0） ---------- */
EHW.quickSteps = [
  {
    id: 'q1', title: '你写过什么程序？', hint: '还没写过也完全没关系，路线会从零开始。',
    key: 'cLevel', defaultMap: 'A',
    options: [
      { id: 'none', name: '还没写过代码', map: 'A' },
      { id: 'basic', name: '写过一点：变量、输入输出', map: 'A' },
      { id: 'loop', name: '能用循环和数组写小程序', map: 'B' },
      { id: 'full', name: '能独立写完整小程序', map: 'D' }
    ]
  },
  {
    id: 'q2', title: '手头有开发板吗？', hint: '不知道型号就选「有但不确定」，先按通用入门准备。',
    key: 'labResources', defaultMap: ['unknown'],
    options: [
      { id: 'stm32', name: '有 STM32 开发板', map: ['stm32'] },
      { id: 'esp32', name: '有 ESP32 开发板', map: ['esp32'] },
      { id: 'unknown', name: '有，但不确定型号', map: ['unknown'] },
      { id: 'no', name: '暂时没有', map: ['unknown'] }
    ]
  },
  {
    id: 'q3', title: '这周大概有多少时间？', hint: '只影响任务量，不影响学习顺序。',
    key: 'weeklyHours', defaultMap: 8,
    options: [
      { id: 6, name: '每周 6 小时左右', map: 6 },
      { id: 8, name: '每周 7—9 小时', map: 8 },
      { id: 10, name: '每周 10 小时及以上', map: 10 }
    ]
  }
];

/* ---------- 首项任务（无硬件热身练习，P0） ----------
   v1.7 重做：原来的「从温度记录里找异常」是算术题，不是工程。
   换成内置虚拟开发板：写几行小代码让灯亮、让灯闪、让电脑收到消息——
   三关分别就是 W04 / W05 在真实板子上的预演，做错有报错，做完有东西可看。 */
EHW.firstTask = {
  id: 'WARM-01',
  title: '15 分钟：让一块「虚拟开发板」听你的话',
  minutes: 15,
  intro: '页面下方是一块虚拟开发板：一个 LED 和一个串口监视器。它听不懂人话，只认程序——每关写一两行代码让它动起来。这就是嵌入式工程师每天做的事：写一行程序，硬件立刻有反应。三关做完，你就提前体验了 W04（让真板子的灯闪起来）和 W05（让电脑收到板子的消息）。',
  levels: [
    {
      name: '第 1 关 · 让灯亮',
      task: '点「运行」，看 LED 变亮。然后把 true 改成 false，再运行一次，让它灭回去。',
      code: 'led(true);',
      expected: 'LED 稳定亮起；改成 false 后稳定熄灭。',
      why: '灯为什么亮？不是魔法，是你写的程序让它亮的。开发板没有屏幕、没有鼠标，你给它的每一行程序，最后都变成一个看得见的硬件动作。',
      check: 'LED 亮过一次，也灭回去过'
    },
    {
      name: '第 2 关 · 让灯闪',
      task: '先运行，灯会闪两下。然后把四个 500 都改成 100，再运行一次——节奏立刻变快。这就是「改一个数字，行为就变」。',
      code: 'led(true);\nwait(500);\nled(false);\nwait(500);\nled(true);\nwait(500);\nled(false);\nwait(500);',
      expected: '灯以大约每秒一下的节奏闪；改成 100 后明显变快（wait 的单位是毫秒，500 = 0.5 秒）。',
      why: '「亮—等—灭—等」就是 W04「让开发板上的灯闪起来」的全部逻辑。你在真板上写的 HAL_Delay(500) 就是这里的 wait(500)；把数字改小，真板也会同样变快。',
      check: '灯以两种不同节奏闪过',
      extra: {
        label: '选做：用循环让它闪 5 次',
        code: 'repeat(5) {\n  led(true);\n  wait(200);\n  led(false);\n  wait(200);\n}',
        why: 'repeat 就是 C 语言里 for/while 循环的替身。W04 的真板程序里有一个 while(1)，作用和它一样：让灯永远闪下去。'
      }
    },
    {
      name: '第 3 关 · 发消息',
      task: '运行后看串口监视器。然后把引号里的文字换成你想发的一句话（别删引号），再运行一次。',
      code: 'print("hello, board!");',
      expected: '串口监视器出现一行你发出的文字。',
      why: '「板子说话、电脑听」就是 W05「让电脑收到开发板的第一条消息」。以后真板子报数据、报错误，都是走这条通道。',
      check: '监视器里出现过你自己写的文字'
    }
  ],
  link: '这三关就是后面真实路线的排练：第 2 关 = W04「让开发板上的灯闪起来」，第 3 关 = W05「电脑收到板子的第一条消息」。拿到开发板后，你只是把同一套思路在真实硬件上重做一遍——而且那时你已经知道程序长什么样、错了会怎样。'
};
