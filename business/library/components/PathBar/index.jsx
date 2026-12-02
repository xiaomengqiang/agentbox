import React from "react";
import { Icon } from "../../../../components/base/Icon/index.jsx";
import "./index.css";

export default function LibraryPathBar({ items = [], actions, canGoBack = false, canGoForward = false, onBack, onForward, id, className = "", style }) {
  return <header id={id} className={'ab-library-pathbar '+className} style={style}>
    <div className="ab-library-pathbar-location">
    <div className="ab-library-pathbar-history" role="group" aria-label="浏览历史">
      <button type="button" aria-label="后退" title="后退" disabled={!canGoBack} onClick={onBack}><Icon name="arrow-left" size={16} strokeWidth={1.5}/></button>
      <button type="button" aria-label="前进" title="前进" disabled={!canGoForward} onClick={onForward}><Icon name="arrow-right" size={16} strokeWidth={1.5}/></button>
    </div>
    <nav aria-label="资料路径"><ol>{items.map((item,index)=><li key={item.id}>
      {item.icon && <Icon name={item.iconSrc?undefined:item.icon} mask={item.iconSrc} size={16} strokeWidth={1.5}/>}
      {index>0 && <span className="ab-library-pathbar-separator" aria-hidden="true">/</span>}
      {index===items.length-1?<span aria-current="page" title={item.label}>{item.label}</span>:<a href={item.href || '#'} onClick={event=>{if(item.onClick){event.preventDefault();item.onClick();}}} title={item.label}>{item.label}</a>}
    </li>)}</ol></nav>
    </div>
    {actions && <div className="ab-library-pathbar-actions">{actions}</div>}
  </header>;
}
