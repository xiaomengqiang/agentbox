import React, { useEffect, useRef, useState } from 'react';
import IconButton from '../../../../components/base/IconButton/index.jsx';
import '../../../../components/composite/PopWindow/index.css';
import Button from '../../../../components/base/Button/index.jsx';
import { Icon } from '../../../../components/base/Icon/index.jsx';
import { libraryFileIcon } from '../../icons.js';
import './index.css';

const formatSize = bytes => bytes < 1048576 ? Math.max(1,Math.round(bytes/1024))+' KB' : (bytes/1048576).toFixed(1)+' MB';
async function readEntry(entry, prefix='') {
  if(entry.isFile) return new Promise((resolve,reject)=>entry.file(file=>resolve([{file,path:prefix+file.name}]),reject));
  const reader=entry.createReader(); const children=[];
  while(true){const batch=await new Promise((resolve,reject)=>reader.readEntries(resolve,reject));if(!batch.length)break;children.push(...batch);}
  return (await Promise.all(children.map(child=>readEntry(child,prefix+entry.name+'/')))).flat();
}
export default function LibraryUpload({ onClose, onSubmit, demoFiles=[] }) {
  const dialog=useRef(null), running=useRef(false), alive=useRef(true), demoCount=useRef(0);
  const bodyRef=useRef(null);
  const [bodyOverflow,setBodyOverflow]=useState(false);
  useEffect(()=>{
    const body=bodyRef.current;
    const check=()=>setBodyOverflow(body.scrollHeight>body.clientHeight+1);
    const observer=new ResizeObserver(check);
    observer.observe(body);
    const mutations=new MutationObserver(check);
    mutations.observe(body,{childList:true,subtree:true,characterData:true});
    check();
    return()=>{observer.disconnect();mutations.disconnect();};
  },[]);
  const [items,setItems]=useState([]), [drag,setDrag]=useState(false), [error,setError]=useState(''), [reading,setReading]=useState(false);
  useEffect(()=>{alive.current=true;const previous=document.activeElement;dialog.current.showModal();return()=>{alive.current=false;previous?.focus();};},[]);
  const start=async entries=>{
    if(running.current)return;
    if(!entries.length){setError('文件夹为空，请选择包含文件的文件夹。');return;}
    running.current=true;setReading(true);setError('');
    try {const prepared=await Promise.all(entries.map(async item=>({...item,text:/\.(md|txt)$/i.test(item.file.name)?await item.file.text():undefined})));if(!alive.current)return;setItems(current=>[...current,...prepared]);}
    catch {running.current=false;setError('无法读取文件，请重新选择。');}
    finally {running.current=false;if(alive.current)setReading(false);}
  };
  const demo=()=>{const folder=++demoCount.current===1?'项目资料':'项目资料 '+demoCount.current;return start(['项目说明.md','产品需求.pdf','设计规范.pdf','页面截图.png','会议纪要.txt','参考资料/调研报告.pdf'].map((name,index)=>({path:folder+'/'+name,file:new File([index===0?'# 项目资料\n\n批量上传演示文件。':'示例内容'],name.split('/').pop()),failed:[2,4].includes(index),displaySize:[2400,2480000,1650000,3200000,8400,1240000][index]})).concat(demoFiles.map(item=>({path:item.name,file:new File([item.text||'演示文件内容'],item.name),displaySize:2400}))));};
  const drop=async event=>{
    event.preventDefault();setDrag(false);if(running.current||reading)return;
    const entries=Array.from(event.dataTransfer.items||[]).map(item=>item.webkitGetAsEntry?.()).filter(Boolean);
    const fallback=Array.from(event.dataTransfer.files).map(file=>({file,path:file.name}));
    setReading(true);setError('');try {await start(entries.length?(await Promise.all(entries.map(entry=>readEntry(entry)))).flat():fallback);}catch{setError('无法读取拖入的文件夹，请重新拖入。');}finally{if(alive.current)setReading(false);}
  };
  return <dialog ref={dialog} className="ab-upload" aria-labelledby="ab-upload-title" onCancel={event=>{event.preventDefault();onClose();}}>
    <header><div><h2 id="ab-upload-title">上传文件/文件夹</h2><p>批量添加资料，保留文件夹层级</p></div><IconButton icon="close" variant="unfilled" size="large" shape="square" className="pop-window__close" ariaLabel="关闭上传" onClick={onClose}/></header>
    <div ref={bodyRef} className="ab-upload-body">
      <div className={'ab-upload-drop'+(drag?' is-dragging':'')} onDragOver={event=>{event.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={drop}>
        <span className="ab-upload-art"><Icon name="folder-up" size={36} strokeWidth={1.25}/></span><strong>{reading?'正在读取文件夹…':drag?'松开即可添加资料':'将文件或文件夹拖拽到这里'}</strong><span>或<button type="button" className="ab-upload-link" disabled={reading} onClick={demo}>点击此处</button>，体验文件夹批量上传</span>
      </div>
      {[...new Set(items.map(item=>item.path.split('/')[0]))].map(root=>{const group=items.filter(item=>item.path.split('/')[0]===root);return <section className="ab-upload-folder is-settled" key={root}><div className="ab-upload-folder-head"><span className="ab-upload-icon-tile"><img src={group[0].path.includes('/')?'../assets/icons/file-type/filled/folder.svg':libraryFileIcon({name:root,type:'文档'})} width="24" height="24" alt=""/></span><div><strong>{root}</strong><span className="ab-upload-meta">{group.length} 个文件 · {formatSize(group.reduce((sum,item)=>sum+(item.displaySize||item.file.size),0))}</span></div><IconButton icon="delete" variant="unfilled" size="large" shape="square" className="ab-upload-remove" ariaLabel={'移除 '+root} onClick={()=>setItems(current=>current.filter(item=>item.path.split('/')[0]!==root))}/></div></section>;})}
      {error&&<p role="alert" className="ab-upload-error">{error}</p>}
    </div>
    <footer className={'pop-window__footer'+(bodyOverflow?' has-overflow':'')}><Button size="large" variant="secondary" onClick={onClose}>取消</Button><Button size="large" variant="primary" disabled={reading||!items.length} onClick={()=>{onSubmit(items);onClose();}}>上传</Button></footer>
  </dialog>;
}
