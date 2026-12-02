# PopWindow

## Overview

#### 作用

弹窗内容布局，组合标题、可选描述、内容插槽和底部操作。显隐、遮罩与定位由调用方管理。

#### 视觉样式

footer 接受任意 ReactNode，按钮最小宽度统一为 140px；数量、类型、更大的宽度、禁用状态与事件由调用方配置。预览中的两个按钮仅为示例。关闭按钮复用 IconButton 与项目 close 图标。

#### 尺寸与形状

- 最小宽度 480px；padding 上 16px、左右 24px、下 20px；圆角 16px。
- 标题行固定 40px，文字 20px bold，单行超出省略；关闭热区 40 × 40px，默认透明、悬浮时显示灰色背景、8px 圆角，图标 24px。
- 描述 16px regular，24px 行高（--font-body-lg，1.5 倍）、自然换行，标题、描述、操作区之间纵向间距 12px；可选 children 同样使用 12px 间距。
- 不传 footer 时不渲染底部区域；传入后底部区域固定 60px，按钮右对齐、间距 10px，距区域底边 4px（加外层 padding 后距弹窗底边 24px）。使用 Fragment 或数组传入多个元素；内容应适合固定高度，宽度由调用方保证能容纳。

#### 图标

可选 info / alert / error / explain / success，使用 assets/icons/alert_state 原始 SVG，显示 24px，与标题间距 12px。showIcon 控制显示与隐藏，关闭时不占位且保留 icon 选择。

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| title | ReactNode | "弹窗标题" | 标题 |
| showIcon | boolean | false | 标题图标显示开关 |
| icon | "info" / "alert" / "error" / "explain" / "success" | "info" | 标题图标类型 |
| description | ReactNode | undefined | 描述；不传或空字符串时不显示 |
| footer | ReactNode | undefined | 底部内容插槽；未传时不占位 |
| children | ReactNode | undefined | 自定义内容插槽 |
| width | number / string | 480 | 根容器宽度，CSS 最小宽度 480px |
| onClose | function | undefined | 关闭点击回调 |
| id | string | undefined | 根 section 元素标识 |
| className | string | "" | 追加到根 section，保留内部类 |
| style | React.CSSProperties | undefined | 根 section 行内样式，优先于内部 width |

## Usage

```jsx
import React from "react";
import Button from './components/base/Button/index.jsx';
import PopWindow from './components/composite/PopWindow/index.jsx';

export default function Example() {
  const [open, setOpen] = React.useState(true);
  return open ? <PopWindow
    title="确认继续操作？"
    showIcon
    icon="info"
    description="请确认当前配置，确认后将继续。"
    onClose={() => setOpen(false)}
    footer={<>
      <Button variant="secondary" size="large" style={{minWidth: 140}}
        onClick={() => setOpen(false)}>取消</Button>
      <Button variant="primary" size="large" style={{minWidth: 140}}
        onClick={() => { console.log('confirmed'); setOpen(false); }}>确定</Button>
    </>}
  /> : null;
}
```

随组件交付原子 IconButton 依赖，以及调用方在 footer 中使用的 Button 等组件及共享 assets，加载项目主题 token。此副本复用 components/base 中已有的基础组件。
