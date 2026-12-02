# LibraryPathBar
资料库 A 版顶部路径导航。设计尺寸：高 60px、左右内边距 16px、文字 14px（font-body-md）。

- `items`: `{id, label, href?, onClick?}[]`，前级为链接，末级为当前位置。
- `actions`: 右侧操作插槽。
- `id / className / style`: 根元素透传。
- 超长路径横向滚动，保持单行和固定高度。
- 依赖项目主题 token，样式限定在 `ab-library-pathbar`。
