import React from "react";

export default function EmptyIllustration({ searching = false }) {
  return <svg className="plugins-empty-art" width="224" height="160" viewBox="0 0 224 160" fill="none" aria-hidden="true">
    <ellipse cx="112" cy="78" rx="86" ry="65" className="plugins-empty-art__halo"/>
    <ellipse cx="112" cy="141" rx="68" ry="6" className="plugins-empty-art__shadow"/>
    <g transform="rotate(-12 78 77)">
      <rect x="43" y="32" width="76" height="94" rx="14" className="plugins-empty-art__back"/>
      <path d="M58 51H88M58 61H99" className="plugins-empty-art__line" strokeWidth="4" strokeLinecap="round"/>
    </g>
    <rect x="73" y="40" width="92" height="94" rx="15" className="plugins-empty-art__card" strokeWidth="1.5"/>
    <rect x="87" y="54" width="30" height="30" rx="9" className="plugins-empty-art__accent-soft"/>
    <path d="M99 61V66H94V72H99V77H105V72H110V66H105V61H99Z" className="plugins-empty-art__accent"/>
    <path d="M88 99H137M88 110H121" className="plugins-empty-art__line" strokeWidth="5" strokeLinecap="round"/>
    {searching ? <g>
      <path d="M163 115L184 136" className="plugins-empty-art__handle" strokeWidth="11" strokeLinecap="round"/>
      <circle cx="148" cy="99" r="26" className="plugins-empty-art__lens" strokeWidth="7"/>
      <path d="M135 96C136 90 140 87 146 86" stroke="white" strokeWidth="3" strokeLinecap="round"/>
      <path d="M143 102H153" className="plugins-empty-art__line" strokeWidth="3" strokeLinecap="round"/>
    </g> : <g>
      <rect x="133" y="91" width="49" height="42" rx="13" className="plugins-empty-art__lens" strokeWidth="2"/>
      <path d="M148 112H167M157.5 102.5V121.5" className="plugins-empty-art__handle" strokeWidth="3" strokeLinecap="round"/>
    </g>}
    <path d="M179 33V43M174 38H184M36 102V108M33 105H39" className="plugins-empty-art__line" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="47" cy="26" r="3" className="plugins-empty-art__accent-soft"/>
    <circle cx="193" cy="79" r="3" className="plugins-empty-art__accent-soft"/>
  </svg>;
}
