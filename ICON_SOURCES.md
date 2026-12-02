# 图标来源与批量替换清单

此清单由 `node scripts/catalog-icons.cjs` 生成。依据随工程交付的 Lucide 离线表核对名称，不依赖在线最新版。

- **lucide**：名称存在于离线表；来源文件和行号如下。配置候选不代表一定在屏幕显示。
- **local-asset**：Icon 的 mask/src 通路，本地 SVG/图片；原始设计来源未知，不能凭外观或文件名认定来自 Lucide。
- **unresolved-name**：名称不在当前离线表中，需要人工确认，不标为 Lucide。
- **dynamic**：变量/条件表达式；JSON 保留表达式及位置，替换前追踪上游配置。

`mask > src > name`，同时传入时优先使用资源。data.js 中的 icon 可能仅是备用元数据，实际文件图标由 Library/icons.js 返回本地 SVG。图标列表覆盖交付预览的外围页面，包含配置候选，不等于资料库当前实际显示数量。

## Lucide 名称与调用位置

| 名称 | 位置（含配置候选） |
|---|---|
| `arrow-left` | `components/base/Tab/index.jsx:122`（配置）、`components/base/Tab/index.jsx:122`（配置）、`components/base/Tab/index.jsx:122`（配置）、`business/library/components/PathBar/index.jsx:9`、`business/library/index.jsx:429`（配置）、`business/library/index.jsx:429`（配置）、`business/library/index.jsx:429`（配置）、`business/library/index.jsx:429`（配置） |
| `arrow-right` | `components/base/Tab/index.jsx:153`（配置）、`components/base/Tab/index.jsx:153`（配置）、`components/base/Tab/index.jsx:153`（配置）、`business/library/components/PathBar/index.jsx:10` |
| `ban` | `business/chat/ChatComposer/index.jsx:930` |
| `book-open` | `business/library/SidebarLayout.jsx:24`（配置）、`business/library/components/Sources/index.jsx:12`（配置）、`business/library/index.jsx:522`、`business/preview/data/Library/data.js:4`（配置） |
| `book-plus` | `business/library/components/FileMore/index.jsx:24` |
| `bot` | `business/chat/ChatSession/index.jsx:624`、`business/shared/constants/chatComposer.js:8`（配置） |
| `braces` | `components/preview/views/DropdownButton/index.jsx:491`、`business/shared/constants/chatComposer.js:72`（配置）、`business/shared/constants/chatComposer.js:123`（配置） |
| `brain` | `business/shared/constants/chatComposer.js:59`（配置） |
| `briefcase-business` | `business/extensions/index.jsx:63`（配置） |
| `bug` | `business/shared/constants/chatWorkspace.js:16`（配置） |
| `building-2` | `business/extensions/index.jsx:50`（配置） |
| `chart-column` | `business/extensions/index.jsx:64`（配置）、`business/shared/constants/chatComposer.js:99`（配置）、`business/shared/constants/chatComposer.js:144`（配置） |
| `check` | `components/base/Checkbox/index.jsx:69`、`components/base/Checkbox/index.jsx:75`、`business/chat/ChatComposer/index.jsx:68`、`business/chat/ChatComposer/index.jsx:338`、`business/chat/ChatComposer/index.jsx:836`、`business/chat/ChatComposer/index.jsx:897`、`business/chat/ChatSession/index.jsx:1215`、`business/chat/ChatSession/index.jsx:1439`、`business/chat/ChatSession/index.jsx:1517`、`business/extensions/DropdownMenu.jsx:29`、`business/extensions/index.jsx:233`、`business/library/index.jsx:522`、`business/shared/constants/chatWorkspace.js:17`（配置） |
| `chevron-down` | `business/chat/ChatComposer/index.jsx:743`、`business/chat/ChatComposer/index.jsx:770`、`business/chat/ChatComposer/index.jsx:807`、`business/chat/ChatSession/index.jsx:614`、`business/chat/ChatSession/index.jsx:626`、`business/chat/ChatSession/index.jsx:1388`、`business/library/SidebarLayout.jsx:53`、`business/library/components/Upload/Task.jsx:60` |
| `chevron-left` | `business/chat/ChatSession/index.jsx:1235`、`business/extensions/index.jsx:234`、`business/library/index.jsx:442` |
| `chevron-right` | `business/chat/ChatComposer/index.jsx:463`、`business/chat/ChatComposer/index.jsx:497`、`business/chat/ChatSession/index.jsx:1246`、`business/extensions/index.jsx:236`、`business/library/SidebarLayout.jsx:53`、`business/library/components/CreateMenu/index.jsx:41`、`business/library/index.jsx:412`、`business/library/index.jsx:444`、`business/library/index.jsx:495` |
| `chevron-up` | `business/library/components/Upload/Task.jsx:60` |
| `chevrons-down` | `business/extensions/ResourceDialog.jsx:43`、`business/library/SidebarLayout.jsx:65` |
| `chevrons-up` | `business/extensions/ResourceDialog.jsx:43`、`business/library/SidebarLayout.jsx:65` |
| `circle-alert` | `business/chat/ChatSession/index.jsx:886`、`business/chat/ChatSession/index.jsx:959`、`business/library/components/Upload/Task.jsx:73` |
| `circle-check` | `business/library/components/Upload/Task.jsx:73`、`business/library/components/Upload/Task.jsx:74` |
| `circle-x` | `business/library/components/Upload/Task.jsx:73`、`business/library/components/Upload/Task.jsx:74` |
| `cloud` | `business/library/components/Sources/index.jsx:12`（配置）、`business/preview/data/Library/data.js:3`（配置）、`business/shared/constants/chatComposer.js:49`（配置） |
| `code-xml` | `business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/index.jsx:65`（配置）、`business/shared/constants/chatComposer.js:103`（配置）、`business/shared/constants/chatComposer.js:153`（配置）、`business/shared/constants/chatWorkspace.js:14`（配置） |
| `cpu` | `business/shared/constants/chatComposer.js:58`（配置） |
| `delete` | `business/library/components/Upload/index.jsx:53`（配置）、`business/library/components/Upload/index.jsx:53`（配置）、`business/library/components/Upload/index.jsx:53`（配置）、`business/library/components/Upload/index.jsx:53`（配置）、`business/library/components/Upload/index.jsx:53`（配置） |
| `ellipsis` | `business/library/components/CreateMenu/index.jsx:40` |
| `expand` | `business/chat/SwarmPanel/index.jsx:158` |
| `eye` | `business/chat/ChatSession/index.jsx:1370`、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/ResourceDialog.jsx:94`（配置）、`business/extensions/index.jsx:22`、`business/extensions/index.jsx:224` |
| `file-output` | `business/shared/constants/chatComposer.js:96`（配置）、`business/shared/constants/chatComposer.js:138`（配置） |
| `file-pen-line` | `business/extensions/index.jsx:64`（配置） |
| `file-search` | `business/chat/ChatSession/index.jsx:74`（配置）、`business/shared/constants/chatWorkspace.js:9`（配置） |
| `file-spreadsheet` | `business/shared/constants/chatComposer.js:166`（配置） |
| `file-text` | `business/chat/ChatSession/index.jsx:918`、`business/chat/ChatSession/index.jsx:1326`、`business/library/components/Sources/index.jsx:12`（配置）、`business/library/components/Sources/index.jsx:57`、`business/library/index.jsx:249`（配置）、`business/library/index.jsx:267`（配置）、`business/preview/data/Library/data.js:9`（配置）、`business/preview/data/Library/data.js:13`（配置）、`business/preview/data/Library/data.js:17`（配置）、`business/preview/data/Library/data.js:20`（配置）、`business/preview/data/Library/data.js:24`（配置）、`business/preview/data/Library/data.js:25`（配置）、`business/preview/data/Library/data.js:27`（配置）、`business/preview/data/Library/data.js:46`（配置）、`business/preview/data/Library/data.js:50`（配置）、`business/preview/data/Library/data.js:53`（配置）、`business/preview/data/Library/data.js:54`（配置）、`business/preview/data/Library/data.js:55`（配置）、`business/preview/data/Library/data.js:56`（配置）、`business/preview/data/Library/data.js:57`（配置）、`business/preview/data/Library/data.js:58`（配置）、`business/preview/data/Library/data.js:70`（配置）、`business/shared/constants/chatComposer.js:92`（配置）、`business/shared/constants/chatComposer.js:132`（配置）、`business/shared/constants/chatWorkspace.js:5`（配置） |
| `folder` | `business/chat/ChatComposer/index.jsx:892`、`business/chat/ChatComposer/index.jsx:1043`、`business/library/SidebarLayout.jsx:23`（配置）、`business/library/components/CreateMenu/index.jsx:49`、`business/library/components/Sources/index.jsx:57`、`business/library/components/Upload/plan.js:23`（配置）、`business/library/index.jsx:249`（配置）、`business/library/index.jsx:306`（配置）、`business/library/index.jsx:522`、`business/preview/data/Library/data.js:7`（配置）、`business/preview/data/Library/data.js:23`（配置）、`business/preview/data/Library/data.js:45`（配置）、`business/preview/data/Library/data.js:48`（配置）、`business/preview/data/Library/data.js:49`（配置）、`business/preview/data/Library/data.js:51`（配置）、`business/preview/data/Library/data.js:52`（配置）、`business/preview/data/Library/data.js:69`（配置） |
| `folder-input` | `business/library/components/FileMore/index.jsx:26` |
| `folder-open` | `business/chat/ChatComposer/index.jsx:1030`、`business/chat/ChatSession/index.jsx:1377`、`business/library/components/Sources/index.jsx:57` |
| `folder-up` | `business/library/components/Upload/index.jsx:51` |
| `git-branch` | `business/shared/constants/chatComposer.js:165`（配置） |
| `globe` | `business/extensions/index.jsx:51`（配置）、`business/extensions/index.jsx:197`、`business/preview/data/Library/data.js:12`（配置）、`business/preview/data/Library/data.js:18`（配置） |
| `hand` | `business/chat/ChatSession/index.jsx:676`、`business/chat/ChatSession/swarm.jsx:147`（配置）、`business/shared/constants/chatComposer.js:25`（配置） |
| `hard-drive` | `business/shared/constants/chatComposer.js:42`（配置） |
| `image` | `business/preview/data/Library/data.js:11`（配置）、`business/preview/data/Library/data.js:15`（配置）、`business/preview/data/Library/data.js:21`（配置）、`business/shared/constants/chatWorkspace.js:10`（配置） |
| `layers` | `business/shared/constants/chatComposer.js:61`（配置） |
| `layout-grid` | `business/extensions/index.jsx:63`（配置） |
| `library-big` | `business/layout/ChatWorkspace/Sidebar.jsx:18`、`business/library/SidebarLayout.jsx:64` |
| `link` | `business/library/components/FileMore/index.jsx:19` |
| `list-filter` | `business/extensions/TableFilter.jsx:25`、`business/library/index.jsx:63` |
| `loader-circle` | `business/extensions/index.jsx:27`、`business/extensions/index.jsx:27` |
| `lock-keyhole` | `business/library/SidebarLayout.jsx:55`、`business/library/index.jsx:426` |
| `mail` | `business/chat/ChatSession/index.jsx:1435`、`business/shared/constants/chatWorkspace.js:8`（配置） |
| `message-circle` | `business/chat/ChatSession/index.jsx:1383`、`business/extensions/CreateMenu.jsx:29`、`business/library/components/CreateMenu/index.jsx:33`、`business/library/index.jsx:495`、`business/library/index.jsx:495` |
| `message-square-more` | `business/library/components/FileMore/index.jsx:17` |
| `minus` | `components/base/Checkbox/index.jsx:69`、`components/base/Checkbox/index.jsx:75` |
| `monitor` | `business/preview/data/Library/data.js:2`（配置） |
| `network` | `business/extensions/index.jsx:56`（配置）、`business/shared/constants/chatComposer.js:15`（配置） |
| `palette` | `business/shared/constants/chatComposer.js:110`（配置）、`business/shared/constants/chatComposer.js:160`（配置） |
| `panel-right` | `business/chat/ChatSession/index.jsx:1155` |
| `paperclip` | `business/shared/constants/chatComposer.js:71`（配置）、`business/shared/constants/chatComposer.js:89`（配置）、`business/shared/constants/chatComposer.js:115`（配置）、`business/shared/constants/chatComposer.js:122`（配置） |
| `pencil` | `business/library/components/FileMore/index.jsx:25`、`business/library/components/Sources/index.jsx:68`、`business/library/index.jsx:402` |
| `plug` | `business/extensions/index.jsx:60`（配置）、`business/shared/constants/chatComposer.js:118`（配置） |
| `plus` | `business/chat/ChatComposer/index.jsx:389`、`business/chat/ChatComposer/index.jsx:437`、`business/chat/ChatComposer/index.jsx:916`、`business/chat/ChatSession/index.jsx:1523`、`business/chat/SwarmPanel/index.jsx:152`、`business/extensions/index.jsx:27`、`business/library/components/Sources/index.jsx:66` |
| `presentation` | `business/preview/data/Library/data.js:8`（配置）、`business/preview/data/Library/data.js:16`（配置）、`business/shared/constants/chatWorkspace.js:6`（配置） |
| `puzzle` | `business/extensions/index.jsx:52`（配置）、`business/extensions/index.jsx:59`（配置） |
| `refresh-cw` | `business/library/components/Sources/index.jsx:68` |
| `scan-search` | `business/shared/constants/chatComposer.js:107`（配置）、`business/shared/constants/chatComposer.js:157`（配置）、`business/shared/constants/chatWorkspace.js:15`（配置） |
| `search` | `components/preview/views/IconButton/index.jsx:26`（配置）、`components/preview/views/IconButton/index.jsx:26`（配置）、`components/preview/views/IconButton/index.jsx:26`（配置）、`components/preview/views/IconButton/index.jsx:26`（配置）、`components/preview/views/IconButton/index.jsx:26`（配置）、`components/preview/views/IconButton/index.jsx:26`（配置）、`components/preview/views/IconButton/index.jsx:26`（配置）、`components/preview/views/IconButton/index.jsx:26`（配置）、`business/chat/ChatComposer/index.jsx:312`、`business/chat/ChatComposer/index.jsx:363`、`business/chat/ChatComposer/index.jsx:403`、`business/chat/ChatComposer/index.jsx:869`、`business/chat/SwarmPanel/index.jsx:180`、`business/library/index.jsx:452` |
| `settings-2` | `business/chat/ChatComposer/index.jsx:393`、`business/chat/ChatComposer/index.jsx:441`、`business/shared/constants/chatSession.js:47`（配置） |
| `sheet` | `business/preview/data/Library/data.js:10`（配置）、`business/preview/data/Library/data.js:14`（配置）、`business/preview/data/Library/data.js:19`（配置）、`business/preview/data/Library/data.js:22`（配置）、`business/preview/data/Library/data.js:26`（配置） |
| `shield-alert` | `business/chat/ChatComposer/index.jsx:1087`、`business/shared/constants/chatComposer.js:32`（配置） |
| `square-pen` | `business/extensions/CreateMenu.jsx:30`、`business/extensions/index.jsx:225` |
| `table` | `components/preview/views/DropdownButton/index.jsx:423`、`business/shared/constants/chatSession.js:45`（配置）、`business/shared/constants/chatWorkspace.js:7`（配置） |
| `trash-2` | `business/extensions/index.jsx:23`、`business/extensions/index.jsx:226` |
| `triangle` | `business/chat/ChatSession/index.jsx:321`、`business/chat/ChatSession/index.jsx:1279`、`business/chat/ChatSession/index.jsx:1403` |
| `type` | `business/shared/constants/chatComposer.js:73`（配置）、`business/shared/constants/chatComposer.js:124`（配置） |
| `upload` | `business/library/components/CreateMenu/index.jsx:47` |
| `user` | `business/library/SidebarLayout.jsx:24`（配置） |
| `user-round` | `business/chat/ChatSession/index.jsx:1512`、`business/chat/ChatSession/index.jsx:1517`、`business/chat/SwarmPanel/index.jsx:141`、`business/extensions/index.jsx:57`（配置）、`business/shared/constants/chatComposer.js:117`（配置） |
| `users` | `business/chat/ChatSession/index.jsx:690`、`business/extensions/index.jsx:58`（配置）、`business/library/SidebarLayout.jsx:25`（配置）、`business/shared/constants/chatSession.js:46`（配置） |
| `workflow` | `business/extensions/index.jsx:65`（配置） |
| `wrench` | `business/shared/constants/chatComposer.js:116`（配置） |
| `x` | `business/chat/ChatComposer/index.jsx:637`、`business/chat/ChatComposer/index.jsx:663`、`business/chat/ChatComposer/index.jsx:707`、`business/chat/ChatComposer/index.jsx:1004`、`business/chat/ChatComposer/index.jsx:1123`、`business/chat/ChatSession/index.jsx:249`、`business/chat/ChatSession/index.jsx:1199`、`business/chat/ChatSession/index.jsx:1344`、`business/library/index.jsx:474` |
| `zap` | `business/chat/ChatComposer/index.jsx:97`（配置）、`business/extensions/index.jsx:55`（配置）、`business/shared/constants/chatComposer.js:60`（配置）、`business/shared/constants/chatSession.js:44`（配置） |

## 未确认名称

- `../assets/icons/file-type/filled/code.svg`：`business/shared/constants/chatSession.js:240`
- `../assets/icons/file-type/filled/markdown.svg`：`business/shared/constants/chatSession.js:106`、`business/shared/constants/chatSession.js:145`、`business/shared/constants/chatSession.js:177`、`business/shared/constants/chatSession.js:218`
- `../assets/icons/sidebar/new-chat.svg`：`business/extensions/index.jsx:27`、`business/extensions/index.jsx:27`
- `alert`：`business/extensions/ResourceDialog.jsx:72`、`business/extensions/ResourceDialog.jsx:72`、`business/library/components/Sources/index.jsx:92`、`business/library/components/Sources/index.jsx:92`、`business/library/components/Sources/index.jsx:92`
- `close`：`components/composite/PopWindow/index.jsx:21`、`components/composite/PopWindow/index.jsx:21`、`components/composite/PopWindow/index.jsx:21`、`business/extensions/ResourceDialog.jsx:77`、`business/extensions/ResourceDialog.jsx:77`、`business/extensions/ResourceDialog.jsx:77`、`business/extensions/index.jsx:269`、`business/extensions/index.jsx:269`、`business/extensions/index.jsx:269`、`business/extensions/index.jsx:269`、`business/library/components/Sources/index.jsx:80`、`business/library/components/Sources/index.jsx:80`、`business/library/components/Sources/index.jsx:80`、`business/library/components/Sources/index.jsx:80`、`business/library/components/Sources/index.jsx:80`、`business/library/components/Upload/Task.jsx:60`、`business/library/components/Upload/Task.jsx:60`、`business/library/components/Upload/Task.jsx:73`、`business/library/components/Upload/Task.jsx:73`、`business/library/components/Upload/Task.jsx:73`、`business/library/components/Upload/Task.jsx:73`、`business/library/components/Upload/Task.jsx:60`、`business/library/components/Upload/Task.jsx:73`、`business/library/components/Upload/index.jsx:48`、`business/library/components/Upload/index.jsx:48`、`business/library/components/Upload/index.jsx:48`、`business/library/index.jsx:486`、`business/library/index.jsx:486`、`business/library/index.jsx:486`、`business/library/index.jsx:486`、`business/library/index.jsx:492`、`business/library/index.jsx:492`、`business/library/index.jsx:492`、`business/library/index.jsx:513`、`business/library/index.jsx:513`、`business/library/index.jsx:513`、`business/library/index.jsx:513`、`business/library/index.jsx:546`、`business/library/index.jsx:546`、`business/library/index.jsx:546`、`business/library/index.jsx:546`、`business/library/index.jsx:550`、`business/library/index.jsx:550`、`business/library/index.jsx:550`、`business/library/index.jsx:550`、`business/library/index.jsx:486`、`business/library/index.jsx:492`、`business/library/index.jsx:513`、`business/library/index.jsx:546`、`business/library/index.jsx:550`
- `connector`：`components/preview/views/ActionChip/index.jsx:5`
- `expert`：`components/preview/views/ActionChip/index.jsx:5`
- `quote-to-chat`：`business/library/index.jsx:404`、`business/library/index.jsx:404`、`business/library/index.jsx:464`、`business/library/index.jsx:464`
- `skill`：`components/preview/views/ActionChip/index.jsx:5`

## 批量替换约定

1. 读取 ICON_SOURCES.json，筛选 icons[].source == "lucide"，按 occurrences 精确定位；行号仅作快照，编辑前校验当前 AST。
2. 用另一 Lucide 名称替换时，修改 name / icon 字段，并确认新名在离线表中。不要替换普通文案、文件路径或无关同名字符串。
3. 替换成本地 SVG 时，将调用改为 mask/src（生产按仓库 SVG 规范用 ?react），或调整上游数据结构及消费组件；仅把 name 改成文件路径无效。
4. 动态 name 表达式需同步修改提供数据的配置；只改 JSX 不能覆盖全部情况。
5. 本地资源按路径映射替换，保留原有主题和多彩图稿用途。修改后重新生成清单、构建预览并验证状态。

机器清单还包含所有扫描到的 Icon mask/src 表达式和动态位置，便于逐项审核。
