# 项目交付

当用户要求将资料库或本项目其他页面打包交付开发、更新交付 ZIP、生成 GitCode 路径映射时，读取并使用 `.agents/skills/design-handoff/SKILL.md`。从当前源码重新打包，页面配置位于 `handoff/`，输出位于工作区 `../deliveries/`。

# 单 Agent flow 预览同步

用户固定通过 `../deliveries/single-agent-completed.html?v=type-scale` 查看单 Agent 说话 flow。此文件是引用 `dist/business.html?frame=single-completed` 的轻量入口，不再保存组件快照。保留该固定入口及单 Agent 完成态参数，不要用独立快照覆盖它。

修改该 flow、侧栏或其依赖的组件/样式后，执行 `node scripts/build.mjs`。用户刷新固定入口即可读取工作区最新构建，无需再次导出。源码修改仍需构建；当前不提供保存源码后自动热更新。

需要重建入口时执行 `python3 scripts/export-single-agent.py`。仅在用户要求可脱离工作区的单文件时使用 `--standalone`，输出独立的 `../deliveries/single-agent-completed-standalone.html`，不覆盖日常预览入口。

# 源码分层

通用组件在 `components/`，业务在 `business/`，两者各有自己的 preview 子目录。运行资源只有 `assets/` 一份，禁止再复制 assets 或组件。构建产物在 `dist/`。不再设置顶层 `preview/` 或旧地址转接层；固定入口直接引用 dist，禁止重新添加重复 HTML 快捷入口。根目录只保留 `index.html` 总导航。
