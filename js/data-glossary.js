/* 新手词典：全站公共术语库
   字段：id / term / alias / cat / plain(零基础解释) / analogy(生活类比) / when(什么时候会用) / related(相关课程周次) */
window.EHW = window.EHW || {};

EHW.glossaryCategories = [
  { id: 'program', name: '编程与工具' },
  { id: 'hardware', name: '硬件基础' },
  { id: 'comm', name: '通信接口' },
  { id: 'signal', name: '模拟与信号' },
  { id: 'data', name: '数据与 AI' },
  { id: 'measure', name: '测量可靠性' }
];

EHW.glossary = [
  {
    id: 'c-lang', term: 'C 语言', alias: ['C语言'], cat: 'program',
    plain: '一种让电脑按指令一步一步工作的编程语言。',
    analogy: '像给同事写一份非常明确的操作手册：先做第 1 步，再做第 2 步，不能靠猜。',
    when: '写 MCU 程序、读写文件、做数据处理时都会用到。',
    related: ['W01', 'W02']
  },
  {
    id: 'mcu', term: 'MCU', alias: ['单片机', '微控制器'], cat: 'hardware',
    plain: '微控制器，可以理解为一块能控制硬件的小电脑。',
    analogy: '像一台没有屏幕和键盘、只负责“读传感器、控电机”的专用小主机。',
    when: '控制传感器、显示器、电机，做数据采集和本地判断。',
    related: ['W04']
  },
  {
    id: 'board', term: '开发板', alias: [], cat: 'hardware',
    plain: '把 MCU 和常用电路做在一起、方便学习和实验的电路板。',
    analogy: '像已经组装好的“实验套装”，你不用从零焊电路就能开始写程序。',
    when: '入门实验、验证外设功能时使用。',
    related: ['W04']
  },
  {
    id: 'gpio', term: 'GPIO', alias: ['通用输入输出'], cat: 'hardware',
    plain: '可以读取高低电平、也可以输出高低电平的引脚。',
    analogy: '像一排可以手动开关的灯座：开灯就是高电平，关灯就是低电平。',
    when: '控制 LED、读取按键、驱动简单外设。',
    related: ['W04']
  },
  {
    id: 'uart', term: 'UART', alias: ['串口', '串行通信'], cat: 'comm',
    plain: '一种常见的串行通信方式，只需要少量几根线。',
    analogy: '像两个人用对讲机一句一句轮流说话，说完一句再等对方回。',
    when: 'MCU 和电脑之间传数据、打印调试信息。',
    related: ['W05', 'W08']
  },
  {
    id: 'adc', term: 'ADC', alias: ['模数转换'], cat: 'signal',
    plain: '把连续变化的模拟电压转换成电脑能处理的数字。',
    analogy: '像把一条起伏的温度曲线，换成一串可以写进表格里的数字。',
    when: '读取温度、光照、振动等模拟传感器。',
    related: ['W06', 'W07']
  },
  {
    id: 'pwm', term: 'PWM', alias: ['脉宽调制'], cat: 'signal',
    plain: '用非常快速的开关来控制平均输出效果。',
    analogy: '像快速开灯关灯，开的时间长一点，灯看起来就更亮。',
    when: '调 LED 亮度、控制电机转速、输出模拟电压。',
    related: ['W06']
  },
  {
    id: 'i2c', term: 'I²C', alias: ['I2C', 'IIC'], cat: 'comm',
    plain: '只用两根主要信号线就能连接多个设备的通信方式。',
    analogy: '像一条公交线路，一根线报站，一根线上下客，很多设备共用。',
    when: '读取温湿度、姿态等数字传感器。',
    related: ['W07']
  },
  {
    id: 'spi', term: 'SPI', alias: [], cat: 'comm',
    plain: '一种常见的高速同步通信方式。',
    analogy: '像一条多车道高速公路，车多但速度快，需要更多线路。',
    when: '连接显示屏、高速传感器、存储卡。',
    related: ['W07']
  },
  {
    id: 'timer', term: '定时器', alias: ['定时器'], cat: 'hardware',
    plain: '按设定时间触发动作的硬件模块。',
    analogy: '像一个会自己响的闹钟，到点就提醒 CPU 做某件事。',
    when: '定时采样、精确延时、产生 PWM。',
    related: ['W05', 'W06']
  },
  {
    id: 'interrupt', term: '中断', alias: [], cat: 'hardware',
    plain: '发生重要事件时，让 CPU 暂停当前任务先去处理事件。',
    analogy: '像你正在写报告，电话响了先接电话，接完再继续写。',
    when: '按键响应、串口接收、定时任务。',
    related: ['W05']
  },
  {
    id: 'dma', term: 'DMA', alias: [], cat: 'hardware',
    plain: '让数据在外设和内存之间自动搬运，减少 CPU 参与。',
    analogy: '像请了一个搬运工专门搬箱子，你只管做更重要的事。',
    when: '连续采样、大批量数据传输。',
    related: ['W06', 'W12']
  },
  {
    id: 'sensor', term: '传感器', alias: [], cat: 'hardware',
    plain: '把温度、光线、振动等物理量变成可读取信号的器件。',
    analogy: '像人的眼睛和皮肤，把外界的冷暖明暗变成“感觉”。',
    when: '环境和设备状态监测。',
    related: ['W07']
  },
  {
    id: 'sampling', term: '采样率', alias: [], cat: 'signal',
    plain: '每秒读取信号多少次，单位通常是 Hz。',
    analogy: '像拍照片：每秒拍得越多，越能看清快速变化的过程。',
    when: '振动采集、电流波形记录。',
    related: ['W06', 'W11']
  },
  {
    id: 'filter', term: '滤波', alias: ['数字滤波'], cat: 'signal',
    plain: '减少不需要的信号成分，让数据更容易分析。',
    analogy: '像戴降噪耳机，把嗡嗡的环境噪声压下去。',
    when: '去除部分噪声、平滑曲线。',
    related: ['W10']
  },
  {
    id: 'rms', term: 'RMS', alias: ['均方根'], cat: 'signal',
    plain: '用一个数值描述交流或变化信号的有效强度。',
    analogy: '像用“平均身高”代表一群人，一眼看出整体水平。',
    when: '振动、电压、电流的强度分析。',
    related: ['W11']
  },
  {
    id: 'fft', term: 'FFT', alias: ['快速傅里叶变换', '频谱'], cat: 'signal',
    plain: '把信号拆开，帮助观察里面有哪些频率成分。',
    analogy: '像用三棱镜把白光分成七色，看清每种颜色各占多少。',
    when: '振动频谱分析、寻找异常频率。',
    related: ['W11']
  },
  {
    id: 'dataset', term: '数据集', alias: [], cat: 'data',
    plain: '按规则整理好的数据集合。',
    analogy: '像一本分类清楚的题库，题目和答案都标好了。',
    when: '训练和测试算法、复现实验。',
    related: ['W09', 'W11']
  },
  {
    id: 'baseline', term: '基线', alias: [], cat: 'data',
    plain: '用来做比较的简单方法。',
    analogy: '像跑步时先记录“不训练能跑多远”，才知道训练有没有用。',
    when: '判断新方法是否真的有提升。',
    related: ['W11', 'W12']
  },
  {
    id: 'ml', term: '机器学习', alias: [], cat: 'data',
    plain: '让程序从数据中学习规律、而不是人工写死规则的方法。',
    analogy: '像让学生做很多例题后自己总结解题套路。',
    when: '异常识别、分类和预测。',
    related: ['W11']
  },
  {
    id: 'edge-ai', term: '边缘 AI', alias: ['边缘AI', '边缘部署'], cat: 'data',
    plain: '在设备本地运行 AI，而不是全部依赖云端。',
    analogy: '像把字典背在身上，随时能查，不用每次都上网。',
    when: 'MCU 或边缘设备上做本地推理。',
    related: ['W12']
  },
  {
    id: 'overfit', term: '过拟合', alias: [], cat: 'data',
    plain: '模型只记住了训练数据，遇到新数据就表现很差。',
    analogy: '像把模拟题答案背下来，一换新题就不会做。',
    when: '检查模型是否真的可靠。',
    related: ['W11']
  },
  {
    id: 'confusion', term: '混淆矩阵', alias: [], cat: 'data',
    plain: '展示模型把各个类别判断成什么的表格。',
    analogy: '像一张成绩单，写清“该报警时漏报了多少、没故障时误报了多少”。',
    when: '分类效果分析。',
    related: ['W11']
  },
  {
    id: 'macro-f1', term: 'Macro-F1', alias: ['F1'], cat: 'data',
    plain: '综合衡量各个类别识别表现的指标。',
    analogy: '像算各科平均分，而不是只看总分，避免某科拉高整体。',
    when: '类别数量不均衡时评估模型。',
    related: ['W11']
  },
  {
    id: 'pcb', term: 'PCB', alias: ['印刷电路板'], cat: 'hardware',
    plain: '把电子元件连接起来的印刷电路板。',
    analogy: '像城市的道路网，把各个建筑（元件）连成整体。',
    when: '制作自己的硬件、正式参赛作品。',
    related: ['W12']
  },
  {
    id: 'bom', term: 'BOM', alias: ['元器件清单'], cat: 'hardware',
    plain: '项目用到的全部元器件清单。',
    analogy: '像菜谱的食材清单，买多少、多少钱一目了然。',
    when: '成本估算、采购和复现。',
    related: ['W12']
  },
  {
    id: 'ref-channel', term: '参考通道', alias: [], cat: 'measure',
    plain: '用来和测量通道比较的已知输入或参考信号。',
    analogy: '像一把标准尺，用来检查你手里的尺子准不准。',
    when: '自检、校准和判断数据是否可信。',
    related: ['W07', 'W12']
  },
  {
    id: 'drift', term: '传感器漂移', alias: ['漂移'], cat: 'measure',
    plain: '传感器在相同条件下，读数随时间慢慢偏离真实值。',
    analogy: '像一台慢慢走偏的钟，时间越久误差越大。',
    when: '长期测量和传感器健康监测。',
    related: ['W10', 'W12']
  }
];

EHW.termById = function (id) {
  return EHW.glossary.find(function (t) { return t.id === id; });
};
