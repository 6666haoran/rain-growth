# 嵌入式与智能硬件成长计划

面向电子信息工程大一学生的「学习导航 + 项目选题 + 竞赛规划 + 进度管理」个人成长网站。
零依赖静态站点（HTML + CSS + 原生 JS），无需构建、无需后端。

## 在线使用

打开 https://6666haoran.github.io/rain-growth/ 即可，学习进度保存在自己的浏览器本地。

本地使用：解压后直接双击 `index.html`（必须先解压，不能在压缩包里直接打开）。

## 仓库结构

```
index.html            入口页
styles.css            全部样式
js/
  data-glossary.js    新手词典（28 条术语）
  data-learning.js    12 周路线 + 3 周补基础 + 平台分支
  data-projects.js    7 个项目方案 + 筛选维度
  data-misc.js        评估问卷、竞赛、实验室、资源库
  logic.js            推荐与路线生成规则（对应设计说明书第 16 章）
  store.js            LocalStorage 存储与备份导入导出
  app.js              页面渲染与交互
tools/
  verify-scenarios.js 8 组画像推荐逻辑自检（node tools/verify-scenarios.js）
  make-zip.js         打包离线 zip（条目名 UTF-8）
  inspect-zip.js      zip 内容自检
```

## 更新发布流程

1. 修改文件后本地自测；
2. 逻辑改动跑一遍 `node tools/verify-scenarios.js`；
3. 提交并推送到 `main`，GitHub Pages 会自动更新；
4. 用户刷新页面即拿到新版，其本地进度不受影响。

## 注意事项

- **不要更换部署域名**：用户进度绑定在域名（origin）上，换域名等于清零；
- 修改任务 ID 或存储字段前先确认兼容性，`store.js` 按「默认值 + 旧数据合并」读取；
- 内容依据《电子信息工程大一_嵌入式智能硬件互动网站设计说明书》V1.0 制作。
