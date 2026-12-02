import { useState, useRef, useEffect } from "react";
import DropdownButton from "../../components/base/DropdownButton/index.jsx";
import MenuItem from "../../components/base/MenuItem/index.jsx";
import { Icon } from "../../components/base/Icon/index.jsx";

export default function PluginTableFilter({ label, types, selected, onChange }) {
  const [open,setOpen]=useState(false);
  const root=useRef(null);
  const close=()=>{setOpen(false);root.current?.querySelector('button')?.focus();};
  useEffect(()=>{
    if(!open)return;
    const dismiss=event=>{if(!root.current?.contains(event.target))setOpen(false);};
    document.addEventListener('pointerdown',dismiss);
    root.current?.querySelector('.mi-main')?.focus();
    return ()=>document.removeEventListener('pointerdown',dismiss);
  },[open]);
  const checked=selected===null?types:selected;
  return <span ref={root} className="plugins-table-filter" onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}} onKeyDown={event=>{
    if(event.key==='Escape'){event.preventDefault();close();}
    if(open && ['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
      event.preventDefault();const items=Array.from(root.current.querySelectorAll('.mi-main'));const i=items.indexOf(document.activeElement);
      items[event.key==='Home'?0:event.key==='End'?items.length-1:(i+(event.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus();
    }
  }}>
    <DropdownButton bare size="small" variant="text" className={selected===null?'':'is-filtered'} aria-label={`筛选${label}`} aria-expanded={open} indicator={<Icon name="list-filter" size={14} strokeWidth={1.5}/>} onClick={()=>setOpen(!open)}>{label}</DropdownButton>
    {open && <div className="plugins-table-menu" role="group" aria-label={`${label}筛选`}><MenuItem size="medium" leadingIcon={false} dropdownIcon={false} trailingIcon={false} newChatAction={false} items={[{id:'all',label:'全部',checked:checked.length===types.length,indeterminate:checked.length>0 && checked.length<types.length,checkboxSize:'small',checkboxTone:'neutral'},...types.map(type=>({id:type,label:type,checked:checked.includes(type),checkboxSize:'small',checkboxTone:'neutral'}))]} onSelect={item=>{
      if(item.id==='all'){onChange(checked.length===types.length?[]:null);return;}
      const next=checked.includes(item.id)?checked.filter(type=>type!==item.id):[...checked,item.id];onChange(next.length===types.length?null:next);
    }}/></div>}
  </span>;
}

