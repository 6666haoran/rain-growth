/* 学习路线内容：补基础周 + 12 周标准路线 + 平台分支 + 时间分配 */
window.EHW = window.EHW || {};

/* ---------- 零基础 C 语言补基础（仅 C 基础较弱时插入） ---------- */
EHW.cRemedialWeeks = [
  {
    id: 'W00A', title: 'C 补基础 ①：变量、输入输出与判断', theme: '先让程序能“读进来、算一算、说出去”',
    goal: '能独立写出带输入、判断和输出的程序。',
    plain: '程序就是让电脑按你写的步骤做事：先拿到数据，再判断，再给出结果。',
    analogy: '像教别人泡茶：先烧水（输入），再判断水开没开（条件），最后倒茶（输出）。',
    why: '后面所有单片机程序都建立在这些基本动作上，基础不牢会步步卡住。',
    level: '现在只需要会写、会跑、能解释每一行在做什么。',
    concepts: ['变量与类型', 'printf / scanf', 'if / else', '运算符', '常见语法错误'],
    diagram: ['输入数据', '条件判断', '输出结果'],
    practice: [
      '写一个程序，输入两个数，输出较大的那个。',
      '写一个程序，输入成绩，输出“及格 / 不及格”。',
      '故意写错一处语法，看编译器怎么提示，再自己改对。'
    ],
    mistakes: ['scanf 忘记写 &', '把 = 和 == 搞混', '变量没初始化就用'],
    acceptance: '3 个带输入和判断的小程序都能编译运行，且能口头解释每行作用。',
    next: 'W00B',
    tasks: [
      { id: 'W00A-C-01', title: '写一个比较两个数大小的程序', minutes: 40, difficulty: 'beginner', type: 'core', acceptance: ['程序能编译运行', '输入任意两个数结果正确', '能解释 if 的判断条件'] },
      { id: 'W00A-C-02', title: '写一个成绩等级判断程序', minutes: 45, difficulty: 'beginner', type: 'core', acceptance: ['能区分三个以上等级', '边界值（如 60 分）处理正确'] },
      { id: 'W00A-C-03', title: '记录 3 个自己犯过的语法错误', minutes: 20, difficulty: 'beginner', type: 'core', acceptance: ['写下错误提示原文', '写下正确写法', '能说出原因'] },
      { id: 'W00A-C-04', title: '练习用 printf 打印不同类型的数据', minutes: 30, difficulty: 'beginner', type: 'extend', acceptance: ['能正确打印整数、小数、字符'] }
    ]
  },
  {
    id: 'W00B', title: 'C 补基础 ②：循环与数组', theme: '让电脑重复做事，并一次存下一批数据',
    goal: '能用循环处理一批数据，并用数组保存它们。',
    plain: '循环让电脑重复做同一件事；数组让电脑一次记住一串数据。',
    analogy: '循环像“绕操场跑 10 圈”，数组像“10 个编号的储物柜”。',
    why: '采样数据是成批出现的，不会循环和数组就没法处理传感器数据。',
    level: '会写 for / while 循环，能用数组存 10 个以上数据并遍历。',
    concepts: ['for / while', 'break / continue', '一维数组', '数组下标', '越界问题'],
    diagram: ['准备数组', '循环读取', '累加计算', '输出结果'],
    practice: [
      '输入 10 个数，输出最大值和平均值。',
      '统计输入的数中有多少个正数。',
      '把数组里的数倒序输出。'
    ],
    mistakes: ['循环条件写成 <= 导致越界', '累加变量忘记清零', '数组开得太小'],
    acceptance: '能独立写出“输入 10 个数并统计”的程序，且不会数组越界。',
    next: 'W00C',
    tasks: [
      { id: 'W00B-C-01', title: '求 10 个数中的最大值和平均值', minutes: 50, difficulty: 'beginner', type: 'core', acceptance: ['结果正确', '能解释循环变量如何变化'] },
      { id: 'W00B-C-02', title: '统计一批数据中正数的个数', minutes: 40, difficulty: 'beginner', type: 'core', acceptance: ['能处理 0 和负数', '计数变量正确清零'] },
      { id: 'W00B-C-03', title: '把数组倒序输出', minutes: 35, difficulty: 'beginner', type: 'core', acceptance: ['不越界', '输出顺序正确'] },
      { id: 'W00B-C-04', title: '用 while 实现一个猜数字小游戏', minutes: 45, difficulty: 'beginner', type: 'extend', acceptance: ['能循环直到猜对', '有次数限制'] }
    ]
  },
  {
    id: 'W00C', title: 'C 补基础 ③：函数与调试', theme: '把程序拆成小块，并学会自己找错',
    goal: '能用函数组织程序，并使用打印或断点定位错误。',
    plain: '函数把一段做事步骤打包成一个名字，需要时再调用。',
    analogy: '像把“洗菜、切菜、炒菜”分别写成步骤，需要时按顺序调用。',
    why: '后面的固件会有几百上千行，不拆分根本改不动。',
    level: '会定义和调用函数，能传参和返回值；会用手工打印或调试器找错。',
    concepts: ['函数定义与调用', '参数与返回值', '局部变量', '打印调试', '断点调试'],
    diagram: ['main', '调用 input()', '调用 calc()', '调用 output()'],
    practice: [
      '把“求平均值”的程序改成一个函数。',
      '写一个函数判断一个数是不是素数。',
      '在程序里故意加一行打印，观察变量值的变化。'
    ],
    mistakes: ['函数声明和定义不一致', '返回值写了但没 return', '变量作用域搞混'],
    acceptance: '一个由 3 个以上函数组成的程序，能编译运行并通过自己加的打印找到一处错误。',
    next: 'W01',
    tasks: [
      { id: 'W00C-C-01', title: '把求平均值改写成函数', minutes: 40, difficulty: 'beginner', type: 'core', acceptance: ['函数有参数和返回值', 'main 中调用正确'] },
      { id: 'W00C-C-02', title: '写一个判断素数的函数', minutes: 45, difficulty: 'beginner', type: 'core', acceptance: ['对 1、2、9、17 等输入结果正确'] },
      { id: 'W00C-C-03', title: '用打印或断点定位一处错误', minutes: 40, difficulty: 'beginner', type: 'core', acceptance: ['记录错误现象', '记录定位过程', '记录修复方式'] },
      { id: 'W00C-C-04', title: '把三个函数放进同一个工程并编译', minutes: 35, difficulty: 'beginner', type: 'extend', acceptance: ['工程能一次编译通过'] }
    ]
  }
];

/* ---------- 12 周标准路线（每周 8 小时为标准） ---------- */
EHW.weeks = [
  {
    id: 'W01', title: 'C 语言复习', theme: '让电脑按步骤执行指令',
    goal: '能独立写出 5 个可运行的小程序。',
    plain: 'C 语言是让电脑按指令一步一步工作的语言。',
    analogy: '像给同事写一份非常明确的操作手册，不能靠猜。',
    why: '单片机程序也是用 C 写的，这一步决定你后面能不能看懂示例代码。',
    level: '会用变量、循环、数组、函数即可，指针留到下周。',
    concepts: ['变量与类型', '条件判断', '循环', '数组', '函数', '输入输出'],
    diagram: ['输入数据', '循环处理', '函数计算', '输出结果'],
    practice: [
      '写一个求一组数据平均值的程序。',
      '写一个统计输入数字个数的程序。',
      '给程序加打印，观察每一步变量值。'
    ],
    mistakes: ['数组越界', 'scanf 忘记 &', '循环条件写错导致死循环'],
    acceptance: '5 个可独立运行的小程序。',
    next: 'W02',
    tasks: [
      { id: 'W01-C-01', title: '用循环和数组统计一组成绩', minutes: 45, difficulty: 'beginner', type: 'core', acceptance: ['程序能编译运行', '能输入至少 5 个数并输出平均值', '能解释数组下标从 0 开始'] },
      { id: 'W01-C-02', title: '写一个带菜单选择的判断程序', minutes: 45, difficulty: 'beginner', type: 'core', acceptance: ['菜单能循环显示', '输入非法选项有提示'] },
      { id: 'W01-C-03', title: '用函数把计算拆成三段', minutes: 40, difficulty: 'beginner', type: 'core', acceptance: ['至少 3 个函数', '每个函数职责单一', 'main 里逻辑清晰'] },
      { id: 'W01-C-04', title: '练习用断点或打印调试', minutes: 30, difficulty: 'beginner', type: 'extend', acceptance: ['能观察变量变化', '能定位一处错误'] },
      { id: 'W01-C-05', title: '写一个统计字符和数字个数的小程序', minutes: 40, difficulty: 'beginner', type: 'extend', acceptance: ['结果正确', '能解释判断条件'] }
    ]
  },
  {
    id: 'W02', title: '结构化编程', theme: '把大程序拆成容易管理的小模块',
    goal: '写出一个模块化的 C 程序，并开始用 Git 保存版本。',
    plain: '结构体把相关数据打包；指针让你能直接操作内存地址；模块化让程序好读好改。',
    analogy: '结构体像一张填好的表格；指针像门牌号；模块化像把房间分成客厅、厨房。',
    why: '固件一旦超过几百行，不拆分就改不动，也没法和别人协作。',
    level: '能定义结构体、能理解指针的基本用法、能按文件拆分程序。',
    concepts: ['结构体', '指针基础', '函数拆分', '头文件', 'Git 基础'],
    diagram: ['main.c', 'input.c', 'calc.c', 'output.c'],
    practice: [
      '用结构体描述一个传感器数据（时间、数值、状态）。',
      '用指针交换两个变量，观察地址和值的变化。',
      '把程序拆成多个文件并用 Git 提交一次。'
    ],
    mistakes: ['头文件重复包含', '指针没初始化就解引用', '提交信息写得太随意'],
    acceptance: '一个模块化 C 程序（多文件 + 结构体），并有至少一次 Git 提交。',
    next: 'W03',
    tasks: [
      { id: 'W02-C-01', title: '用结构体描述一条传感器数据', minutes: 60, difficulty: 'beginner', type: 'core', acceptance: ['结构体含时间、数值、状态字段', '能创建并打印 3 条数据'] },
      { id: 'W02-C-02', title: '用指针交换两个变量', minutes: 50, difficulty: 'beginner', type: 'core', acceptance: ['能输出地址和值', '能解释 * 和 & 的区别'] },
      { id: 'W02-C-03', title: '把程序拆成 main / input / calc / output 四个文件', minutes: 60, difficulty: 'intermediate', type: 'core', acceptance: ['工程能一次编译通过', '每个文件职责单一', '有头文件声明'] },
      { id: 'W02-GIT-01', title: '用 Git 完成第一次提交并写清提交说明', minutes: 30, difficulty: 'beginner', type: 'core', acceptance: ['仓库已初始化', '提交信息说明了改了什么'] },
      { id: 'W02-C-04', title: '给模块补一份简短的使用说明', minutes: 30, difficulty: 'beginner', type: 'extend', acceptance: ['说明如何编译', '说明每个函数做什么'] }
    ]
  },
  {
    id: 'W03', title: '电路基础', theme: '电路是电子设备传递和处理电信号的路径',
    goal: '能安全地搭一个简单电路，并用万用表测量。',
    plain: '电压是“推动力”，电流是“流动的电量”，电阻是“阻碍”，电容是“临时小仓库”。',
    analogy: '电压像水压，电流像水流，电阻像管道粗细，电容像水桶。',
    why: '不看懂电路，接错线可能烧板子，也解释不了传感器读数为什么不对。',
    level: '会用电阻和 LED 搭电路、会用万用表测电压和通断、理解限流电阻的作用。',
    concepts: ['电压 / 电流 / 电阻', '欧姆定律', '电容', '万用表', '限流电阻'],
    diagram: ['电源', '限流电阻', 'LED', '地'],
    practice: [
      '用万用表测电池电压和电阻两端电压。',
      '搭一个 LED + 限流电阻电路并计算电流。',
      '观察电容充电时电压的变化。'
    ],
    mistakes: ['LED 正负极接反', '忘记加限流电阻', '万用表档位选错'],
    acceptance: '一份电路基础记录（接线图 + 测量值 + 计算过程）。',
    next: 'W04',
    tasks: [
      { id: 'W03-E-01', title: '用万用表测量电池和电阻电压', minutes: 45, difficulty: 'beginner', type: 'core', acceptance: ['档位选择正确', '记录至少 3 组测量值', '能说出单位'] },
      { id: 'W03-E-02', title: '搭一个 LED + 限流电阻电路并计算电流', minutes: 60, difficulty: 'beginner', type: 'core', acceptance: ['LED 正常点亮', '能写出电流计算过程', '没有超过元件额定电流'] },
      { id: 'W03-E-03', title: '观察并记录电容充放电过程', minutes: 40, difficulty: 'beginner', type: 'core', acceptance: ['记录电压随时间变化', '能解释为什么先快后慢'] },
      { id: 'W03-E-04', title: '写一页电路基础记录', minutes: 30, difficulty: 'beginner', type: 'core', acceptance: ['含接线示意', '含测量数据', '含一处自己的疑问'] },
      { id: 'W03-E-05', title: '测量一个分压电路并验证计算', minutes: 40, difficulty: 'intermediate', type: 'extend', acceptance: ['测量值与计算值误差在 10% 内', '能解释误差来源'] }
    ]
  },
  {
    id: 'W04', title: 'MCU 入门', theme: 'MCU 是一台能控制硬件的小电脑',
    goal: '能编译、下载程序，并控制 LED、读取按键。',
    plain: 'MCU 是把 CPU、内存和常用外设做在一块芯片里的小电脑，开发板是它的“实验套装”。',
    analogy: '如果电脑是全能工作站，MCU 就是只干一件事的自动售货机控制器。',
    why: '这是从“写代码”到“控制真实硬件”的第一道门槛。',
    level: '会建工程、编译、下载，能用 GPIO 控制 LED 和读取按键。',
    concepts: ['MCU 与开发板', '开发环境', '编译与下载', 'GPIO', '引脚与电平'],
    diagram: ['写代码', '编译', '下载到板子', 'GPIO 输出', 'LED 亮'],
    termToday: [
      { term: 'MCU', id: 'mcu', explain: '一块能控制硬件的小电脑', done: '把程序下载进板子，让 LED 闪起来' },
      { term: '开发板', id: 'board', explain: '把 MCU 和常用电路做在一起的学习套件', done: '认出板上哪个是主控芯片、哪个是 LED' },
      { term: 'GPIO', id: 'gpio', explain: '能输出 / 读取高低电平的引脚', done: '用它点亮一个 LED，并说出用的是哪个引脚' }
    ],
    practice: [
      '安装开发环境并跑通官方示例。',
      '把 LED 改成每 500ms 闪烁一次。',
      '按下按键时点亮 LED，松开熄灭。'
    ],
    mistakes: ['选错芯片型号', '下载器接线错误', '引脚号和板子丝印对不上'],
    acceptance: '能点亮 LED、读取按键，并解释所用引脚的作用。',
    next: 'W05',
    tasks: [
      { id: 'W04-ENV-01', title: '安装开发环境并创建第一个工程', minutes: 60, difficulty: 'beginner', type: 'core', acceptance: ['工程能编译通过', '能成功下载到开发板', '记录环境版本'] },
      { id: 'W04-GPIO-01', title: '第一次控制开发板上的 LED', minutes: 60, difficulty: 'beginner', type: 'core', acceptance: ['程序能够编译', '程序能够下载到开发板', 'LED 能够按预期亮灭', '能解释对应引脚的作用'] },
      { id: 'W04-GPIO-02', title: '读取按键并控制 LED', minutes: 50, difficulty: 'beginner', type: 'core', acceptance: ['按下与松开状态可区分', '能解释输入引脚怎么读'] },
      { id: 'W04-GPIO-03', title: '写一份引脚使用说明', minutes: 20, difficulty: 'beginner', type: 'core', acceptance: ['列出用到的引脚', '说明每个引脚方向'] },
      { id: 'W04-GPIO-04', title: '用按键实现长按与短按两种响应', minutes: 45, difficulty: 'intermediate', type: 'extend', acceptance: ['短按和长按行为不同', '有防抖处理'] }
    ]
  },
  {
    id: 'W05', title: '定时器与串口', theme: '定时器负责按时做事；串口负责设备间传数据',
    goal: '能做出定时任务，并把数据通过串口发给电脑。',
    plain: '定时器按设定时间触发动作；UART 让 MCU 和电脑用少量几根线来回传数据。',
    analogy: '定时器像闹钟；串口像两个人用对讲机一句一句说话。',
    why: '没有定时器就无法稳定采样；没有串口你看不到板子里发生了什么。',
    level: '会用定时器做周期任务，会用串口收发字符串。',
    concepts: ['定时器', '中断', 'UART', '波特率', '回显'],
    diagram: ['定时器到点', '触发任务', '串口发送', '电脑接收'],
    termToday: [
      { term: '串口', id: 'uart', explain: '让开发板把数据发给电脑的一条通道', done: '电脑上看到一行来自板子的读数' },
      { term: '定时器', id: 'timer', explain: '板子里会自己响的闹钟', done: 'LED 每 500ms 自动翻转，不用死等延时' },
      { term: '中断', id: 'interrupt', explain: '重要事件发生时先处理、再回来接着做', done: '知道按键可以不阻塞主循环（本周拓展任务）' }
    ],
    practice: [
      '让 LED 每 500ms 翻转一次，用定时器而不是死等。',
      '实现串口回显：电脑发什么，板子原样发回。',
      '用串口打印变量值来调试程序。'
    ],
    mistakes: ['波特率两端不一致', '在中断里做耗时操作', '忘记处理接收缓冲区'],
    acceptance: '串口回显可用，且有一个不依赖死循环延时的定时任务。',
    next: 'W06',
    tasks: [
      { id: 'W05-TIM-01', title: '用定时器让 LED 每 500ms 翻转', minutes: 50, difficulty: 'beginner', type: 'core', acceptance: ['闪烁周期稳定', '没有使用长时间死等延时'] },
      { id: 'W05-UART-01', title: '串口发送第一行 hello', minutes: 45, difficulty: 'beginner', type: 'core', acceptance: ['电脑串口助手能收到内容', '波特率设置正确'] },
      { id: 'W05-UART-02', title: '实现串口回显', minutes: 50, difficulty: 'beginner', type: 'core', acceptance: ['发送内容能原样返回', '连续发送不丢字符'] },
      { id: 'W05-UART-03', title: '用串口打印变量值做调试', minutes: 30, difficulty: 'beginner', type: 'core', acceptance: ['能打印变量当前值', '用打印定位过一处问题'] },
      { id: 'W05-INT-01', title: '用中断处理按键', minutes: 45, difficulty: 'intermediate', type: 'extend', acceptance: ['按键响应不阻塞主循环', '中断服务函数足够短'] }
    ]
  },
  {
    id: 'W06', title: 'ADC / PWM', theme: 'ADC 把电压变成数字；PWM 用快速开关控制平均输出',
    goal: '能读取一个模拟量，并输出一个可调的模拟效果。',
    plain: 'ADC 把连续变化的电压翻译成数字；PWM 用极快的开关控制平均输出强弱。',
    analogy: 'ADC 像把起伏的温度曲线换成一串数字；PWM 像快速开关灯，开得久一点就更亮。',
    why: '绝大多数传感器最终都要变成电压被读进来，这是数据采集的核心。',
    level: '能读一个模拟通道并换算成电压，能用 PWM 调亮度。',
    concepts: ['ADC', '分辨率与参考电压', 'PWM', '占空比', '采样率'],
    diagram: ['传感器电压', 'ADC 采样', '数字量', '换算', '串口输出'],
    termToday: [
      { term: 'ADC', id: 'adc', explain: '把连续变化的电压翻译成数字', done: '旋电位器时，串口数字跟着变' },
      { term: 'PWM', id: 'pwm', explain: '用极快的开关控制平均输出', done: 'LED 亮度连续可调' },
      { term: '采样率', id: 'sampling', explain: '每秒读取信号的次数', done: '说出你这次的采样周期是多少' }
    ],
    practice: [
      '读电位器电压并从串口输出。',
      '把读数换算成实际电压并记录误差。',
      '用 PWM 调节 LED 亮度。'
    ],
    mistakes: ['参考电压和换算不一致', '采样太快导致数据抖动', 'PWM 通道和引脚没对应上'],
    acceptance: '一份 ADC 读数或 PWM 控制的记录，含实测值和误差说明。',
    next: 'W07',
    tasks: [
      { id: 'W06-ADC-01', title: '读取电位器电压并从串口输出', minutes: 60, difficulty: 'beginner', type: 'core', acceptance: ['旋转电位器读数随之变化', '读数范围合理'] },
      { id: 'W06-ADC-02', title: '换算成实际电压并记录误差', minutes: 40, difficulty: 'beginner', type: 'core', acceptance: ['换算公式写清楚', '与万用表测量值对比', '记录误差大小'] },
      { id: 'W06-PWM-01', title: '用 PWM 调节 LED 亮度', minutes: 50, difficulty: 'beginner', type: 'core', acceptance: ['亮度可连续调节', '能解释占空比含义'] },
      { id: 'W06-TIM-02', title: '用定时器固定采样周期并打时间戳', minutes: 45, difficulty: 'intermediate', type: 'extend', acceptance: ['两次采样间隔稳定', '数据带时间戳', '能说出实际采样率'] }
    ]
  },
  {
    id: 'W07', title: '传感器接口', theme: '让 MCU 读取外部传感器',
    goal: '能读出一种真实传感器的数据。',
    plain: '很多传感器通过 I²C 或 SPI 和 MCU 说话，你只要按手册发对指令就能拿到数据。',
    analogy: 'I²C 像一条多站公交线，SPI 像多车道高速路；读传感器就是“按地址问它要数”。',
    why: '项目需要真实数据，这一步是从“玩板子”到“做系统”的转折点。',
    level: '能按数据手册读一个数字传感器，并处理读不到的情况。',
    concepts: ['I²C', 'SPI', '设备地址', '数据手册', '传感器'],
    diagram: ['MCU', 'I²C 总线', '传感器', '原始数据'],
    termToday: [
      { term: 'I²C', id: 'i2c', explain: '两根线就能连多个设备的通信方式', done: '扫描出你的传感器的设备地址' },
      { term: '数据手册', explain: '器件的官方说明书', done: '从手册里查到一个关键参数（如量程或地址）' },
      { term: '传感器', id: 'sensor', explain: '把温度、光线等物理量变成可读取信号', done: '读出它的第一批原始数据' }
    ],
    practice: [
      '用 I²C 扫描总线上有哪些设备地址。',
      '读一个温湿度或光照传感器并从串口输出。',
      '把读数和时间一起存成一行 CSV。'
    ],
    mistakes: ['地址写错', '没接上拉电阻', '忽略传感器需要预热时间'],
    acceptance: '一份真实传感器的原始数据记录（至少 20 条）。',
    next: 'W08',
    tasks: [
      { id: 'W07-I2C-01', title: '用 I²C 扫描总线设备地址', minutes: 45, difficulty: 'beginner', type: 'core', acceptance: ['能扫出已接传感器的地址', '能解释地址的作用'] },
      { id: 'W07-SEN-01', title: '读取一个真实传感器并串口输出', minutes: 70, difficulty: 'intermediate', type: 'core', acceptance: ['数据随环境变化合理', '读数与手册单位一致', '读失败时有提示'] },
      { id: 'W07-SEN-02', title: '把传感器原始数据记录成 CSV', minutes: 40, difficulty: 'beginner', type: 'core', acceptance: ['每行含时间戳和数值', '至少 20 条记录', '文件能正常打开'] },
      { id: 'W07-SPI-01', title: '了解 SPI 并读一个模块', minutes: 60, difficulty: 'intermediate', type: 'extend', acceptance: ['能说出 SPI 四根线的作用', '能读到模块返回的数据'] }
    ]
  },
  {
    id: 'W08', title: '显示与记录', theme: '把数据显示出来并保存下来',
    goal: '做出一个能采集、显示、记录的采集终端。',
    plain: '数据只有看得到、存得下来，后面才谈得上分析。',
    analogy: '像在车上装仪表盘和行车记录仪：一边看，一边存。',
    why: '项目评审和竞赛答辩都需要“能演示、能回看”的数据。',
    level: '能把数据显示到 OLED 或串口界面，并稳定存成 CSV。',
    concepts: ['OLED 显示', '串口协议', 'CSV', '数据缓存', '异常处理'],
    diagram: ['传感器', 'MCU', '显示', '串口', '电脑存 CSV'],
    practice: [
      '把传感器数据显示到 OLED 或串口界面。',
      '写一个上位机脚本，把串口数据存成 CSV。',
      '加入断线或读数异常时的提示。'
    ],
    mistakes: ['显示刷新太慢影响采样', 'CSV 分隔符和换行混乱', '没处理串口断线'],
    acceptance: '一个可运行的采集终端：采集 + 显示 + 记录。',
    next: 'W09',
    tasks: [
      { id: 'W08-DIS-01', title: '把数据实时显示到 OLED 或串口界面', minutes: 60, difficulty: 'beginner', type: 'core', acceptance: ['数值能实时更新', '刷新不影响采样'] },
      { id: 'W08-LOG-01', title: '写上位机脚本把串口数据存成 CSV', minutes: 60, difficulty: 'intermediate', type: 'core', acceptance: ['脚本能连续运行', 'CSV 含时间戳', '文件可被 Excel 打开'] },
      { id: 'W08-TERM-01', title: '整合成采集终端：采集—显示—记录', minutes: 60, difficulty: 'intermediate', type: 'core', acceptance: ['三者同时工作', '连续运行 10 分钟不崩'] },
      { id: 'W08-ERR-01', title: '加入断线重连和错误提示', minutes: 40, difficulty: 'intermediate', type: 'extend', acceptance: ['拔掉串口线有提示', '重新接上能恢复记录'] }
    ]
  },
  {
    id: 'W09', title: 'Python 数据处理', theme: '用电脑整理和查看采集的数据',
    goal: '能用 Python 读 CSV 并画出一张传感器曲线。',
    plain: 'Python 适合做数据处理和画图，几行代码就能把一堆数字变成图。',
    analogy: '像用 Excel 的自动版：不用手动拖公式，脚本一跑结果就出来。',
    why: '后面所有算法实验、报告图表都靠它。',
    level: '会读 CSV、会用 NumPy 做批量计算、会用 Matplotlib 画曲线。',
    concepts: ['CSV', 'NumPy', 'Matplotlib', '数据清洗', '脚本复用'],
    diagram: ['CSV 文件', 'Python 读取', 'NumPy 计算', '画曲线'],
    practice: [
      '读入上周的 CSV 并打印最大值、平均值。',
      '用 NumPy 批量计算所有数据的统计量。',
      '画出传感器随时间变化的曲线并保存图片。'
    ],
    mistakes: ['编码问题导致中文乱码', '时间列没解析成时间', '图没有坐标轴标签'],
    acceptance: '一张带坐标轴标签的传感器曲线图。',
    next: 'W10',
    tasks: [
      { id: 'W09-PY-01', title: '用 Python 读取 CSV 并打印统计值', minutes: 45, difficulty: 'beginner', type: 'core', acceptance: ['能正确读取中文和数值', '输出最大值最小值平均值'] },
      { id: 'W09-PY-02', title: '用 NumPy 做批量计算', minutes: 45, difficulty: 'beginner', type: 'core', acceptance: ['不用逐行 for 循环', '结果与手工计算一致'] },
      { id: 'W09-PY-03', title: '用 Matplotlib 画出传感器曲线', minutes: 50, difficulty: 'beginner', type: 'core', acceptance: ['图含横纵坐标标签', '能保存为图片文件'] },
      { id: 'W09-PY-04', title: '把绘图写成一个可重复使用的脚本', minutes: 40, difficulty: 'intermediate', type: 'extend', acceptance: ['换一份 CSV 也能直接出图', '有使用说明'] }
    ]
  },
  {
    id: 'W10', title: '数字滤波', theme: '减少不需要的波动，让数据更容易分析',
    goal: '能实现简单滤波，并说明滤波前后的差别。',
    plain: '滤波把数据里不需要的抖动压下去，让真正的变化更清楚。',
    analogy: '像戴降噪耳机，把嗡嗡的环境噪声压掉。',
    why: '原始数据通常很抖，直接拿去做判断会误报。',
    level: '会实现滑动均值滤波，能对比滤波前后曲线并说明代价。',
    concepts: ['均值滤波', '滑动窗口', '中值滤波', '噪声', '响应延迟'],
    diagram: ['原始数据', '滑动窗口', '求平均', '平滑曲线'],
    practice: [
      '实现一个 5 点滑动均值滤波。',
      '把滤波前后的曲线画在同一张图上。',
      '改变窗口大小，观察平滑程度和延迟的变化。'
    ],
    mistakes: ['窗口太大导致信号被抹平', '边界处没有处理', '把滤波当成“让数据变准”'],
    acceptance: '一张滤波前后对比曲线，并写明窗口大小的影响。',
    next: 'W11',
    tasks: [
      { id: 'W10-FLT-01', title: '实现滑动均值滤波', minutes: 50, difficulty: 'beginner', type: 'core', acceptance: ['窗口大小可配置', '输出长度与输入一致'] },
      { id: 'W10-FLT-02', title: '画出滤波前后对比曲线', minutes: 50, difficulty: 'beginner', type: 'core', acceptance: ['两条曲线在同一张图', '有图例说明'] },
      { id: 'W10-FLT-03', title: '记录窗口大小对延迟的影响', minutes: 40, difficulty: 'intermediate', type: 'core', acceptance: ['至少对比 3 种窗口', '能说出平滑与延迟的取舍'] },
      { id: 'W10-FLT-04', title: '尝试中值滤波并与均值滤波比较', minutes: 45, difficulty: 'intermediate', type: 'extend', acceptance: ['能处理突变干扰', '能说明各自适用场景'] }
    ]
  },
  {
    id: 'W11', title: 'RMS / FFT', theme: 'RMS 描述信号强度；FFT 帮助观察频率成分',
    goal: '能计算信号强度、画出频谱，并写出一份分析报告。',
    plain: 'RMS 用一个数概括信号有多强；FFT 把信号拆开，看里面有哪些频率。',
    analogy: 'RMS 像用平均身高代表一群人；FFT 像用三棱镜把白光分成七色。',
    why: '设备异常通常体现在强度或特定频率上，这是从“数据”到“判断”的桥梁。',
    level: '会算 RMS、会画频谱、能读出主频；机器学习只需知道概念。',
    concepts: ['RMS', 'FFT', '频谱', '主频', '基线', '机器学习'],
    diagram: ['时域数据', 'RMS 强度', 'FFT 频谱', '特征', '规则判断'],
    practice: [
      '计算一段振动数据的 RMS。',
      '画出频谱并找出能量最高的频率。',
      '用简单阈值规则做一个异常判断基线。'
    ],
    mistakes: ['采样率不够导致频率混叠', 'FFT 点数选择不当', '只看准确率不看误报'],
    acceptance: '一份信号分析报告（曲线 + 频谱 + 结论）。',
    next: 'W12',
    tasks: [
      { id: 'W11-RMS-01', title: '计算一段数据的 RMS', minutes: 45, difficulty: 'beginner', type: 'core', acceptance: ['公式写清楚', '结果与预期量级一致'] },
      { id: 'W11-FFT-01', title: '画出频谱并找出主频', minutes: 60, difficulty: 'intermediate', type: 'core', acceptance: ['频谱横轴单位正确', '能指出能量最高频率', '能解释采样率的影响'] },
      { id: 'W11-RPT-01', title: '写一份信号分析报告', minutes: 50, difficulty: 'intermediate', type: 'core', acceptance: ['含曲线和频谱图', '含一句结论', '含一处不确定说明'] },
      { id: 'W11-ML-01', title: '用阈值规则做异常判断基线', minutes: 60, difficulty: 'intermediate', type: 'extend', acceptance: ['规则简单可解释', '记录误报和漏报数量', '作为后续算法的对照'] }
    ]
  },
  {
    id: 'W12', title: '系统整合', theme: '把采集、传输、记录和分析连成闭环',
    goal: '做出一套别人按文档能复现的小型采集系统。',
    plain: '把前面学到的东西连成一条完整链路，并能稳定跑一段时间。',
    analogy: '像把零件装成一台能连续运转的机器，而不是一堆散件。',
    why: '这才是能写进简历、拿去答辩的“作品”，也是进入项目的起点。',
    level: '能整合、能测试、能写复现文档；不要求做复杂 AI。',
    concepts: ['系统集成', '稳定性测试', '复现文档', 'BOM', '复盘'],
    diagram: ['采集', '传输', '记录', '分析', '复现文档'],
    practice: [
      '把采集、串口、CSV、绘图脚本串成一条流程。',
      '连续运行 30 分钟，记录有没有丢数据。',
      '写一份别人能照着做的接线与测试说明。'
    ],
    mistakes: ['只在理想条件下测一次', '文档缺少关键步骤', '没有记录失败情况'],
    acceptance: '一套可复现的小型采集系统 + 一份复现文档。',
    next: '进入项目阶段（见「项目选题库」）',
    tasks: [
      { id: 'W12-SYS-01', title: '整合采集、传输、记录和分析', minutes: 90, difficulty: 'intermediate', type: 'core', acceptance: ['整条链路能一次跑通', '数据从传感器到图表无断点'] },
      { id: 'W12-TST-01', title: '连续运行 30 分钟并记录稳定性', minutes: 60, difficulty: 'intermediate', type: 'core', acceptance: ['记录丢失数据条数', '记录是否出现死机或乱码'] },
      { id: 'W12-DOC-01', title: '写接线说明和复现步骤', minutes: 50, difficulty: 'beginner', type: 'core', acceptance: ['含接线图或表格', '含环境版本', '含常见问题'] },
      { id: 'W12-REV-01', title: '完成 12 周复盘并决定下一步', minutes: 40, difficulty: 'beginner', type: 'core', acceptance: ['写清掌握了什么', '写清还卡在哪里', '选定一个项目候选'] },
      { id: 'W12-EXT-01', title: '把简单判断规则放到 MCU 上本地运行', minutes: 60, difficulty: 'advanced', type: 'extend', acceptance: ['板子能本地判断并输出结果', '记录响应时间'] }
    ]
  }
];

/* ---------- 12 周后的最低验收 ---------- */
EHW.minimumAcceptance = [
  '独立写出结构清楚的基础 C 程序',
  '编译、下载和调试实验室主控板',
  '读取至少一种真实传感器',
  '通过串口把数据发到电脑',
  '用 Python 保存并绘制数据',
  '解释滤波和 FFT 的基本用途',
  '展示一套可复现的小型采集系统'
];

/* ---------- 路线总图节点（对应 7.2） ---------- */
EHW.routeMap = [
  { label: 'C 语言基础', week: 'W01' },
  { label: '基础电路', week: 'W03' },
  { label: '认识 MCU 和开发板', week: 'W04' },
  { label: 'GPIO / 按键 / LED', week: 'W04' },
  { label: '定时器和串口', week: 'W05' },
  { label: 'ADC / PWM', week: 'W06' },
  { label: '传感器接口', week: 'W07' },
  { label: '数据记录与 Python', week: 'W09' },
  { label: '滤波 / RMS / FFT', week: 'W10' },
  { label: '规则算法基线', week: 'W11' },
  { label: '传统机器学习', week: 'W11', advanced: true },
  { label: '边缘部署与系统优化', week: 'W12', advanced: true }
];

/* ---------- 平台分支（对应 7.5） ---------- */
EHW.branches = {
  stm32: {
    id: 'stm32', name: '分支 A：STM32', short: 'STM32',
    fit: '实验室主要使用 STM32。',
    steps: [
      { name: '开发环境和工程创建', task: '建一个空工程并成功下载一次' },
      { name: 'GPIO', task: '点亮 LED 并读取按键' },
      { name: '定时器', task: '做出稳定的周期任务' },
      { name: 'UART', task: '实现串口回显和打印' },
      { name: 'ADC', task: '读取一个模拟量并换算' },
      { name: 'PWM', task: '调节 LED 亮度或电机转速' },
      { name: 'I²C / SPI', task: '读一个数字传感器' },
      { name: 'DMA', task: '用 DMA 连续采样一段数据' },
      { name: '传感器驱动', task: '把一个传感器写成独立驱动文件' },
      { name: '后续：FreeRTOS、RS485 / Modbus', task: '进入项目阶段后再学' }
    ],
    note: '每个知识点都要配一个实际任务，不允许只给术语列表。'
  },
  esp32: {
    id: 'esp32', name: '分支 B：ESP32', short: 'ESP32',
    fit: '实验室主要使用 ESP32。',
    steps: [
      { name: 'C / C++ 基础', task: '补齐函数、结构体和基本类' },
      { name: '开发环境', task: '装好环境并跑通示例' },
      { name: 'GPIO、UART、定时器', task: '完成三个基础外设实验' },
      { name: 'ADC', task: '读取一个模拟量' },
      { name: 'I²C / SPI', task: '读一个传感器' },
      { name: 'Wi-Fi / BLE', task: '把数据无线发到电脑或手机' },
      { name: 'Python 上位机', task: '接收并保存无线数据' },
      { name: '低功耗', task: '测量并优化一次休眠电流' },
      { name: '数据丢包和异常处理', task: '统计丢包率并加重传' },
      { name: '后续：FreeRTOS 深入', task: '进入项目阶段后再学' }
    ],
    note: '不同 ESP32 芯片系列的外设和 ADC 特性可能不同，具体以实际型号数据手册为准。'
  },
  vision: {
    id: 'vision', name: '分支 C：机器视觉', short: '机器视觉',
    fit: '有相机、镜头、光源、标定板或边缘计算平台。',
    steps: [
      { name: 'Python', task: '能读写文件并处理列表' },
      { name: 'NumPy', task: '对图像数组做基本运算' },
      { name: 'OpenCV', task: '读入、显示、保存一张图' },
      { name: '相机与光源', task: '拍出亮度均匀的图像' },
      { name: '相机标定', task: '用标定板求畸变参数' },
      { name: '图像预处理', task: '做灰度、阈值和去噪' },
      { name: '轮廓和几何测量', task: '测出一个零件的尺寸' },
      { name: '单一检测任务', task: '只做一个缺陷或尺寸任务' },
      { name: '数据集整理', task: '给图片打标签并划分训练测试' },
      { name: '轻量模型', task: '在有基础后再训练小模型' },
      { name: 'MCU 控制补光或触发', task: '用 MCU 控制光源和拍照时机' },
      { name: '系统联调', task: '把视觉结果和硬件动作连起来' }
    ],
    note: '不要让零基础用户一开始就训练复杂目标检测网络。'
  },
  power: {
    id: 'power', name: '分支 D：模拟电路 / 电力电子', short: '电力电子',
    fit: '有低压电源、电子负载、示波器、信号发生器和专业指导。',
    steps: [
      { name: '电路分析', task: '能计算简单串并联和分压' },
      { name: '模电 / 数电', task: '理解二极管、三极管和逻辑门' },
      { name: '运放', task: '搭一个同相放大电路' },
      { name: '放大和滤波', task: '用示波器对比输入输出' },
      { name: 'ADC', task: '把模拟量读进 MCU' },
      { name: 'PWM', task: '输出可调占空比' },
      { name: '低压 DC-DC 概念', task: '了解降压和升压基本原理' },
      { name: '测量误差', task: '分析一次测量误差来源' },
      { name: 'MCU 联调', task: '让 MCU 采集并控制一个参数' },
      { name: '保护电路', task: '了解过流和反接保护' }
    ],
    note: '市电、高压和大功率实验不能作为大一新手的独立练习，必须有指导人员审核。'
  },
  unknown: {
    id: 'unknown', name: '分支 E：平台暂不明确', short: '通用入门',
    fit: '实验室平台还没确认，或只能借到一块开发板。',
    steps: [
      { name: 'C 程序模块化', task: '完成多文件程序' },
      { name: '借一块开发板', task: '确认型号并找到手册' },
      { name: '控制 LED 和按键', task: '完成两个 GPIO 实验' },
      { name: '读一个温度或光照传感器', task: '拿到第一批真实数据' },
      { name: '串口传输到电脑', task: '电脑能收到数据' },
      { name: 'Python 绘图并保存 CSV', task: '画出第一张曲线' },
      { name: '加入简单阈值提示', task: '超阈值时给出提示' },
      { name: '写接线与测试说明', task: '别人能照着复现' }
    ],
    note: '目标是建立开发闭环，而不是立即确定最终竞赛题目。'
  }
};

/* ---------- 每周时间分配（对应 7.6） ---------- */
EHW.timeAllocation = {
  6: { label: '保底路线', items: [{ name: 'C / Python', h: 1 }, { name: '电路与理论', h: 1 }, { name: '硬件实验', h: 2.5 }, { name: '竞赛 / 项目分析', h: 0.5 }, { name: '复盘', h: 1 }] },
  8: { label: '标准路线', items: [{ name: 'C / Python', h: 1.5 }, { name: '电路与理论', h: 1.5 }, { name: '硬件实验', h: 3 }, { name: '竞赛 / 项目分析', h: 1 }, { name: '复盘', h: 1 }] },
  10: { label: '加强路线', items: [{ name: 'C / Python', h: 2 }, { name: '电路与理论', h: 2 }, { name: '硬件实验', h: 3.5 }, { name: '竞赛 / 项目分析', h: 1.5 }, { name: '复盘', h: 1 }] }
};

EHW.hoursRule = {
  6: '保留核心学习和实践，减少拓展阅读和额外题目。',
  8: '显示标准任务。',
  10: '增加实验重复、数据分析和扩展任务，不增加过多新技术。'
};

EHW.weekById = function (id) {
  return EHW.cRemedialWeeks.concat(EHW.weeks).find(function (w) { return w.id === id; });
};
