import React from "react";
import "./index.css";

export const actionChipIcons = {
  skill: "../assets/icons/prompt-input/skill.svg",
  connector: "../assets/icons/prompt-input/connector.svg",
  expert: "../assets/icons/prompt-input/expert.svg",
};

export default function ActionChip({ label, icon = "skill", src, onClick, id, style, className = "" }) {
  const source = src || actionChipIcons[icon] || actionChipIcons.skill;
  return (
    <button type="button" id={id} style={style} className={`ac-chip ${className}`} onClick={onClick}>
      <span className="ac-chip-icon" aria-hidden="true">
        <span className="ac-chip-glyph ac-chip-glyph-default" style={{ maskImage: `url("${source}")`, WebkitMaskImage: `url("${source}")` }} />
        <span className="ac-chip-glyph ac-chip-glyph-close" />
      </span>
      <span className="ac-chip-label">{label}</span>
    </button>
  );
}
