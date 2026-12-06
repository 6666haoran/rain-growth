/* 首访导学、方向卡、起点三问、虚拟开发板课程化（改版清单 v1.8 · §2–§4）
   原则：首屏不用代码编辑器；先给一个能看懂的现象，再让学生做一次选择并立即看见结果。
   旧的 WARM-01 三关数据保留在 data-misc.js，模拟器课程从这里引用，保证旧草稿与旧验收继续有效。 */
window.EHW = window.EHW || {};

/* ---------- 首页文案（§2 首页文案和状态） ---------- */
EHW.homeCopy = {
  title: '电子信息与计算机实践，从这里开始',
  sub: '看看一个小设备、一套软件和一个 AI 助手是怎样做出来的，再按你的基础和空闲时间选第一课。',
  primary: '帮我找到起点',
  secondary: '先看看能做什么',
  directionsAnchor: 'directions'
};

/* ---------- 三张方向卡（§2） ---------- */
EHW.directions = [
  {
    id: 'hardware',
    name: '让设备动起来',
    sample: '一块手掌大的板子，灯按你写的节奏闪，温度读数一行行送到电脑。',
    plain: '写程序控制真实的小设备：灯、按键、传感器、马达。适合喜欢动手、想看到东西动起来的人。',
    onboarding: 'OB-HW',
    action: '看一盏灯怎样被程序点亮',
    minutes: '约 5 分钟',
    needs: '不需要开发板',
    follow: { label: '接着做：让灯按节奏闪', sim: 'SIM-2' }
  },
  {
    id: 'software',
    name: '做一个有用的软件',
    sample: '一份实验数据表，程序自动找出超限的那几条，并画成一张能看的图。',
    plain: '用代码处理数据、做出能打开的页面和小工具。适合喜欢把事情做整齐、想解决具体问题的人。',
    onboarding: 'OB-SW',
    action: '看一条新记录怎样改变结果',
    minutes: '约 5—8 分钟',
    needs: '不需要开发板',
    follow: { label: '接着做：读懂一份实验数据', task: 'AI-EX-01' }
  },
  {
    id: 'ai',
    name: '用 AI 帮忙解决问题',
    sample: '把一份板卡手册交给助手，它回答时会把依据的原文句子一起给你。',
    plain: '学会判断 AI 的回答有没有依据、缺什么信息，再让它替你查资料、读图片。适合喜欢判断和追问的人。',
    onboarding: 'OB-AI',
    action: '看一条回答的依据在哪里',
    minutes: '约 5—8 分钟',
    needs: '不需要模型账号',
    follow: { label: '接着做：给答案找一条手册依据', task: 'AI-EX-03' }
  }
];

/* ---------- 起点三问（§3） ----------
   每问都支持返回与跳过；选「还不清楚」不生成具体路线，而是先给方向卡和导学。 */
EHW.startSteps = [
  {
    id: 'want', title: '想先试试什么？', hint: '选一个你现在最想动手的方向；还不清楚也没关系。',
    key: 'want', defaultMap: 'unsure',
    options: [
      { id: 'hardware', name: '让设备动起来', map: 'hardware', sub: '灯、按键、传感器这类真实小设备' },
      { id: 'software', name: '做一个有用的软件', map: 'software', sub: '处理数据、做页面和小工具' },
      { id: 'ai', name: '用 AI 帮忙解决问题', map: 'ai', sub: '判断回答的依据、让助手查资料' },
      { id: 'unsure', name: '还不清楚', map: 'unsure', sub: '先看三张方向卡和三节导学，再决定' }
    ]
  },
  {
    id: 'code', title: '写过多少程序？', hint: '只影响从哪里开始，不影响你能走多远。',
    key: 'code', defaultMap: 'none',
    options: [
      { id: 'none', name: '完全没写过', map: 'A', sub: '从「程序是什么」开始' },
      { id: 'course', name: '跟着课写过', map: 'B', sub: '写过变量、判断、循环的练习' },
      { id: 'solo', name: '能独立完成小程序', map: 'D', sub: '可以跳过基础复习' },
      { id: 'unsure', name: '还不清楚', map: 'A', sub: '按零基础开始，做完第一节再判断' }
    ]
  },
  {
    id: 'hours', title: '平时每周能用多久？', hint: '只调整每周任务量，不改变学习顺序。',
    key: 'hours', defaultMap: 6,
    allowCustom: true, customMin: 1, customMax: 20,
    options: [
      { id: 2, name: '每周 2 小时', map: 2, sub: '只排最核心的一两件事' },
      { id: 4, name: '每周 4 小时', map: 4, sub: '一个主题任务包' },
      { id: 6, name: '每周 6 小时', map: 6, sub: '标准节奏' }
    ]
  }
];

/* ---------- 方向追问（§3）：硬件问板卡，软件问电脑，AI 问模型条件 ----------
   板型与模型账号都可以稍后补；答案只影响「先做什么」和待确认提示，不清空已有记录。 */
EHW.startFollowups = {
  hardware: {
    id: 'device', key: 'device', title: '能拿到开发板吗？', hint: '板型可以稍后补；先按通用入门准备。', defaultMap: 'none',
    options: [
      { id: 'board', name: '能拿到开发板', sub: '型号不确定也没关系，拿到后到「实验室成长」补上' },
      { id: 'none', name: '暂时没有', sub: '先在网页上做虚拟开发板三节' },
      { id: 'phone', name: '暂时只有手机', sub: '先做概念类导学；需要电脑的任务会标出' }
    ]
  },
  software: {
    id: 'device', key: 'device', title: '手头有电脑吗？', hint: '导学用手机也能做完；写脚本和做页面需要电脑。', defaultMap: 'computer',
    options: [
      { id: 'computer', name: '有电脑', sub: '可以写脚本、做页面' },
      { id: 'phone', name: '暂时只有手机', sub: '先完成导学与读数判断，需要电脑的任务会标出' }
    ]
  },
  ai: {
    id: 'model', key: 'model', title: '有模型调用条件吗？', hint: '没有模型账号也能开始，先用站内样例练判断。', defaultMap: 'none',
    options: [
      { id: 'none', name: '暂时没有', sub: '先用站内样例练判断与引用' },
      { id: 'have', name: '已有模型账号或 API', sub: '后续任务可以直接调用' },
      { id: 'unsure', name: '还不清楚', sub: '按没有处理，做任务时再补' }
    ]
  }
};

/* ---------- 三节首访导学（§4） ----------
   统一布局五段：scene（真实场景）→ observe（可预期结果 + 自行验证）→ evidence（依据与反馈）
   → done（完成记录 + 推荐后续 + 安排到本周）→ sampleNote（起始样例标注）。
   每节的 questions 决定完成条件：全部答对才算完成；答错给 hint 并允许马上重试。 */
EHW.onboarding = [
  {
    id: 'OB-HW',
    direction: 'hardware',
    name: '程序怎样让一盏灯亮起来？',
    minutes: '约 5 分钟',
    minutesNum: 5,
    scene: '以后你检查程序有没有跑成功，第一眼看的往往就是灯：灯亮了，说明程序下载进去了；灯按你写的节奏闪，说明时序是对的。今天先在网页上看懂这件事。',
    observe: {
      lead: '下面这台演示设备只有一个动作可以控制：板载 LED。先选一个动作，再点「执行」。',
      device: 'led',
      actions: [
        { id: 'on', name: '让灯亮起' },
        { id: 'off', name: '让灯熄灭' }
      ],
      runLabel: '执行',
      expect: '选「让灯亮起」→ 灯显示「亮」；选「让灯熄灭」→ 灯显示「灭」。文字状态和灯的颜色会一起变化。',
      reveal: {
        label: '对照：这一行网页教学指令做了什么',
        code: 'led(true);   // true = 亮，false = 灭',
        plain: 'led 是「灯」的名字，括号里的 true 就是你刚才选的「亮」。程序里没有「请帮我」这种客气话，只有「做什么」和「怎么做」。'
      }
    },
    questions: [
      {
        id: 'act', q: '第 1 步：让灯熄灭，应该选哪个动作？',
        options: [
          { id: 'off', name: '让灯熄灭', ok: true },
          { id: 'on', name: '让灯亮起' }
        ],
        hint: '回到上面的设备，选一个动作再点「执行」，看灯的文字状态变成什么。',
        feedback: '对。灯显示「灭」，说明程序执行了你选的那个动作。'
      },
      {
        id: 'why', q: '第 2 步：灯为什么变了？',
        options: [
          { id: 'cmd', name: '因为它收到了你选的指令', ok: true },
          { id: 'time', name: '因为过了一段时间它自己会变' },
          { id: 'luck', name: '说不好，可能是巧合' }
        ],
        hint: '想一想：如果不点「执行」，灯会变吗？',
        feedback: '对。灯不会自己变，它只听指令——这就是「程序控制硬件」。真板子上也是同一回事，只是指令要烧进板子里。'
      }
    ],
    done: '能选出熄灯动作，并说明灯是因为收到指令才改变。',
    next: [
      { label: '下一节：让灯按节奏闪', sim: 'SIM-2', primary: true },
      { label: '已有基础？直接看 W04 跟做课', lesson: 'W04' },
      { label: '完全没写过代码？先补 C 基础', week: 'W00A' }
    ],
    sampleNote: '这一节用的是演示样例设备，不是真实开发板。真实板子的灯要接引脚、烧程序，那是 W04 的内容。'
  },
  {
    id: 'OB-SW',
    direction: 'software',
    name: '一条新记录怎样改变结果？',
    minutes: '约 5—8 分钟',
    minutesNum: 7,
    scene: '实验数据是一行行来的：每分钟一条温度读数。人可以一条条看，但程序可以每次都用同一套标准判断——这正是软件能帮上忙的地方。',
    observe: {
      lead: '现有 3 条读数，阈值是 30 ℃（超过就记为超限）。先判断：再加入哪一条会出现超限？',
      readings: [24.5, 25.1, 28.2],
      unit: '℃',
      threshold: 30,
      actions: [
        { id: 'add308', name: '加入 30.8', add: 30.8 },
        { id: 'add260', name: '加入 26.0', add: 26.0 }
      ],
      runLabel: '计算',
      expect: '加入 30.8 → 最高值 30.8 ℃，出现 1 条超限；加入 26.0 → 最高值 28.2 ℃，没有超限。',
      reveal: {
        label: '对照：程序每次做的判断',
        code: 'if (读数 > 30) { 记为超限; }',
        plain: '程序不会「大概觉得」，它只做一件事：拿读数和 30 比。同一段程序跑一万条数据，判断标准完全一样——这就是为什么数据多了要交给程序。'
      }
    },
    questions: [
      {
        id: 'predict', q: '第 1 步：加入哪一条会出现超限？',
        options: [
          { id: 'add308', name: '加入 30.8', ok: true },
          { id: 'add260', name: '加入 26.0' }
        ],
        hint: '超限的意思是「大于 30」。把两个数和 30 比一比。',
        feedback: '对。30.8 大于 30，所以会超限；26.0 没有超过 30，最高值仍是原来的 28.2。'
      },
      {
        id: 'basis', q: '第 2 步：你凭什么这样判断？',
        options: [
          { id: 'cmp', name: '因为 30.8 比阈值 30 大', ok: true },
          { id: 'big', name: '因为 30.8 是四个数里最大的' },
          { id: 'feel', name: '感觉它看起来不太一样' }
        ],
        hint: '注意：光「最大」不够，要看它有没有超过阈值。',
        feedback: '对。判断依据是「和阈值比」，不是「是不是最大」——这正是程序里那句 if 的含义。'
      }
    ],
    done: '能预判加入哪一条会产生超限，并说出依据是「和阈值比较」。',
    next: [
      { label: '下一项：读懂一份实验数据', task: 'AI-EX-01', primary: true },
      { label: '看看软件路线 A', aiRoute: 'A' }
    ],
    sampleNote: '这里的读数是站内样例。W08 做出真实采集器后，可以把同一段判断用在你自己的数据上。'
  },
  {
    id: 'OB-AI',
    direction: 'ai',
    name: '这条回答的依据在哪里？',
    minutes: '约 5—8 分钟',
    minutesNum: 7,
    scene: 'AI 很会说话，但它也会把没依据的事说得很肯定。用 AI 的第一课不是「怎么问」，而是「怎么判断它说的是否有依据」。',
    observe: {
      lead: '下面是一段教学说明，和一条带引用的回答。先在说明里找到回答所依据的那一句。',
      source: {
        title: '教学说明 · 演示用',
        lines: [
          '本演示设备使用 USB 供电，板载一颗可编程 LED。',
          '本次演示的串口速度为 9600。',
          '演示设备没有无线功能，也不能保存历史数据。'
        ]
      },
      answer: {
        text: '这台设备的串口速度是 9600。',
        cite: '本次演示的串口速度为 9600。'
      },
      expect: '回答后面跟着它引用的原句；原句能在教学说明里逐字找到。',
      reveal: {
        label: '对照：为什么「有引用」很重要',
        code: '回答：串口速度是 9600\n依据：本次演示的串口速度为 9600。',
        plain: '有引用，你才能自己核对；没有引用，你只能选择相信或不相信。判断 AI 回答的第一步永远是：把依据找出来。'
      }
    },
    questions: [
      {
        id: 'cite', q: '第 1 步：回答「串口速度是 9600」的依据是哪一句？',
        options: [
          { id: 'l2', name: '本次演示的串口速度为 9600。', ok: true },
          { id: 'l1', name: '本演示设备使用 USB 供电，板载一颗可编程 LED。' },
          { id: 'l3', name: '演示设备没有无线功能，也不能保存历史数据。' }
        ],
        hint: '回到教学说明，找包含「9600」的那一句。',
        feedback: '对。依据就是说明里的第 2 句，而且回答是逐字引用的。'
      },
      {
        id: 'other', q: '第 2 步：其他板子是否也用这个值？',
        options: [
          { id: 'check', name: '需要核对另一块板的说明', ok: true },
          { id: 'same', name: '是，所有板子都用 9600' },
          { id: 'no', name: '不是，其他板子都不用 9600' }
        ],
        hint: '这份说明只讲了「本次演示」这一台设备，它能支持的范围到哪里为止？',
        feedback: '对。现有资料只支持这一台设备，换一块板就要看它的说明——AI 最容易在这里把话说满。'
      }
    ],
    done: '能找到原句，并选择「需核对另一块板的说明」。',
    next: [
      { label: '喜欢判断图像？做 AI-EX-02', task: 'AI-EX-02', primary: true },
      { label: '喜欢让助手查资料？做 AI-EX-03', task: 'AI-EX-03' },
      { label: '看看 AI 路线 B / C', aiRoute: 'B' }
    ],
    sampleNote: '这段教学说明是站内样例，用来演示「怎样核对依据」。真实手册在资源库里，练习时再换成对应型号。'
  }
];

/* ---------- 虚拟开发板课程化（§4 移位后的课程顺序） ----------
   三节各自「先观察 → 再解释 → 最后才给编辑器」。编辑器沿用 WARM-01 的三关数据，
   所以旧的草稿、关卡和验收记录继续有效。 */
EHW.simCourse = {
  id: 'SIM',
  title: '虚拟开发板：先在网页上把三件事做一遍',
  lead: '没有开发板也能先体验一遍：让灯亮、让灯按节奏闪、让电脑收到板子的消息。每一节都先看现象、再听解释、最后才动手改代码。做完这三节，W04 和 W05 就是把同样的事在真板子上重做一遍。',
  lessons: [
    {
      id: 'SIM-1',
      warmLevel: 0,
      name: '指令让灯亮',
      minutes: '约 4 分钟',
      steps: [
        { label: '先选动作，看现象', text: '在下面的设备上选「让灯亮起」再点「执行」，看灯的文字状态。换成「让灯熄灭」再执行一次。' },
        { label: '这一行指令做了什么', text: 'led 是灯的名字，括号里 true 表示亮、false 表示灭。程序里只有「做什么」和「怎么做」，没有客气话。' },
        { label: '检查题', text: '把 true 改成 false 再运行，灯应该熄灭——这就是本节的完成条件。' }
      ],
      explain: '你现在改的每一个字，板子都会照做。真实开发板没有屏幕也没有鼠标，你给它的每一行程序，最后都变成一个看得见的硬件动作。',
      check: '能把 true 改成 false，让灯熄灭'
    },
    {
      id: 'SIM-2',
      warmLevel: 1,
      name: '灯为什么会按节奏闪',
      minutes: '约 6 分钟',
      steps: [
        { label: '先比较两个预设', text: '先点「0.2 秒」和「1 秒」两个预设各跑一次，比较灯的快慢。' },
        { label: '等待时间是什么', text: 'wait(500) 表示停 0.5 秒（单位是毫秒）。「亮—等—灭—等」重复起来就是闪烁；等待时间越短，闪得越快。' },
        { label: '只改一个数', text: '打开代码区，把四个 500 中的一个改成 100，运行看这一段变快。' }
      ],
      presets: [
        { id: 'fast', name: '0.2 秒', ms: 200 },
        { id: 'slow', name: '1 秒', ms: 1000 }
      ],
      explain: '这就是 W04「让开发板上的灯闪起来」的全部逻辑：真板上的 HAL_Delay(500) 就是这里的 wait(500)，把数字改小，真板也会同样变快。',
      check: '用两种不同节奏让灯闪过',
      extra: {
        label: '选做：用循环让它闪 5 次',
        code: 'repeat(5) {\n  led(true);\n  wait(200);\n  led(false);\n  wait(200);\n}',
        why: 'repeat 是 C 语言 for / while 循环的替身。W04 的真板程序里有一个 while(1)，作用和它一样：让灯一直闪下去。'
      }
    },
    {
      id: 'SIM-3',
      warmLevel: 2,
      name: '让电脑看到板子的消息',
      minutes: '约 5 分钟',
      steps: [
        { label: '先发一条预设文字', text: '点「发送预设消息」，看串口监视器里出现一行字。' },
        { label: '消息通道是什么', text: '板子通过串口把数据一位位发给电脑，电脑上的监视器把它们拼成文字。以后板子报读数、报错误，走的都是这条通道。' },
        { label: '换成你自己的话', text: '打开代码区，把引号里的文字换成你想发的一句话（别删引号），再运行。' }
      ],
      preset: { text: 'hello, board!', label: '发送预设消息' },
      explain: '这就是 W05「让电脑收到开发板的第一条消息」。真实串口还要确认波特率（两边一致才能读对），那是 W05 会讲到的内容。',
      check: '监视器里出现过你自己写的文字'
    }
  ],
  /* 课程页统一给出的三条说明（§4 最后两条） */
  relation: [
    '这三节用的是网页教学指令，不是 C 语言。真正的 C 程序语法更严格，但「做什么、怎么做」的思路完全一样。',
    '真板子还要多做两件事：把程序编译并下载进板子；确认引脚和板卡型号对应。这两件在 W04 / W05 的跟做课里。',
    '这里看到的结果是模拟的。真实硬件的结果要在「我的进度」里单独记录，不混在一起。'
  ],
  links: [
    { label: 'W04：让真板子的灯闪起来（接按键和灯）', lesson: 'W04' },
    { label: 'W05：电脑收到板子的第一条消息（接串口输出）', lesson: 'W05' }
  ]
};

EHW.onboardingById = function (id) {
  return (EHW.onboarding || []).filter(function (o) { return o.id === id; })[0] || null;
};
EHW.simLessonById = function (id) {
  var s = EHW.simCourse;
  return (s.lessons || []).filter(function (l) { return l.id === id; })[0] || null;
};

/* ---------- 入门重点词短解释（§7 P1 新手词典补充） ---------- */
EHW.starterTerms = [
  { id: 'st-program', term: '程序', plain: '写给电脑的一串步骤说明，电脑会严格照做。', use: '让灯亮、让数据被自动判断，都靠它。' },
  { id: 'st-board', term: '开发板', plain: '一块能插程序、能接灯和传感器的小电路板。', use: 'W04 起会用到；没有也能先在网页上练。' },
  { id: 'st-serial', term: '串口', plain: '板子和电脑之间传数据的一条通道。', use: '板子把读数发到电脑，靠的就是它。' },
  { id: 'st-threshold', term: '阈值', plain: '人为定的一条界线，超过就算「异常」。', use: '判断温度是否超限、读数是否异常时使用。' },
  { id: 'st-cite', term: '依据', plain: '回答所引用的原文。', use: '判断 AI 回答是否可信，先找依据。' },
  { id: 'st-version', term: '版本', plain: '把代码或数据存成一份可回退的记录。', use: '第一次跑通之后就存一版，改坏了能退回去。' }
];
