/* 资源库扩充（改版清单 v1.8 §10–§13）
   每条资源写清：语言 / 所用工具 / 指定章节 / 访问条件 / 核验日。
   课程与章节只写核对过的入口；规模、技术栈和开课学期以原站为准。
   依赖：需在 data-misc.js 之后加载。 */
window.EHW = window.EHW || {};

(function () {
  if (!Array.isArray(EHW.resources)) return;

  /* 任务标签：同一个资源条目可被不同课程引用（§12 资源库） */
  function R(o) {
    return Object.assign({
      official: true,
      checked: '2026-12-06',
      lang: '', tool: '', chapter: '', access: '公开可访问', tasks: [], stage: '按任务查阅'
    }, o);
  }

  var GROUPS = [
    {
      id: 'course-c', name: '编程入门（C / Python）',
      items: [
        R({ name: '浙大《程序设计入门——C 语言》', type: '公开课', use: 'C 入门：变量、判断、循环、数组、函数', lang: 'C', tool: '任意 C 编译器',
          chapter: '控制结构、数组、函数', access: '中国大学 MOOC 注册后可看', stage: 'W00A–W00C',
          url: 'https://www.icourse163.org/course/ZJU-199001', tasks: ['W00A', 'W00B', 'W00C'], note: '只选当前任务用到的章节，不必整门刷完。' }),
        R({ name: 'CS50P（Python 编程入门）', type: '公开课', use: 'Python 起步：函数、条件、文件读写、单元测试', lang: 'Python', tool: 'Python 3',
          chapter: 'Functions and Variables、Conditionals、File I/O、Unit Tests', access: '公开可访问（英文）', stage: 'A 路线起步',
          url: 'https://cs50.harvard.edu/python/', tasks: ['AI-EX-01', 'AI-A-01'], note: '先能改参数并解释结果，再打开文件读写。' }),
        R({ name: 'CS50x（计算机科学导论）', type: '公开课', use: '算法、SQL 与 Web 过渡', lang: 'C / Python / SQL', tool: '任意编辑器',
          chapter: '算法、SQL、Web', access: '公开可访问（英文）', stage: 'A 路线进阶',
          url: 'https://cs50.harvard.edu/x/syllabus/', tasks: ['AI-A-03', 'AI-A-04'] }),
        R({ name: 'MIT Missing Semester（工具与 Git）', type: '公开课', use: '命令行、Git、调试等工具基础', lang: 'Shell / Git', tool: '终端',
          chapter: 'Shell、Git、Debugging', access: '公开可访问（英文）', stage: '第一次跑通之后',
          url: 'https://missing.csail.mit.edu/2026/', tasks: ['AI-A-02'], note: 'Git 跟在第一次运行成功之后：先存一版有意义的版本。' })
      ]
    },
    {
      id: 'course-hw', name: 'STM32 与 ESP32',
      items: [
        R({ name: '江协科技 STM32 课程入口', type: '厂商课程', use: 'GPIO 输入输出与 LED、串口发送', lang: 'C', tool: '标准外设库 / Keil',
          chapter: 'GPIO 输入输出、LED、串口发送', access: '公开可访问', stage: 'W04–W05',
          url: 'https://jiangxiekeji.com/tutorial/32.html', tasks: ['W04', 'W05'] }),
        R({ name: '江协科技视频目录', type: '视频目录', use: '按章节跟学，不做硬链接', lang: 'C', tool: '标准外设库',
          chapter: '按任务查对应章节', access: '公开可访问', stage: 'W04–W08',
          url: 'https://www.bilibili.com/list/383400717?bvid=BV1th411z7sn&oid=206940155', tasks: ['W04', 'W05', 'W06', 'W07', 'W08'] }),
        R({ name: '野火 F103 HAL 教程', type: '厂商文档', use: 'CubeMX 建工程、GPIO、USART', lang: 'C', tool: 'CubeMX + HAL',
          chapter: 'CubeMX 建工程、GPIO、USART', access: '公开可访问', stage: 'W04–W05（HAL 工具链）',
          url: 'https://doc.embedfire.com/mcu/stm32/f103/hal_general/zh/latest/index.html', tasks: ['W04', 'W05'] }),
        R({ name: 'ST 开发者区', type: '厂商官网', use: '安装、芯片适配与官方例程', lang: 'C', tool: 'STM32CubeIDE',
          chapter: '按芯片型号查', access: '公开可访问', stage: '装环境遇到问题时',
          url: 'https://www.st.com/content/st_com/en/stm32-mcu-developer-zone.html', tasks: ['W04'] }),
        R({ name: '乐鑫 ESP32 入门', type: '厂商文档', use: 'ESP32 板卡、配置、刷写与监视器流程', lang: 'C', tool: 'ESP-IDF',
          chapter: 'Get Started', access: '公开可访问', stage: 'ESP32 分支',
          url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32/get-started/index.html', tasks: ['W04', 'W05'], note: '复用「能刷写、能输出、能保存」三个验收目标。' })
      ]
    },
    {
      id: 'course-web', name: 'Web 与全栈',
      items: [
        R({ name: 'MDN 核心学习模块（中文）', type: '官方文档', use: 'HTML 结构、交互与可访问性', lang: 'HTML / CSS / JavaScript', tool: '浏览器',
          chapter: '结构、交互、可访问性', access: '公开可访问', stage: 'A 路线页面练习',
          url: 'https://developer.mozilla.org/zh-CN/docs/Learn_web_development/Core', tasks: ['AI-A-02B', 'AI-A-04'] }),
        R({ name: 'Full Stack Open（基础部分）', type: '公开课', use: '网页与服务器的交互，作为 JS 全栈进阶入口', lang: 'JavaScript', tool: 'Node.js',
          chapter: 'Part 0：Web 应用基础', access: '公开可访问（英文）', stage: 'A 路线进阶',
          url: 'https://fullstackopen.com/en/part0/fundamentals_of_web_apps/', tasks: ['AI-A-05'], note: 'A 路线只选一套后端作为跟做方案：Python 主线参考 CS50x 的 SQL 与 Flask。' })
      ]
    },
    {
      id: 'course-ai', name: '多模态、智能体与模型原理',
      items: [
        R({ name: 'Hugging Face 视觉语言模型课', type: '公开课', use: '多模态模型的用途与评估', lang: 'Python', tool: 'transformers',
          chapter: 'Unit 4：Multimodal Models / VLM 介绍', access: '公开可访问（英文）', stage: 'B 路线入门',
          url: 'https://huggingface.co/learn/computer-vision-course/unit4/multimodal-models/vlm-intro', tasks: ['AI-B-01', 'AI-B-02'], note: '入门只看用途和评估部分。' }),
        R({ name: 'Hugging Face 智能体基础', type: '公开课', use: '智能体的工具概念', lang: 'Python', tool: '任意编辑器',
          chapter: 'Unit 1：Introduction（工具概念）', access: '公开可访问（英文）', stage: 'C 路线入门',
          url: 'https://huggingface.co/learn/agents-course/en/unit1/introduction', tasks: ['AI-C-01B', 'AI-C-02'] }),
        R({ name: 'Datawhale All-in-RAG', type: '开源教程', use: '需要检索或评估时再查对应章节', lang: 'Python', tool: '任意编辑器',
          chapter: '按需要查检索 / 评估章节', access: '公开可访问', stage: 'C 路线进阶',
          url: 'https://github.com/datawhalechina/all-in-rag', tasks: ['AI-C-03', 'AI-C-06'] }),
        R({ name: 'Google 机器学习速成课', type: '公开课', use: '分类、数据划分与过拟合', lang: 'Python', tool: 'Colab 或本地',
          chapter: '分类、数据划分、过拟合', access: '公开可访问（英文）', stage: 'D 路线',
          url: 'https://developers.google.com/machine-learning/crash-course', tasks: ['AI-D-01', 'AI-D-04', 'AI-D-05'] }),
        R({ name: 'PyTorch Learn the Basics', type: '官方教程', use: '准备训练小模型时再进入', lang: 'Python', tool: 'PyTorch',
          chapter: '数据加载、建模、优化', access: '公开可访问（英文）', stage: 'D 路线进阶',
          url: 'https://docs.pytorch.org/tutorials/beginner/basics/intro.html', tasks: ['AI-D-06', 'AI-D-07'] })
      ]
    },
    {
      id: 'course-algo', name: '算法与题库',
      items: [
        R({ name: 'OI Wiki 学习路线', type: '开源知识库', use: '定位枚举、二分、前缀和、搜索、动态规划知识点', lang: 'C / C++', tool: '任意编译器',
          chapter: '枚举、二分、前缀和、搜索、动态规划', access: '公开可访问', stage: 'E 路线',
          url: 'https://oi-wiki.org/contest/roadmap/', tasks: ['AI-E-01', 'AI-E-03', 'AI-E-04', 'AI-E-G1', 'AI-E-P1'], note: '用来定位知识点；赛事资格以对应组委会说明为准。' }),
        R({ name: 'CSES 题库', type: '题库', use: '按主题选题练习', lang: 'C / C++ / Python', tool: '任意编译器',
          chapter: '按主题选取（Missing Number、Message Route 等）', access: '公开可访问（英文）', stage: 'E 路线',
          url: 'https://cses.fi/problemset/', tasks: ['AI-E-01', 'AI-E-05'], note: '先用 Missing Number 练数组与输入，理解广度优先搜索后再做 Message Route。' })
      ]
    },
    {
      id: 'contest-extra', name: '赛事与大创（补充入口）',
      items: [
        R({ name: '第十八届蓝桥杯高校通知示例', type: '高校通知', use: '了解当前报名流程与科目设置', lang: '', tool: '',
          chapter: '按通知原文', access: '公开可访问', stage: '报名期',
          url: 'https://jwc.shmtu.edu.cn/2026/1127/c8546a334252/page.htm', tasks: [], official: false,
          note: '仅作流程示例；报名资格、日期与组别以当届官网和本校通知为准。' }),
        R({ name: '4C 2026 届原文', type: '赛事通知', use: '届次、类别与决赛时间', lang: '', tool: '',
          chapter: '按通知原文', access: '公开可访问', stage: '备赛期',
          url: 'https://jsjds.blcu.edu.cn/info/1042/2294.htm', tasks: [] }),
        R({ name: 'CCPC 官网', type: '赛事官网', use: '算法团队赛信息', lang: '', tool: '',
          chapter: '按官网', access: '公开可访问', stage: '备赛期',
          url: 'https://ccpc.io/', tasks: [], note: '本站未能核实该站归属与赛程，报名请以学校算法队或官方渠道为准。' }),
        R({ name: '教育部国创计划管理办法', type: '政策文件', use: '大创申报要求与过程管理', lang: '', tool: '',
          chapter: '按文件原文', access: '公开可访问', stage: '第一年 Q1',
          url: 'https://www.moe.gov.cn/srcsite/A08/s5672/201907/t20190724_392132.html', tasks: [] })
      ]
    }
  ];

  GROUPS.forEach(function (g) {
    if (EHW.resources.some(function (x) { return x.id === g.id; })) return;
    EHW.resources.push(g);
  });

  /* 资源库筛选项（§12：可按语言、阶段、板型、工具链和任务过滤） */
  EHW.resourceFilters = {
    langs: ['C', 'Python', 'JavaScript', 'HTML / CSS / JavaScript', 'C / C++'],
    stages: ['W00A–W00C', 'W04–W05', 'W04–W08', 'A 路线起步', 'A 路线进阶', 'B 路线入门', 'C 路线入门', 'C 路线进阶', 'D 路线', 'D 路线进阶', 'E 路线', '报名期', '备赛期', '第一年 Q1'],
    tools: ['标准外设库 / Keil', 'CubeMX + HAL', 'ESP-IDF', 'Python 3', 'PyTorch', 'STM32CubeIDE', 'Node.js', '浏览器', '终端']
  };
})();
