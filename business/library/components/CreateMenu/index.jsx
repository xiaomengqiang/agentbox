import React, { useState, useRef, useEffect } from "react";
import IconButton from "../../../../components/base/IconButton/index.jsx";
import DropdownButton from "../../../../components/base/DropdownButton/index.jsx";
import { Icon } from "../../../../components/base/Icon/index.jsx";
import MenuItem from "../../../../components/base/MenuItem/index.jsx";
import { libraryFileIcon } from "../../icons.js";
import "./index.css";
export default function LibraryCreateMenu({ onCreate, onUpload, onCreateChat, size='large', knowledge=false, iconButton=false, onOpen }) {
  const [open,setOpen]=useState(false);
  const [more,setMore]=useState(false);
  const root=useRef(null);
  const moreRoot=useRef(null);
  const [moreSide,setMoreSide]=useState('right');
  const openMore=()=>{
    const bounds=moreRoot.current?.getBoundingClientRect();
    if(bounds) setMoreSide(window.innerWidth-bounds.right < bounds.width+12 ? 'left' : 'right');
    setMore(true);
  };
  useEffect(()=>{if(!open)setMore(false);},[open]);
  const close=()=>{setOpen(false);setMore(false);root.current?.querySelector('.dropdown-btn, .icon-button')?.focus();};
  useEffect(()=>{if(!open)return;const outside=e=>{if(!root.current?.contains(e.target))setOpen(false);};document.addEventListener('pointerdown',outside);root.current?.querySelector('.ab-library-create-popup button')?.focus();return()=>document.removeEventListener('pointerdown',outside);},[open]);
  const choose=type=>{close();onCreate(type);};
  const documentItem = (id,label,filename) => ({id,label,icon:<img src={libraryFileIcon({name:filename,type:'文档'})} width={16} height={16} alt=""/>});
  const documents = [documentItem('document','新建文档 (.md)','document.md'),
    ...(!knowledge ? [documentItem('csv','新建表格 (.csv)','sheet.csv'),documentItem('html','新建网页 (.html)','page.html')] : [])];
  const menu = (items, onSelect, leadingIcon=true) => <MenuItem items={items} size="medium" dropdownIcon={false} leadingIcon={leadingIcon} trailingIcon={false} newChatAction={false} onSelect={onSelect}/>;
  return <div className="ab-library-create" ref={root} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}} onKeyDown={e=>{
    if(e.key==='Escape'){e.preventDefault();close();}
    if(open&&['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const buttons=Array.from(root.current.querySelectorAll('.ab-library-create-popup button'));const i=buttons.indexOf(document.activeElement);buttons[e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus();}
  }}>
    {iconButton ? <IconButton className="ab-create-add-icon" src="../assets/icons/function/add.svg" size="small" ariaLabel="创建" data-tooltip="创建" aria-expanded={open} aria-haspopup="menu" onClick={()=>{if(!open)onOpen?.();setOpen(!open);}}/> : <DropdownButton size={size} aria-label="创建" aria-expanded={open} onClick={()=>setOpen(!open)}>创建</DropdownButton>}
    {open&&<div className="ab-library-create-popup">
      {menu([{id:'chat',label:'通过对话创建',icon:<Icon name="message-circle" size={16} strokeWidth={1.5}/>}],()=>{close();onCreateChat();})}
      <div className="ab-library-create-divider"/>
      {menu(documents,item=>choose(item.id))}
      <div ref={moreRoot} className={'ab-library-create-more'+(more?' is-open':'')} onMouseEnter={openMore} onMouseLeave={()=>{if(!moreRoot.current?.contains(document.activeElement))setMore(false);}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setMore(false);}} onKeyDown={e=>{
        if(e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();openMore();}
        if(e.key==='ArrowLeft'||(e.key==='Escape'&&more)){e.preventDefault();e.stopPropagation();setMore(false);moreRoot.current?.querySelector('.mi-main')?.focus();}
      }}>
        {menu([{id:'more',label:'更多',icon:<Icon name="ellipsis" size={16} strokeWidth={1.5}/>}],openMore)}
        <span className="ab-library-create-caret" aria-hidden="true"><Icon name="chevron-right" size={16} strokeWidth={1.5}/></span>
        {more&&<div className={'ab-library-create-submenu is-'+moreSide} aria-label="更多文件类型">
          {menu([documentItem('txt','新建文本 (.txt)','notes.txt')],item=>choose(item.id))}
        </div>}
      </div>
      <div className="ab-library-create-divider"/>
      {menu([{id:'upload',label:'上传文件/文件夹',icon:<Icon name="upload" size={16} strokeWidth={1.5}/>}],()=>{close();onUpload();})}
      <div className="ab-library-create-divider"/>
      {menu([{id:'folder',label:'新建文件夹',icon:<Icon name="folder" size={16} strokeWidth={1.5}/>}],item=>choose(item.id))}
    </div>}
  </div>;
}
