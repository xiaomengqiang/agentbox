import React, { useState, useRef, useEffect } from "react";
import IconButton from "../../../../components/base/IconButton/index.jsx";
import MenuItem from "../../../../components/base/MenuItem/index.jsx";
import { Icon } from "../../../../components/base/Icon/index.jsx";
export default function FileMore({ readOnly, onAction, iconButton = false, folder = false, local = false, hideRename = false, addToKnowledge = false }) {
  const [open,setOpen]=useState(false);
  const root=useRef(null);
  const close=()=>{setOpen(false);root.current?.querySelector('.ab-library-more-trigger')?.focus();};
  useEffect(()=>{if(!open)return;const dismiss=e=>{if(!root.current?.contains(e.target))setOpen(false);};document.addEventListener('pointerdown',dismiss);root.current?.querySelector('.ab-library-more-menu button')?.focus();return()=>document.removeEventListener('pointerdown',dismiss);},[open]);
  return <span ref={root} className="ab-library-file-more" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}} onKeyDown={e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}
    if(open&&['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const buttons=Array.from(root.current.querySelectorAll('.ab-library-more-menu button'));const i=buttons.indexOf(document.activeElement);buttons[e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus();}
  }}>
    {iconButton ? <IconButton className="ab-library-more-trigger" src="../assets/icons/sidebar/more.svg" size="small" variant="unfilled" ariaLabel="更多操作" data-tooltip="更多" aria-expanded={open} aria-haspopup="menu" onClick={()=>setOpen(!open)}/> : <button className="ab-library-more-trigger" type="button" data-tooltip="更多" aria-label="更多操作" aria-expanded={open} aria-haspopup="menu" onClick={()=>setOpen(!open)}><Icon mask="../assets/icons/sidebar/more.svg" size={16}/></button>}
    {open&&<div className="ab-library-more-menu">
      <MenuItem size="medium" leadingIcon dropdownIcon={false} trailingIcon={false} newChatAction={false} items={[
        ...(!folder?[{id:'related',label:'查看关联对话',icon:<Icon name="message-square-more" size={16} strokeWidth={1}/>}]:[]),
        ...(local?[{id:'reveal',label:'在 Finder 中显示',icon:<Icon mask="../assets/icons/function/ic_public_notebook.svg" size={16}/>}]:[]),
        {id:'copy',label:'复制路径',icon:<Icon name="link" size={16} strokeWidth={1}/>}
      ]} onSelect={item=>{close();onAction(item.id);}}/>
      {!readOnly && <>
        <div className="ab-library-more-separator" role="separator"/>
        <MenuItem size="medium" leadingIcon dropdownIcon={false} trailingIcon={false} newChatAction={false} items={[
          ...(addToKnowledge&&!folder?[{id:'add-to-knowledge',label:'添加到知识库',icon:<Icon name="book-plus" size={16} strokeWidth={1}/>}]:[]),
          ...(!hideRename?[{id:'rename',label:'重命名',icon:<Icon name="pencil" size={16} strokeWidth={1}/>}]:[]),
          {id:'move',label:'移动',icon:<Icon name="folder-input" size={16} strokeWidth={1}/>}
        ]} onSelect={item=>{close();onAction(item.id);}}/>
        <div className="ab-library-more-separator" role="separator"/>
        <MenuItem size="medium" variant="error" leadingIcon dropdownIcon={false} trailingIcon={false} newChatAction={false} items={[{id:'delete',label:'删除',icon:<Icon mask="../assets/icons/function/delete.svg" size={16}/>}]} onSelect={item=>{close();onAction(item.id);}}/>
      </>}
    </div>}

  </span>;
}
