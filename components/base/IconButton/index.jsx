import { LOCAL_ICON_ASSETS } from "../Icon/localAssets.js";
import React from "react";
import "./index.css";

export const FUNCTION_ICONS = {
  "add": "../assets/icons/function/add.svg",
  "arrow-down": "../assets/icons/function/arrow-down.svg",
  "arrow-left": "../assets/icons/function/arrow-left.svg",
  "arrow-right": "../assets/icons/function/arrow-right.svg",
  "arrow-up": "../assets/icons/function/arrow-up.svg",
  "check": "../assets/icons/function/check.svg",
  "close": "../assets/icons/function/close.svg",
  "collapse-sidebar": "../assets/icons/function/collapse-sidebar.svg",
  "delete": "../assets/icons/function/delete.svg",
  "download": "../assets/icons/function/download.svg",
  "edit": "../assets/icons/function/edit.svg",
  "open-local": "../assets/icons/function/open-local.svg",
  "pin": "../assets/icons/function/pin.svg",
  "quote-to-chat": "../assets/icons/function/quote-to-chat.svg",
  "refresh": "../assets/icons/function/refresh.svg",
  "search": "../assets/icons/function/search.svg",
  "setting": "../assets/icons/function/setting.svg",
  "unpin": "../assets/icons/function/unpin.svg"
};
export const DIALOG_ICONS = {
  "add": "../assets/icons/function/add.svg",
  "ariplane": "../assets/icons/send-button/ariplane.svg",
  "pause": "../assets/icons/send-button/pause.svg",
  "resume": "../assets/icons/send-button/resume.svg"
};

export const ICONS = { ...DIALOG_ICONS, ...FUNCTION_ICONS };

/** Icon-only action button with independent visual axes. */
export default function IconButton({ variant = "unfilled", size = "large", shape = "square",
  icon = "search", src, disabled = false, ariaLabel = "图标操作", onClick, id, className = "", style, ...rest }) {
  const iconPath = src || ICONS[icon] || ICONS.search;
  const source = LOCAL_ICON_ASSETS[iconPath] || iconPath;
  return <button {...rest} id={id} type="button" className={`icon-button icon-button--${variant} icon-button--${size} icon-button--${shape} ${className}`}
    style={style}
    disabled={disabled} aria-label={ariaLabel} onClick={onClick}>
    <span className="icon-button__glyph" aria-hidden="true" style={{ WebkitMaskImage: `url("${source}")`, maskImage: `url("${source}")` }} />
  </button>;
}
