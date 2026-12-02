import React from "react";
import Tab from "../../components/base/Tab/index.jsx";
import { Icon } from "../../components/base/Icon/index.jsx";
export default function LibraryTabsLayout({ sections, active, onChange, header, tools, children }) {
  return <div className="ab-library-layout ab-library-layout--tabs"><div className="ab-library-content">
    {header}
    <div className="ab-library-tabs-row"><Tab className="ab-library-tabs" size="large" indicator items={sections.map(item => ({id:item.id,label:item.label,icon:<Icon name={item.icon} size={20} strokeWidth={2}/>}))} activeId={active} onChange={item => onChange(item.id)}/>{tools}</div>
    {children}
  </div></div>;
}
