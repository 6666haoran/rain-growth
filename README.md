# 嵌入式与智能硬件成长计划

面向电子信息工程大一学生的「学习导航 + 项目选题 + 竞赛规划 + 进度管理」个人成长网站。
零依赖静态站点（HTML + CSS + 原生 JS），无需构建、无需后端。

## 在线使用

打开 https://6666haoran.github.io/rain-growth/ 即可，学习进度保存在自己的浏览器本地。

本地使用：解压后直接双击 `index.html`（必须先解压，不能在压缩包里直接打开）。

## 仓库结构

```
index.html            入口页（静态资源带 ?v=版本号，发版时同步递增）
styles.css            全部样式
js/
  data-glossary.js    新手词典（28 条术语）
  data-learning.js    12 周路线 + 3 周补基础 + 平台分支 + 术语接任务
  data-projects.js    7 个硬件项目方案 + 筛选维度
  data-lessons.js     STM32 跟做课 W04 / W05（批次 1）
  data-lessons-extra.js  STM32 跟做课 W06–W08（批次 2）、选修实验与排错总索引（批次 3）
  data-ai.js          计算机与 AI 实践专题：五条路线、3 个短练习、能力检查、
                      软件项目、赛事卡（届次与日期只写核实过的）
  data-ai-extra.js    专题批次 2 / 3：路线补全、最小方案步骤、大创示例、
                      团队分工与材料、可穿戴实验
  data-misc.js        评估问卷、竞赛、实验室、资源库、首项任务（虚拟开发板三关）
logic.js            推荐与路线生成规则 + 动态排程（改版设计 §6）+ WARM-01 微型语言解析
  store.js            LocalStorage 存储与备份导入导出
  app.js              页面渲染与交互
tools/
  verify-scenarios.js 8 组画像推荐逻辑自检
  verify-schedule.js  动态排程 + 旧备份兼容自检
  verify-content.js   内容完整性自检（课程/路线/项目的引用一致性与必填字段）
  make-zip.js         打包离线 zip（条目名 UTF-8）
  inspect-zip.js      zip 内容自检
```

## 更新发布流程

1. 修改文件后本地自测；
2. 逻辑与内容改动跑三套自检：
   `node tools/verify-scenarios.js`、`node tools/verify-schedule.js`、`node tools/verify-content.js`；
3. 提交并推送到 `main`，GitHub Pages 会自动更新；
4. **同时递增 `index.html` 里静态资源的 `?v=` 版本号**，避免用户拿到新 HTML + 旧 JS 的半更新状态；
5. 用户刷新页面即拿到新版，其本地进度不受影响。

## 注意事项

- **不要更换部署域名**：用户进度绑定在域名（origin）上，换域名等于清零；
- 修改任务 ID 或存储字段前先确认兼容性，`store.js` 按「默认值 + 旧数据合并」读取；
- 内容依据《电子信息工程大一_嵌入式智能硬件互动网站设计说明书》V1.0 制作。
