import React, { useEffect, useRef, useState } from 'react';
import IconButton from '../../../../components/base/IconButton/index.jsx';
import '../../../../components/composite/PopWindow/index.css';
import { Icon } from '../../../../components/base/Icon/index.jsx';
import { libraryFileIcon } from '../../icons.js';
import './index.css';
import UploadFileIcon from './FileIcon.jsx';

const formatSize = bytes => bytes < 1048576 ? Math.max(1,Math.round(bytes/1024))+' KB' : (bytes/1048576).toFixed(1)+' MB';
export default function UploadTask({ entries, onClose, onComplete, onResult }) {
  const [items,setItems]=useState(entries), [progress,setProgress]=useState(0), [expandedGroups,setExpandedGroups]=useState({});
  useEffect(()=>{if(!items.length||progress>=100)return;const timer=setTimeout(()=>setProgress(value=>Math.min(100,value+4)),180);return()=>clearTimeout(timer);},[items,progress]);
  useEffect(()=>{
    if(!items.some(item=>item.retryProgress!==undefined&&item.retryProgress<100))return;
    const timer=setTimeout(()=>setItems(current=>{
      const activeIndex=current.findIndex(item=>item.retryProgress!==undefined&&item.retryProgress<100);
      return current.map((item,index)=>index===activeIndex?{...item,retryProgress:Math.min(100,item.retryProgress+10)}:item);
    }),180);
    return()=>clearTimeout(timer);
  },[items]);
  const fileProgress=(item,index)=>item.cancelled?100:item.retryProgress??Math.max(0,Math.min(100,progress*items.length-index*100));
  const retryFiles=targetIndex=>setItems(current=>{
    return current.map((file,index)=>!file.cancelled&&file.failed&&fileProgress(file,index)===100&&(targetIndex===undefined||index===targetIndex)?{...file,failed:false,retryProgress:0}:file);
  });
  const failures=items.filter((item,index)=>!item.cancelled&&item.failed&&fileProgress(item,index)===100).length;
  const successes=items.filter((item,index)=>!item.cancelled&&!item.failed&&fileProgress(item,index)===100).length;
  const uploading=items.some((item,index)=>fileProgress(item,index)<100);
  const uploadItems=new Map();
  items.forEach((item,index)=>{
    if(item.cancelled)return;
    const key=item.path.split('/')[0];
    const successful=!item.cancelled&&!item.failed&&fileProgress(item,index)===100;
    uploadItems.set(key,(uploadItems.get(key)??true)&&successful);
  });
  const successfulItems=[...uploadItems.values()].filter(Boolean).length;
  const committed=useRef(new Set());
  const [collapsed,setCollapsed]=useState(false);
  const [dismissed,setDismissed]=useState(false);
  const commit=()=>{
    const ready=items.filter((item,index)=>!item.cancelled&&!item.failed&&fileProgress(item,index)===100&&!committed.current.has(index));
    items.forEach((item,index)=>{if(!item.cancelled&&!item.failed&&fileProgress(item,index)===100)committed.current.add(index);});
    if(ready.length)onComplete(ready);
  };
  useEffect(()=>{commit();},[items,progress]);
  useEffect(()=>{
    if(!uploading)onResult?.({successes,failures,retry:()=>retryFiles()});
    else onResult?.(null);
  },[uploading,successes,failures]);
  useEffect(()=>()=>onResult?.(null),[onResult]);
  const closeRef=useRef(onClose);
  closeRef.current=onClose;
  useEffect(()=>{
    if(uploading||failures||!items.some(item=>!item.cancelled))return;
    const timer=setTimeout(()=>closeRef.current(),5000);
    return()=>clearTimeout(timer);
  },[uploading,failures,items]);


  if(dismissed)return null;
  return <section className="ab-upload ab-upload-task" aria-label="后台上传任务">
    <header><div><h2>上传列表{`（${successfulItems}/${uploadItems.size}）`}</h2></div><button type="button" className="ab-upload-collapse" aria-label={collapsed?'展开上传列表':'收起上传列表'} aria-expanded={!collapsed} onClick={()=>setCollapsed(value=>!value)}><Icon name={collapsed?'chevron-up':'chevron-down'} size={20} strokeWidth={1.5}/></button><IconButton icon="close" variant="unfilled" size="large" shape="square" className="ab-upload-list-close" ariaLabel="关闭上传列表" onClick={()=>{commit();if(uploading)setDismissed(true);else onClose();}}/></header>
    <div className="ab-upload-body" hidden={collapsed}>
      {[...uploadItems.keys()].map(root=>{
        const group=items.map((item,index)=>({item,index})).filter(({item})=>!item.cancelled&&item.path.split('/')[0]===root);
        const folder=group[0].item.path.includes('/');
        const expanded=!!expandedGroups[root];
        const successes=group.filter(({item,index})=>!item.failed&&fileProgress(item,index)===100).length;
        const failures=group.filter(({item,index})=>item.failed&&fileProgress(item,index)===100).length;
        const uploading=group.some(({item,index})=>fileProgress(item,index)<100);
        const done=!uploading&&!failures;
        const total=group.reduce((sum,{item})=>sum+(item.displaySize||item.file.size),0);
        const displayProgress=group.reduce((sum,{item,index})=>sum+fileProgress(item,index),0)/group.length;
        return (
        <section key={root} className={'ab-upload-folder'+(!uploading?' is-settled':'')}><div className="ab-upload-folder-head"><span className="ab-upload-icon-tile"><img src={folder?"../assets/icons/file-type/filled/folder.svg":libraryFileIcon({name:group[0].item.file.name,type:"文档"})} width="24" height="24" alt=""/></span><div><strong>{root}</strong><span className="ab-upload-meta"><span>{folder?group.length+' 个文件':group[0].item.file.name.split('.').pop().toUpperCase()}</span><span aria-hidden="true">·</span><span>{formatSize(total)}</span><span aria-hidden="true">·</span><span className={(!uploading&&failures&&!successes)?'ab-upload-status is-error':'ab-upload-status'}>{!uploading&&failures>0&&successes>0?<Icon name="circle-alert" size={14} className="ab-upload-partial-icon"/>:(!uploading&&failures)?<Icon name="circle-x" size={14} className="ab-upload-failed-icon"/>:done?<Icon name="circle-check" size={14} className="ab-upload-complete-icon"/>:<Icon mask="../assets/icons/chat_state/step-loading.svg" size={14} className="ab-upload-spinner"/>}{uploading?'上传中（'+successes+'成功、'+failures+'失败）':failures>0&&successes>0?'部分上传成功':failures?'上传失败':'上传成功'}</span>{!uploading&&progress===100&&failures>0&&<button type="button" className="ab-upload-details-link ab-upload-retry" onClick={()=>group.forEach(({index})=>retryFiles(index))}>{folder?'全部重试':'重试'}</button>}</span></div>{folder&&<button type="button" className="ab-upload-details-link" onClick={()=>setExpandedGroups(current=>({...current,[root]:!expanded}))} aria-expanded={expanded}>{expanded?'收起详情':'展开详情'}</button>}{uploading&&<IconButton icon="close" variant="unfilled" size="large" shape="square" className="ab-upload-task-dismiss" ariaLabel="取消上传任务" onClick={()=>{commit();if(uploadItems.size===1)onClose();else setItems(current=>current.map(item=>item.path.split('/')[0]===root?{...item,cancelled:true,retryProgress:100}:item));}}/>}</div>{uploading&&<div className="ab-upload-progress"><progress value={displayProgress} max="100" aria-label={folder?'文件夹上传进度':'文件上传进度'}/><span>{Math.round(displayProgress)}%</span></div>}
        {folder&&expanded&&<div className="ab-upload-files-viewport"><ul className="ab-upload-files">{group.map(({item,index})=>{const value=fileProgress(item,index);const failed=item.failed&&value===100;return <li key={item.path+index}><span className="ab-upload-icon-tile"><UploadFileIcon item={{name:item.file.name,type:'文档'}}/></span><div><strong title={item.path}>{item.path.split('/').slice(1).join('/')||item.path}</strong><small>{item.file.name.includes('.')?item.file.name.split('.').pop().toUpperCase():'文件'} · {formatSize(item.displaySize||item.file.size)}</small></div><span className={failed?'is-error':value===100?'is-done':value>0?'is-uploading':''}>{failed?<><Icon name="circle-x" size={14} className="ab-upload-failed-icon"/>上传失败<button type="button" className="ab-upload-details-link ab-upload-retry" aria-label={'重试上传 '+item.file.name} onClick={()=>retryFiles(index)}>重试</button></>:value===100?<><Icon name="circle-check" size={14} className="ab-upload-complete-icon"/>上传成功</>:value>0?<><Icon mask="../assets/icons/chat_state/step-loading.svg" size={14} className="ab-upload-spinner"/>已上传 {Math.round(value)}%</>:'等待上传'}</span></li>;})}</ul></div>}
        </section>
        );
      })}
    </div>
  </section>;
}
