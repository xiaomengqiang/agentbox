# Agentbox Client

组件库与业务页面从顶层分开维护，共用唯一的 `assets/`。全部组件与图标均保留，不按当前引用裁剪。

## 工作区结构

```text
mindagent client端/
├── agentbox/                     项目源码
│   ├── components/
│   │   ├── base/                 16 个基础组件
│   │   ├── composite/            PopWindow 等组合组件
│   │   └── preview/              组件展示入口、视图、展示样式和工具
│   ├── business/
│   │   ├── chat/                 ChatComposer、ChatSession、SwarmPanel
│   │   ├── library/              资料库及专属组件
│   │   ├── extensions/           扩展资源及专属组件
│   │   ├── layout/               ChatWorkspace 和 Sidebar
│   │   ├── shared/               常量、Hook、工具和业务公共样式
│   │   └── preview/              业务演示入口及资料库/扩展演示数据
│   ├── assets/                   唯一运行资源目录
│   │   ├── icons/                全量功能图标及业务专属图标
│   │   ├── images/               头像、插画及图片
│   │   ├── fonts/                字体
│   │   ├── styles/               主题和设计变量
│   │   └── vendor/               React、Babel、ECharts、Lucide 离线表
│   ├── 视觉素材/                 原始素材及指定的对话头像
│   │   ├── 蜂群头像/
│   │   ├── client-小鸟更新/
│   │   └── 产品原始资源/
│   ├── docs/history/             历史迁移记录，不作为当前验收结果
│   ├── scripts/                  构建、图标扫描、导出工具
│   ├── handoff/                  交付配置
│   ├── dist/                     自动生成的 business.html、components.html
│   ├── .agents/                  项目技能
│   └── index.html                总导航
├── deliveries/                   固定预览入口和已有交付快照
├── sites/                        独立站点产物
└── AGENTS.md
```

## 维护边界

- 通用组件只在 `components/base` 或 `components/composite` 修改，不依赖 business。
- 业务专属组件留在业务域内部；业务通过相对 import 引用组件库，不复制组件。
- 组件展示只放在 `components/preview`；业务演示只放在 `business/preview`。
- 通用运行资源维护在 `assets/`，原始设计素材放在 `视觉素材/`。用户指定直接引用的新版小鸟素材是例外，保留其指定路径；不为目录整理再复制一套资源。
- 当前静态预览从 `dist/` 打开，运行资源 URL 为 `../assets/...`；生产接入时由项目构建工具处理资源 import。
- `dist/` 是构建产物，不手工修改。`deliveries/` 中旧交付是历史快照，本次目录迁移不会自动重写已交付 ZIP；需要更新时从当前源码重新打包。

## 构建与预览

从工作区根执行：

```sh
node agentbox/scripts/build.mjs
node agentbox/scripts/catalog-icons.cjs
```

一次构建分别生成两个预览，两者共享组件与资源，展示样式单独打包。打开 `agentbox/index.html` 选择业务或组件展示。资料库直接链接 `dist/business.html?libraryLayout=tabs`，扩展资源直接链接 `dist/business.html?page=plugin`；不再维护根目录下的快捷 HTML。

单 Agent 固定入口 `deliveries/single-agent-completed.html?v=type-scale` 保持不变，直接加载 `agentbox/dist/business.html?frame=single-completed`，保留查询参数。唯一构建命令是 `node agentbox/scripts/build.mjs`，不再保留旧地址和旧命令转接层。

```sh
python3 agentbox/scripts/export-single-agent.py
# 仅需独立单文件时：
python3 agentbox/scripts/export-single-agent.py --standalone
```

## 交付

配置在 `handoff/`。使用 `.agents/skills/design-handoff/SKILL.md` 从当前 components、business、assets、scripts 生成独立交付包，并检查 VALIDATION.json。新交付保留分层源码和唯一资源树；共享组件/token 的生产同步仍需审核，不自动接入生产路由。

图标来源详见 `ICON_SOURCES.md` 与 `ICON_SOURCES.json`，清单是静态引用候选，不代表运行时覆盖率。构建中的已有非 Lucide 名称和硬编码颜色警告需在生产接入时审核。

用户指定的对话状态头像 `fail.png`、`generating.webp`、`success.png` 位于 `视觉素材/client-小鸟更新/agent对话-头像/`，页面直接引用该位置；交付与独立导出包含这些依赖。

新版小鸟设计源文件在 `视觉素材/client-小鸟更新/`。专家头像运行资源位于 `assets/images/swarm-avatars/`，飞行小鸟统一引用 `assets/images/bird.webp`。Client Logo、默认头像、对话状态头像、完成态图片、首页视频，以及用户指定移动的 `chat-preview-mascots.svg`、`slogan.png` 保持视觉素材目录引用。交付与独立导出需包含实际引用的依赖。

历史迁移记录保存在 `docs/history/`，其中的路径和验收结论只代表记录生成时的状态。`dist/` 仅保存当前构建生成的两个 HTML，不混放历史报告。

## HTML 文件边界

- 根目录：仅 `index.html` 总导航。
- `dist/`：仅 `business.html`、`components.html` 两份生成页面。
- 不设置顶层 `preview/`；预览入口直接指向 `dist/`。
- `components/preview/`、`business/preview/`：JSX、CSS 和演示数据源码。
- `视觉素材/产品原始资源/resources.html`：原始产品参考档案，不是本项目预览入口。
- 工作区 `deliveries/`：固定单 Agent 入口与按需生成的交付快照，目录整理不重写历史交付。
