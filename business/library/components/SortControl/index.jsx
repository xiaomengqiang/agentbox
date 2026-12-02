import React, { useState, useRef, useEffect } from "react";
import DropdownButton from "../../../../components/base/DropdownButton/index.jsx";
import { Icon } from "../../../../components/base/Icon/index.jsx";
import MenuItem from "../../../../components/base/MenuItem/index.jsx";
import "./index.css";

export default function LibrarySortControl({ value, onChange, size = "large" }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const options = [{id:'recent',label:'最近更新'},{id:'name',label:'名称排序'}];
  useEffect(()=>{
    if(!open)return;
    const close = event => { if(!root.current?.contains(event.target))setOpen(false); };
    document.addEventListener('pointerdown',close);
    root.current?.querySelector('.ab-library-sort-menu button')?.focus();
    return ()=>document.removeEventListener('pointerdown',close);
  },[open]);
  const dismiss = () => {setOpen(false);root.current?.querySelector('.dropdown-btn')?.focus();};
  return <div className="ab-library-sort" ref={root} onKeyDown={event=>{
    if(event.key==='Escape'){event.preventDefault();dismiss();}
    if(open && ['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
      event.preventDefault();const items=Array.from(root.current.querySelectorAll('.ab-library-sort-menu button'));
      let index=items.indexOf(document.activeElement);index=event.key==='Home'?0:event.key==='End'?items.length-1:(index+(event.key==='ArrowDown'?1:-1)+items.length)%items.length;items[index]?.focus();
    }
  }} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}}>
    <DropdownButton variant="text" size={size} dropdownIcon="chevron-down" aria-label="排序方式" aria-expanded={open} onClick={()=>setOpen(!open)}>{options.find(item=>item.id===value)?.label}</DropdownButton>
    {open && <div className="ab-library-sort-menu"><MenuItem size="medium" items={options.map(item=>({...item,suffix:item.id===value?<Icon mask="../assets/icons/function/check.svg" size={14}/>:null}))} activeId={value} leadingIcon={false} dropdownIcon={false} trailingIcon={false} newChatAction={false} onSelect={item=>{onChange(item.id);dismiss();}}/></div>}
  </div>;
}
