---
name: design-handoff
description: 将本项目的资料库或其他 Agentbox 页面打包为可交付开发的离线预览 ZIP，生成 GitCode 目录映射、Lucide 来源清单和冲突保护同步脚本；用于交付、重新打包或新增页面交付配置。
---

# 开发交付打包

项目根是本 skill 向上三级的 agentbox；工作区根下 deliveries 是产物目录。主要实现为 [scripts/package.py](scripts/package.py)，可执行 `--help` 查看参数。输入必须来自当前项目源码，不能在旧交付副本上叠加打包。

## 执行

从工作区根运行资料库交付：

```sh
python3 agentbox/.agents/skills/design-handoff/scripts/package.py \
  --config agentbox/handoff/library.json \
  --repo "/实际位置/MindAgent-Client"
```

`--repo` 是用于比对的本地仓库根目录，只读；不能把它当作已经同步的 GitCode 远端。同一区域按配置 id 使用固定 ZIP 文件名 `deliveries/<id>-handoff.zip`，每次成功构建和校验后原子覆盖上一版；失败保留上一版 ZIP。交付文件夹也固定为 `deliveries/<id>-handoff/`，校验通过后整体替换，清除旧版残留文件；失败回滚，临时备份自动清理，不保留重复目录。需要 Python 3.9+ 和 Node.js，无 npm 安装步骤。

有现成 Playwright 和桌面 Chrome 时，追加 `--playwright "/实际位置/web/frontend/node_modules/playwright"`，用 `file://` 验证构建文件夹及 ZIP 的独立解压副本，拦截网络，检查渲染、异常和破损图片。若沙箱阻止浏览器启动，按工具的实际授权机制处理；无法验证时如实报告 `browser: not_run`，不要声称已验证离线可用。正常预览不依赖 Playwright，它只用于制作者验收。

发布前查看 VALIDATION.json、BUILD_LOG.json 和映射统计；警告或已有业务测试失败不能隐藏。浏览器检查只覆盖初始渲染，不能声称所有交互或生产接口已验证。默认脚本不调用已知不兼容的 source-flow.test.cjs / embed-assets.cjs；具体页面已有可用测试时另行运行并记录结果。

## 其他页面

复制 `agentbox/handoff/library.json` 为新的配置。设置：

- `id`：小写短横线标识，决定 design/<id>-handoff 和输出名。
- `title`、`scaffold`、`page`：名称、相对项目根的业务源码目录（当前为 business）、相对 business 的主源码文件。脚本保留 components、business、assets、scripts，并在 dist 构建预览。
- `query`：进入该页面所需的 URL 查询参数；确保 scaffold 的 demo 确实能进入页面，仅填写 page 不会自动改写 demo 或切换页面。
- `expected_text`：浏览器验证应出现的页面文字，避免验证到了错误页面。
- `page_assets`、`icon_namespace`：局部资源相对项目根路径与 design/icon 下子目录；无局部资产时省略。
- `production_page_target`：只有检查业务结构后才能填写；未确认用 null，不要猜测覆盖目录。
- `notes`：页面范围、演示数据、真实业务待接入项和已知测试限制，按页面实际情况填写。

若页面不采用现有 scripts/build.mjs 和 React 离线运行库结构，先适配构建流程，不能用本脚本假装成功打包。共享资产只复制根 assets 一份；源码与预览资源按分层目录交付，不修改源工程。

## 保持的交付语义

- 默认同步设计预览和共享图标；组件/token 必须审核后使用 --include-shared。同步脚本不接生产路由，不改 import，不自动提交或 push。
- 来源区分 Lucide、文件资源、未知名和动态引用；配置候选不代表实际渲染。修改图标扫描器时维护项目 scripts/catalog-icons.cjs，包中使用该最新版。
- 映射是逐文件清单；新文件下次打包自动发现，已经交付的包新增文件需更新清单。删除和重命名不自动删除仓库文件。
- SHA256SUMS 是包文件完整性快照；manifest 自身 source_sha256 留空避免自引用。ZIP 字节内容与输出文件夹逐文件核对。
- “离线预览”表示完整解压后打开 index.html，仍依赖包内资源，不能称为一个独立 HTML。

向用户交付固定 ZIP 链接、简短范围和实际验证结果。同一区域覆盖上一版 ZIP，不生成带日期的 ZIP；文件夹也不带日期；不同区域用不同 id，互不覆盖。用户要求删除现有 ZIP 时删除对应产物，不删除源码或解压目录。
