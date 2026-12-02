import React from "react";
import IconButton from "../../base/IconButton/index.jsx";
import "./index.css";

export const STATUS_ICONS = {
  info: "../assets/icons/alert_state/info.svg",
  alert: "../assets/icons/alert_state/alert.svg",
  error: "../assets/icons/alert_state/error.svg",
  explain: "../assets/icons/alert_state/explain.svg",
  success: "../assets/icons/alert_state/success.svg",
};

/** Presentational window layout; visibility and overlay are owned by the caller. */
export default function PopWindow({ title = "弹窗标题", icon = "info", showIcon = false, description,
  children, footer, onClose, width = 480,
  id, className = "", style }) {
  return <section id={id} className={`pop-window ${className}`} style={{ width, ...style }}>
    <header className="pop-window__header">
      {showIcon && STATUS_ICONS[icon] && <img className="pop-window__icon" src={STATUS_ICONS[icon]} alt="" />}
      <h2 className="pop-window__title" title={typeof title === "string" ? title : undefined}>{title}</h2>
      <IconButton icon="close" variant="unfilled" size="large" shape="square"
        className="pop-window__close" ariaLabel="关闭" onClick={onClose} />
    </header>
    {description != null && description !== "" && <div className="pop-window__description">{description}</div>}
    {children != null && <div className="pop-window__body">{children}</div>}
    {footer != null && <footer className="pop-window__footer">{footer}</footer>}
  </section>;
}
