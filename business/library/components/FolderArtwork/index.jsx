import React from "react";
import "./index.css";

export default function FolderArtwork({ size = 104 }) {
  return <span className="ab-folder-artwork" style={{width:size,height:size}} aria-hidden="true">
    <span className="ab-folder-shadow"/>
    <span className="ab-folder-back"/>
    <span className="ab-folder-paper ab-folder-paper--back"><i/><i/><i/><i/><i/></span>
    <span className="ab-folder-paper ab-folder-paper--middle"><i/><i/><i/><i/><i/></span>
    <span className="ab-folder-paper ab-folder-paper--front"><i/><i/><i/><i/><i/></span>
    <span className="ab-folder-front"><span className="ab-folder-front-glass"/></span>
  </span>;
}
