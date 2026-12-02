import React, { useState, useRef, useEffect } from "react";
import Radio from "../../components/base/Radio/index.jsx";
import Checkbox from "../../components/base/Checkbox/index.jsx";
import PopWindow from "../../components/composite/PopWindow/index.jsx";
import { planUpload } from "./components/Upload/plan.js";
import LibraryUpload from "./components/Upload/index.jsx";
import FolderArtwork from "./components/FolderArtwork/index.jsx";
import BookArtwork from "./components/BookArtwork/index.jsx";
import DropdownButton from "../../components/base/DropdownButton/index.jsx";
import MenuItem from "../../components/base/MenuItem/index.jsx";
import FileMore from "./components/FileMore/index.jsx";
import { providerLogo } from "./components/Sources/index.jsx";
import LibrarySources from "./components/Sources/index.jsx";
import LibraryMarkdownPreview from "./MarkdownPreview.jsx";
import TextFields from "../../components/base/TextFields/index.jsx";
import SearchBar from "../../components/base/SearchBar/index.jsx";
import { ChipGroup } from "../../components/base/Chip/index.jsx";
import IconButton from "../../components/base/IconButton/index.jsx";
import LibraryCreateMenu from "./components/CreateMenu/index.jsx";
import { libraryFileIcon } from "./icons.js";
import Button from "../../components/base/Button/index.jsx";
import Segmented from "../../components/base/Segmented/index.jsx";
import Tab from "../../components/base/Tab/index.jsx";
import { Icon } from "../../components/base/Icon/index.jsx";
import LibraryPathBar from "./components/PathBar/index.jsx";
import LibrarySidebarLayout from "./SidebarLayout.jsx";
import LibraryTabsLayout from "./TabsLayout.jsx";
import { LIBRARY_SECTIONS, LIBRARY_FILES, LIBRARY_KNOWLEDGE, LIBRARY_KNOWLEDGE_FILES, LIBRARY_SOURCES, LIBRARY_SOURCE_FILES } from "../preview/data/Library/data.js";
import "./index.css";

function LibraryModal({ children, onClose }) {
  const modalRef = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const modal = modalRef.current;
    modal.showModal();
    return () => { modal.close(); previous?.focus(); };
  }, []);
  return <dialog ref={modalRef} className="ab-library-overlay" onCancel={event=>{event.preventDefault();onClose();}}>{children}</dialog>;
}


function LibraryTypeFilter({ types, selected, onChange }) {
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
  if(types.length<2)return <span>文件类型</span>;
  const checked=selected===null?types:selected;
  return <span ref={root} className="ab-library-type-filter" onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}} onKeyDown={event=>{
    if(event.key==='Escape'){event.preventDefault();close();}
    if(open && ['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
      event.preventDefault();const items=Array.from(root.current.querySelectorAll('.mi-main'));const i=items.indexOf(document.activeElement);
      items[event.key==='Home'?0:event.key==='End'?items.length-1:(i+(event.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus();
    }
  }}>
    <DropdownButton bare size="small" variant="text" className={selected===null?'':'is-filtered'} aria-label="筛选文件类型" aria-expanded={open} indicator={<Icon name="list-filter" size={14} strokeWidth={1.5}/>} onClick={()=>setOpen(!open)}>文件类型</DropdownButton>
    {open && <div className="ab-library-type-menu" role="group" aria-label="文件类型筛选"><MenuItem size="medium" leadingIcon={false} dropdownIcon={false} trailingIcon={false} newChatAction={false} items={[{id:'all',label:'全部类型',checked:checked.length===types.length,indeterminate:checked.length>0 && checked.length<types.length,checkboxSize:'small',checkboxTone:'neutral'},...types.map(type=>({id:type,label:type,checked:checked.includes(type),checkboxSize:'small',checkboxTone:'neutral'}))]} onSelect={item=>{
      if(item.id==='all'){onChange(checked.length===types.length?[]:null);return;}
      const next=checked.includes(item.id)?checked.filter(type=>type!==item.id):[...checked,item.id];onChange(next.length===types.length?null:next);
    }}/></div>}
  </span>;
}

function LibraryFilePath({ path, onCopy }) {
  const root = useRef(null);
  const [truncated, setTruncated] = useState(false);
  const split = path.lastIndexOf('/') + 1;
  useEffect(() => {
    const element = root.current;
    const measure = () => setTruncated(Array.from(element.querySelectorAll('.ab-library-path-prefix, .ab-library-path-filename')).some(part => part.scrollWidth > part.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    element.querySelectorAll('.ab-library-path-prefix, .ab-library-path-filename').forEach(part => observer.observe(part));
    document.fonts.ready.then(() => { if (root.current === element) measure(); });
    return () => observer.disconnect();
  }, [path]);
  return <span ref={root} className="ab-library-path-cell">
    <button type="button" className="ab-library-path-copy" aria-label={'复制文件夹路径：'+path} onClick={event=>{event.stopPropagation();onCopy(path);}}>
      <span className="ab-library-path-prefix">{path.slice(0,split)}</span><span className="ab-library-path-filename">{path.slice(split)}</span>
    </button>
    {truncated && <span className="ab-library-path-tooltip" role="tooltip">{path}</span>}
  </span>;
}

export default function Library({ id, className = "", style, initialLayout, onCreateChat, onGetRelated, onRevealInFinder, onUpload }) {
  const [layout, setLayout] = useState(initialLayout || new URLSearchParams(window.location.search).get('libraryLayout') || 'tabs');
  const [section, setSection] = useState('local');
  const [view, setView] = useState(() => layout === 'tabs' ? 'list' : 'cards');
  const [recentIds, setRecentIds] = useState(() => ['l2', 'l3', 'l4', 'l5', 'c2', 'c3', 'k1', 'k3']);
  const [filePage, setFilePage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('全部');
  const [tableTypes, setTableTypes] = useState(null);
  const [scope, setScope] = useState('all');
  const [sort, setSort] = useState({key:'date', direction:'desc'});
  const [knowledge, setKnowledge] = useState(null);
  const [detailTab, setDetailTab] = useState('files');
  const [path, setPath] = useState([]);
  const [files, setFiles] = useState(() => [...LIBRARY_FILES, ...LIBRARY_KNOWLEDGE_FILES, ...LIBRARY_SOURCE_FILES]);
  const [sources,setSources] = useState(() => LIBRARY_SOURCES.map(source=>({...source,paths:[...source.paths],history:[...source.history]})));
  const [preview, setPreview] = useState(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [renamingFile, setRenamingFile] = useState(null);
  const [renameDraft, setRenameDraft] = useState('');
  const renameDialogRef = useRef(null);
  useEffect(() => {
    if (!renamingFile) return;
    const previous = document.activeElement;
    const modal = renameDialogRef.current;
    modal.showModal();
    const input = modal.querySelector('input');
    input?.focus(); input?.select();
    return () => { modal.close(); if(previous?.isConnected) previous.focus(); };
  }, [renamingFile]);
  const [knowledgeFile, setKnowledgeFile] = useState(null);
  const [knowledgeTarget, setKnowledgeTarget] = useState('');
  const knowledgeDialogRef = useRef(null);
  const knowledgeFolders = files.filter(item=>item.space==='personal' && item.type==='文件夹');
  const validKnowledgeTarget = knowledgeTarget==='' || knowledgeFolders.some(item=>item.id===knowledgeTarget);
  const knowledgeFolderOptions = (parent='', depth=1, visited=new Set()) => knowledgeFolders.filter(item=>item.parent===parent && !visited.has(item.id)).flatMap(item=>[{...item,depth},...knowledgeFolderOptions(item.id,depth+1,new Set([...visited,item.id]))]);
  const knowledgeDuplicate = !!knowledgeFile && files.some(item=>item.space==='personal' && item.parent===knowledgeTarget && item.name===knowledgeFile.name);
  useEffect(()=>{
    if(!knowledgeFile)return;
    const previous=document.activeElement;
    const modal=knowledgeDialogRef.current;modal.showModal();modal.querySelector('[role=radio]')?.focus();
    return ()=>{modal.close();if(previous?.isConnected)previous.focus();};
  },[knowledgeFile]);
  const [deletingFolder, setDeletingFolder] = useState(null);
  const [movingFile, setMovingFile] = useState(null);
  const [moveTarget, setMoveTarget] = useState('');
  const [dialog, setDialog] = useState(null);
  const [name, setName] = useState('');
  const [uploadConflict,setUploadConflict]=useState(null);
  const [uploadChoice,setUploadChoice]=useState('keep');
  const [applyUploadToAll,setApplyUploadToAll]=useState(false);
  const [notice, setNotice] = useState('');
  useEffect(()=>{
    if(!notice?.uploadId)return;
    const timer=setTimeout(()=>setNotice(current=>current===notice?'':current),5000);
    return()=>clearTimeout(timer);
  },[notice]);
  const [relatedFile, setRelatedFile] = useState(null);
  const [relatedQuery, setRelatedQuery] = useState('');
  const relatedDialogRef = useRef(null);
  const relatedExamples = {
    l2: ['梳理 AgentBox 产品介绍大纲', '优化产品演示文稿', '准备客户演示讲稿'],
    l3: ['资料库交互方案讨论', '设计文件关联对话入口', '完善资料库空状态'],
    l4: ['汇总用户访谈关键发现', '分析高频需求与优先级'],
    l5: ['探索品牌视觉方向', '整理官网配色与插画参考'],
  };
  const relatedChats = relatedFile ? [
    ...(onGetRelated?.(relatedFile.id) || []),
    ...(relatedExamples[relatedFile.id] || []).map((title,index)=>({id:'example-'+index,title,example:true})),
  ] : [];
  const filteredRelatedChats = relatedChats.filter(chat=>chat.title.toLowerCase().includes(relatedQuery.trim().toLowerCase()));
  useEffect(()=>{
    if(!relatedFile)return;
    const previous=document.activeElement;
    const dialog=relatedDialogRef.current;
    dialog.showModal();
    dialog.querySelector('input')?.focus();
    return ()=>{dialog.close();previous?.focus();};
  },[relatedFile]);
  const [settings, setSettings] = useState({name:'我的知识库', description:'个人工作笔记、项目经验与常用资料'});
  const [settingsDraft,setSettingsDraft] = useState(settings);
  const settingsChanged = settingsDraft.name!==settings.name || settingsDraft.description!==settings.description;
  const [uploadOpen,setUploadOpen] = useState(false);
  const dragItem = useRef(null);
  const [dropTarget,setDropTarget] = useState(null);
  // Store location IDs, so revisiting a document always reads its latest contents.
  const navigationHistory = useRef({ entries: [], index: -1 });
  const [, refreshHistory] = useState(0);
  const location = { section, knowledge, folders: path.map(item => item.id), file: preview?.id || null };
  const locationKey = JSON.stringify(location);
  useEffect(() => {
    const history = navigationHistory.current;
    if (JSON.stringify(history.entries[history.index]) === locationKey) return;
    history.entries = [...history.entries.slice(0, history.index + 1), JSON.parse(locationKey)];
    history.index = history.entries.length - 1;
    refreshHistory(value => value + 1);
  }, [locationKey]);
  const travelHistory = offset => {
    const history = navigationHistory.current;
    const index = history.index + offset;
    if (index < 0 || index >= history.entries.length) return;
    history.index = index;
    const target = history.entries[index];
    const file = files.find(item => item.id === target.file) || null;
    setSection(target.section); setKnowledge(target.knowledge);
    setPath(target.folders.map(id => files.find(item => item.id === id)).filter(Boolean));
    setPreview(file); setDraft(file?.text || ''); setEditing(false);
    setQuery(''); setFilter('全部'); setDetailTab('files'); setNotice(''); setDialog(null);
    refreshHistory(value => value + 1);
  };
  const historyControls = {
    canGoBack: navigationHistory.current.index > 0,
    canGoForward: navigationHistory.current.index < navigationHistory.current.entries.length - 1,
    onBack: () => travelHistory(-1), onForward: () => travelHistory(1),
  };
  const current = LIBRARY_SECTIONS.find(item => item.id === section);
  const kb = LIBRARY_KNOWLEDGE.find(item => item.id === knowledge);
  const readOnly = kb && kb.scope === 'team';
  const isOverview = section === 'knowledge' && !kb;
  const space = kb ? kb.id : section;
  const parent = path.length ? path[path.length - 1].id : '';
  const changeSection = value => { setPreview(null); setSection(value); setKnowledge(null); setPath([]); setQuery(''); setFilter('全部'); setDetailTab('files'); setNotice(''); };
  const changeKnowledge = item => { setPreview(null); setKnowledge(item.id); setPath([]); setQuery(''); setFilter('全部'); setDetailTab('files'); setNotice(''); };
  const sizeInBytes = value => {
    const match = String(value || '').match(/^([\d.]+)\s*(B|KB|MB|GB|TB)$/i);
    return match ? Number(match[1]) * 1024 ** ['B','KB','MB','GB','TB'].indexOf(match[2].toUpperCase()) : 0;
  };
  const compareFiles = (a,b) => {
    const result = sort.key === 'name' ? a.name.localeCompare(b.name,'zh-CN', {numeric:true}) : sort.key === 'size' ? sizeInBytes(a.size)-sizeInBytes(b.size) : a.date.localeCompare(b.date);
    return (sort.direction === 'asc' ? result : -result) || a.name.localeCompare(b.name,'zh-CN');
  };
  const toggleSort = key => setSort(previous => ({key, direction:previous.key===key && previous.direction==='asc'?'desc':'asc'}));
  const sortHeading = (key,label) => <span role="columnheader" aria-sort={sort.key===key?(sort.direction==='asc'?'ascending':'descending'):'none'}><button type="button" className={'ab-library-sort-heading'+(sort.key===key?' is-active':'')} onClick={()=>toggleSort(key)} title={label+'：点击按'+(sort.key===key && sort.direction==='asc'?'倒序':'正序')+'排列'}>{label}<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path opacity={sort.key===key && sort.direction==='desc'?.3:1} d="M5 12V3M2.5 5.5 5 3l2.5 2.5"/><path opacity={sort.key===key && sort.direction==='asc'?.3:1} d="M11 4v9m-2.5-2.5L11 13l2.5-2.5"/></svg></button></span>;
  const visible = files.filter(item => item.space === space && (filter !== '全部' || item.parent === parent) && (!readOnly || !item.status || item.status === '已完成') && item.name.toLowerCase().includes(query.toLowerCase()) && (filter === '全部' || item.type === filter)).sort(compareFiles);
  const libraries = LIBRARY_KNOWLEDGE.map(item => item.id === 'personal' ? {...item,...settings} : item).filter(item => (scope === 'all' || item.scope === scope) && item.name.toLowerCase().includes(query.toLowerCase())).sort(compareFiles);
  const tableCandidates = visible.filter(item=>item.type!=='文件夹');
  const availableTypes = [...new Set(tableCandidates.map(item=>item.type))];
  const tableScope = JSON.stringify([space,parent,query,filter]);
  const selectedTypes = tableTypes?.scope===tableScope ? tableTypes.values : null;
  const allFiles = tableCandidates.filter(item=>selectedTypes===null || selectedTypes.includes(item.type));
  const pageCount = Math.max(1, Math.ceil(allFiles.length / pageSize));
  const currentPage = Math.min(filePage, pageCount);
  const pageFiles = allFiles.slice((currentPage-1)*pageSize, currentPage*pageSize);
  useEffect(()=>setFilePage(1), [space, parent, query, filter, sort, pageSize, tableTypes]);
  useEffect(()=>setFilePage(page=>Math.min(page,pageCount)), [pageCount]);
  const pageNumbers = Array.from(new Set([1, ...Array.from({length:3},(_,i)=>currentPage+i-1).filter(page=>page>1 && page<pageCount), pageCount])).sort((a,b)=>a-b);
  const title = kb ? (kb.id === 'personal' ? settings.name : kb.name) : current.label;
  const startCreate = type => { if(readOnly) return; setDialog(type); setName(''); setDraft(''); };
  const stamp = () => new Date().toLocaleString('sv-SE').slice(0,16);
  const addFile = () => {
    if(readOnly || !name.trim()) return;
    const folder = dialog === 'folder';
    const extension = {document:'md',txt:'txt',csv:'csv',html:'html'}[dialog] || 'md';
    const filename = folder || name.trim().toLowerCase().endsWith('.'+extension) ? name.trim() : name.trim()+'.'+extension;
    setFiles(list => [...list,{id:'new-'+Date.now(),space,parent,name:filename,type:folder?'文件夹':dialog==='csv'?'表格':dialog==='html'?'网页':'文档',icon:folder?'folder':'file-text',tone:folder?'amber':'blue',size:folder?'0 个文件':new Blob([draft]).size+' B',date:stamp(),text:folder?undefined:draft,status:kb?'待索引':undefined}]);
    setDialog(null); setNotice(kb?'已保存到当前演示，等待接入索引服务':'已添加到当前演示');
  };
  const beginUpload = (entries, destination, mode='keep', decisions={}) => {
    const id='upload-'+Date.now()+'-'+Math.random().toString(36).slice(2);
    const plan=planUpload(files,entries,{...destination,id,mode,decisions});
    onUpload(plan.entries,ready=>{
      setFiles(current=>{
        let next=[...current];
        const ensureFolder=folderId=>{
          if(next.some(item=>item.id===folderId))return;
          const folder=plan.folders.find(item=>item.id===folderId);
          if(!folder)return;
          ensureFolder(folder.parent);next.push({...folder,date:stamp()});
        };
        ready.forEach(entry=>{
          ensureFolder(entry.targetParent);
          const previous=next.find(item=>item.id===entry.targetId);
          const item={...previous,id:entry.targetId,space:destination.space,parent:entry.targetParent,name:entry.targetName,type:/\.(png|jpg|jpeg|webp)$/i.test(entry.targetName)?'图片':'文档',icon:'file-text',tone:'blue',size:Math.max(1,Math.round((entry.displaySize||entry.file.size)/1024))+' KB',date:stamp(),text:entry.text,status:destination.kb?'待索引':undefined};
          next=previous?next.map(file=>file.id===item.id?item:file):[...next,item];
        });
        return next.map(item=>item.type==='文件夹'&&item.space===destination.space?{...item,size:next.filter(child=>child.parent===item.id).length+' 个项目'}:item);
      });
    },result=>setNotice(current=>result?{uploadId:id,text:result.successes+' 个文件上传成功，'+result.failures+' 个文件上传失败',retry:result.failures?result.retry:null}:current?.uploadId===id?'':current));
  };
  const requestUpload = entries => {
    if(readOnly)return;
    const destination={space,parent,kb};
    const plan=planUpload(files,entries,{...destination,id:'check'});
    if(plan.conflicts.length){setUploadChoice('keep');setApplyUploadToAll(false);setUploadConflict({entries,destination,conflicts:plan.conflicts,index:0,decisions:{}});}
    else beginUpload(entries,destination);
  };
  const confirmUploadConflict = () => {
    const {entries,destination,conflicts,index,decisions}=uploadConflict;
    const next={...decisions};
    const selected=applyUploadToAll?conflicts.slice(index):[conflicts[index]];
    selected.forEach(conflict=>{next[conflict.path]=uploadChoice;});
    if(!applyUploadToAll&&index+1<conflicts.length){
      setUploadConflict({...uploadConflict,index:index+1,decisions:next});
      setUploadChoice('keep');
    }else{
      beginUpload(entries,destination,'keep',next);
      setUploadConflict(null);
    }
  };
  const openFile = item => { if(item.type === '文件夹'){setPath(list=>[...list,item]);setQuery('');setFilter('全部');}else{setRecentIds(ids=>[item.id,...ids.filter(id=>id!==item.id)].slice(0,8));setPreview(item);setEditing(false);setDraft(item.text || '');} };
  const saveFile = () => { if(readOnly || !preview) return; const next={...preview,text:draft,date:stamp(),size:new Blob([draft]).size+' B'};setFiles(list=>list.map(item=>item.id===next.id?next:item));setPreview(next);setEditing(false); };
  const updateMarkdown = text => {
    if (readOnly || !preview) return;
    const next = {...preview, text, date:stamp(), size:new Blob([text]).size+' B'};
    setFiles(list=>list.map(item=>item.id===next.id?next:item));
    setPreview(current=>current && current.id===next.id ? next : current);
  };
  const saveSource = source => {
    if(readOnly) return;
    const folderId=source.folderId||source.id+'-folder';
    setSources(list=>list.some(item=>item.id===source.id)?list.map(item=>item.id===source.id?{...source,folderId}:item):[...list,{...source,folderId}]);
    setFiles(list=>list.some(item=>item.id===folderId)?list.map(item=>item.id===folderId?{...item,name:source.name,sourceId:source.id,sourceProvider:source.provider}:item):[...list,{id:folderId,sourceId:source.id,sourceProvider:source.provider,space:'personal',parent:'',name:source.name,type:'文件夹',icon:'folder',tone:'blue',size:'0 个文件',date:stamp()}]);
  };
  const symbol = (item, size=48) => <span className={'ab-library-file-icon tone-'+item.tone}>{item.scope?<BookArtwork size={size>=80?130:size}/>:item.type==='文件夹' && (layout==='tabs' || size>=80)?<FolderArtwork size={size>=80?130:size}/>:<img src={item.type==='文件夹' && layout==='sidebar' ? '../assets/icons/file-type/filled/folder-dark.svg' : libraryFileIcon(item)} width={size} height={size} alt=""/>}{item.type==='文件夹'&&item.sourceProvider&&<img className="ab-library-folder-provider" src={providerLogo(item.sourceProvider)} alt="数据源文件夹"/>}</span>;
  const navigateTree = node => {
    setQuery(''); setFilter('全部'); setDetailTab('files'); setNotice(''); setPreview(null);
    if(node.space==='knowledge'){changeSection('knowledge');return;}
    const targetLibrary=LIBRARY_KNOWLEDGE.find(item=>item.id===node.space);
    setSection(targetLibrary?'knowledge':node.space);setKnowledge(targetLibrary?targetLibrary.id:null);
    setPath(node.file?(node.folder?[...node.path,node.file]:node.path):[]);
    if(node.file&&!node.folder){setPreview(node.file);setEditing(false);setDraft(node.file.text||'');}
  };
  const descendantIds = item => {
    const ids = new Set([item.id]);
    let changed = true;
    while(changed){changed=false;files.forEach(file=>{if(file.space===item.space && ids.has(file.parent) && !ids.has(file.id)){ids.add(file.id);changed=true;}});}
    return ids;
  };
  const itemReadOnly = item => LIBRARY_KNOWLEDGE.find(library=>library.id===item.space)?.scope==='team';
  const canMoveTo = (item,target) => !!item && !!target && !itemReadOnly(item) && !itemReadOnly(target) && item.space===target.space && item.parent!==target.id && !descendantIds(item).has(target.id) && (target.id==='' || files.some(folder=>folder.id===target.id && folder.space===target.space && folder.type==='文件夹'));
  const dragProps = item => ({
    draggable: !itemReadOnly(item),
    onDragStart: event => {
      if(itemReadOnly(item) || event.target.closest('button:not(.ab-library-tree-name):not(.ab-library-tree-folder-toggle)')){event.preventDefault();return;}
      event.stopPropagation();dragItem.current=item.id;
      event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('application/x-library-item',item.id);
      // Use a transparent drag image instead of the browser's rectangular DOM snapshot.
      const ghost=document.createElement('canvas');
      ghost.width=320;ghost.height=64;
      const ctx=ghost.getContext('2d');
      if(ctx){
        ctx.beginPath();ctx.roundRect(1,1,318,62,12);ctx.fillStyle='#ffffff';ctx.fill();
        ctx.strokeStyle='#e3e5e8';ctx.lineWidth=1;ctx.stroke();
        const icon=event.currentTarget.querySelector('img');
        if(icon?.complete && icon.naturalWidth)ctx.drawImage(icon,16,20,24,24);
        else {ctx.fillStyle='#8b8f98';ctx.font='20px sans-serif';ctx.fillText(item.type==='文件夹'?'▣':'▤',17,39);}
        ctx.fillStyle='#202124';ctx.font='14px sans-serif';
        let label=item.name;
        while(label.length && ctx.measureText(label).width>246)label=label.slice(0,-1);
        if(label!==item.name)label=label.slice(0,-1)+'…';
        ctx.fillText(label,52,28);
        ctx.fillStyle='#8b8f98';ctx.font='12px sans-serif';ctx.fillText(item.type+' · '+item.size,52,47);
        ghost.style.cssText='position:fixed;left:-1000px;top:0;pointer-events:none;';
        document.body.appendChild(ghost);event.dataTransfer.setDragImage(ghost,24,32);
        setTimeout(()=>ghost.remove(),0);
      }
    },
    onDragEnd: () => {dragItem.current=null;setDropTarget(null);},
  });
  const dropProps = target => ({
    'data-drop-active': dropTarget===target.space+':'+target.id ? 'true' : undefined,
    onDragOver: event => {
      const item=files.find(file=>file.id===dragItem.current);
      event.stopPropagation();
      if(!canMoveTo(item,target)){event.dataTransfer.dropEffect='none';setDropTarget(null);return;}
      event.preventDefault();event.dataTransfer.dropEffect='move';setDropTarget(target.space+':'+target.id);
    },
    onDragLeave: event => {if(!event.currentTarget.contains(event.relatedTarget))setDropTarget(null);},
    onDrop: event => {
      event.preventDefault();event.stopPropagation();setDropTarget(null);
      const item=files.find(file=>file.id===dragItem.current);
      dragItem.current=null;
      if(!canMoveTo(item,target))return;
      setFiles(items=>items.map(file=>file.id===item.id?{...file,parent:target.id,date:stamp()}:file));
      if(path.some(folder=>folder.id===item.id)){setPath([]);setPreview(null);}
      setNotice('已将 '+item.name+' 移动到 '+target.name);
    },
  });
  const fullFilePath = item => {
    const parts=[item.name];
    let folder=files.find(file=>file.id===item.parent && file.space===item.space);
    const seen=new Set([item.id]);
    while(folder && !seen.has(folder.id)){
      seen.add(folder.id);parts.unshift(folder.pathName || folder.name);
      folder=files.find(file=>file.id===folder.parent && file.space===item.space);
    }
    const root={local:'Local',cloud:'Cloud',personal:'Knowledge/Personal',product:'Knowledge/Product',team:'Knowledge/Team'}[item.space] || item.space;
    return '/'+[root,...parts].join('/');
  };
  const filePathCell = item => {
    const folderPath=fullFilePath(item).slice(0,-item.name.length).replace(/\/$/, '');
    return <LibraryFilePath path={folderPath} onCopy={async value=>{try{await navigator.clipboard.writeText(value);setNotice('文件夹路径已复制');}catch{setNotice('复制失败，请检查浏览器剪贴板权限');}}}/>;
  };
  const handleFileAction = async (item,action) => {
        if(action==='reveal'){
          if(item.space!=='local')return;
          if(!onRevealInFinder){setNotice('请在桌面客户端中使用“在 Finder 中显示”');return;}
          try{await onRevealInFinder(item);}catch{setNotice('无法在 Finder 中显示，请确认文件仍在本地');}
          return;
        }
        if(action==='add-to-knowledge'){if(!['local','cloud'].includes(item.space)||item.type==='文件夹')return;setKnowledgeTarget('');setKnowledgeFile(item);}
        if(action==='rename'){if(itemReadOnly(item))return;setNotice('');setRenameDraft(item.name);setRenamingFile(item);}
        if(action==='move'){if(itemReadOnly(item))return;setMovingFile(item);setMoveTarget(item.parent);}
        if(action==='delete'){if(itemReadOnly(item))return;if(item.type==='文件夹'){setDeletingFolder(item);return;}const ids=descendantIds(item);setFiles(items=>items.filter(file=>!ids.has(file.id)));setRecentIds(recent=>recent.filter(id=>!ids.has(id)));if(ids.has(preview?.id)){setPreview(null);setEditing(false);}if(path.some(folder=>ids.has(folder.id)))setPath(path.slice(0,path.findIndex(folder=>ids.has(folder.id))));setNotice('已删除 '+item.name);}
        if(action==='copy'){try{await navigator.clipboard.writeText(fullFilePath(item));setNotice('路径已复制');}catch{setNotice('复制失败，请检查浏览器剪贴板权限');}}
        if(action==='related'){setNotice('');setRelatedQuery('');setRelatedFile(item);}
  };
  const renameAction = (item, compact = false) => !itemReadOnly(item) && <button type="button" className={compact ? undefined : 'icon-button icon-button--unfilled icon-button--small icon-button--square'} data-tooltip="重命名" title={compact ? undefined : '重命名'} aria-label={'重命名 '+item.name} onClick={()=>handleFileAction(item,'rename')}><Icon name="pencil" size={16} strokeWidth={1.5}/></button>;
  const cardActions = item => <span className="ab-library-card-actions" onClick={event=>event.stopPropagation()}>
    <IconButton icon="quote-to-chat" size="small" ariaLabel={'引用 '+item.name+' 到新对话'} title="引用到对话" onClick={()=>onCreateChat?.({...item,src:libraryFileIcon(item)})}/>
    {renameAction(item)}
    <FileMore addToKnowledge={['local','cloud'].includes(item.space)} hideRename local={item.space==='local'} iconButton folder={item.type==='文件夹'} readOnly={!!itemReadOnly(item)} onAction={action=>handleFileAction(item,action)}/>
  </span>;
  const renderItem = (item, displayView=view) => <div {...(!isOverview?dragProps(item):{})} {...(!isOverview && item.type==='文件夹'?dropProps(item):{})} role="button" tabIndex={0} onKeyDown={event=>{if(event.target===event.currentTarget && (event.key==='Enter' || event.key===' ')){event.preventDefault();isOverview?changeKnowledge(item):openFile(item);}}} key={item.id} className={'ab-library-item ab-library-item--'+displayView+(isOverview?' is-overview':'')} onClick={() => isOverview ? changeKnowledge(item) : openFile(item)}>
    <span className="ab-library-art">{symbol(item,displayView === 'cards'?80:24)}</span>
    <span className="ab-library-item-info"><strong title={item.name}>{item.name}</strong>{(displayView==='cards'||isOverview)&&<span>{isOverview?item.description:(item.type==='文件夹'?item.size:item.type+' · '+item.size)}</span>}</span>
    {isOverview ? <span className={'ab-library-badge '+(item.scope==='team'?'':'is-editable')}>{item.scope==='team'?'团队 · 只读':'我的 · 可编辑'}</span> : <span className="ab-library-item-status">{displayView==='list'?item.type:(item.status || (section==='cloud'?'云端文件':'本地文件'))}</span>}
    <span className="ab-library-item-date">{displayView==='list'&&!isOverview?(item.type==='文件夹'?'—':item.size):item.date}</span>{displayView==='list' && !isOverview && filePathCell(item)}{displayView==='list'&&!isOverview&&<span className="ab-library-item-date">{item.date}</span>}{displayView!=='list'&&<Icon name="chevron-right" size={16} strokeWidth={1.5}/>}
    {displayView==='cards' && !isOverview && cardActions(item)}
    {displayView==='list' && !isOverview && <span className="ab-library-row-actions" onClick={event=>event.stopPropagation()}>
      <button type="button" data-tooltip="引用到对话" aria-label={'引用 '+item.name+' 到新对话'} onClick={()=>onCreateChat?.({...item,src:libraryFileIcon(item)})}><Icon mask="../assets/icons/function/quote-to-chat.svg" size={16}/></button>
      {renameAction(item, true)}
      <FileMore addToKnowledge={['local','cloud'].includes(item.space)} hideRename local={item.space==='local'} readOnly={!!readOnly} onAction={action=>handleFileAction(item,action)}/>
    </span>}
  </div>;
  const fileActions = !isOverview && !readOnly && detailTab==='files' && <div className="ab-library-actions"><LibraryCreateMenu key={space+parent} knowledge={!!kb} size="large" onCreate={startCreate} onCreateChat={onCreateChat} onUpload={()=>setUploadOpen(true)}/></div>;
  const viewSwitch = <Segmented className="ab-library-view-switch" variant="icon" value={view} onChange={setView} options={[{value:'cards',label:'卡片视图',icon:<Icon mask="../assets/icons/view/viewmode-card.svg" size={16}/>},{value:'list',label:'列表视图',icon:<Icon mask="../assets/icons/view/viewmode-list.svg" size={16}/>}]} />;
  const fileTools = <div className="ab-library-tools"><SearchBar className="ab-library-search-control" size="medium" variant="filled" value={query} onChange={setQuery} onSearch={setQuery} placeholder={isOverview?'搜索知识库':filter!=='全部'?'搜索全部'+filter:'搜索当前目录'}/>{fileActions}</div>;
  const categoryFilters = <ChipGroup className="ab-library-category-chips" gap={8} items={(isOverview?[['all','全部'],['personal','我的知识库'],['team','团队知识库']]:['全部','文档','幻灯片','表格','图片','网页'].map(value=>[value,value])).map(([id,label])=>({id,label}))} value={isOverview?scope:filter} onChange={value=>isOverview?setScope(value):setFilter(value)}/>;

  const content = <>
    {readOnly && <div className="ab-library-readonly"><Icon name="lock-keyhole" size={16} strokeWidth={1.5}/>团队知识库为只读，内容由管理员维护。</div>}
    {layout==='sidebar' && kb && !readOnly && <div className="ab-library-detail-tabs"><Tab size="medium" activeId={detailTab} onChange={item=>setDetailTab(item.id)} items={[{id:'files',label:'文件'},{id:'sources',label:'数据源'},{id:'settings',label:'设置'}]}/></div>}
    {layout==='sidebar' && (detailTab==='files' || !kb) && <div className="ab-library-primary-toolbar">{categoryFilters}{fileTools}</div>}
    {layout!=='sidebar' && (kb || path.length > 0) && <header className="ab-library-section-head ab-library-path-row">{kb && !readOnly && <Segmented className="ab-library-detail-switch" size="large" value={detailTab} onChange={value=>{setDetailTab(value);setFilter('全部');}} options={[{value:'files',label:'文件'},{value:'sources',label:'数据源'},{value:'settings',label:'设置'}]}/>}{layout!=='sidebar' && <div className="ab-library-breadcrumb"><IconButton icon="arrow-left" size="small" variant="unfilled" ariaLabel="返回上一级" onClick={()=>{if(path.length){setPath(items=>items.slice(0,-1));}else{setKnowledge(null);}setQuery('');setFilter('全部');setDetailTab('files');}}/>{kb ? <button aria-current={path.length===0?"page":undefined} onClick={()=>setPath([])}>{title}</button> : <button onClick={() => {setKnowledge(null);setPath([]);setQuery('');}}>{path.length ? current.label : '全部'+(isOverview?'知识库':'资料')}</button>}{path.map((folder,i)=><React.Fragment key={folder.id}><span>/</span><button aria-current={i===path.length-1?"page":undefined} onClick={()=>setPath(path.slice(0,i+1))}>{folder.name}</button></React.Fragment>)}</div>}
    </header>}
    {detailTab==='files' || !kb ? <>
      {layout==='tabs' && !kb && path.length===0 && <div className="ab-library-toolbar">{categoryFilters}</div>}

      {!isOverview ? <div className="ab-library-sections">
        {(filter==='全部' || filter==='文件夹') && <section className="ab-library-folder-section"><h2>文件夹 <span>{visible.filter(item=>item.type==='文件夹').length}</span></h2><div className="ab-library-results ab-library-results--cards">{visible.filter(item=>item.type==='文件夹').map(item=>renderItem(item,'cards'))}</div>{!visible.some(item=>item.type==='文件夹') && <p className="ab-library-section-empty">暂无文件夹</p>}</section>}
        {filter!=='文件夹' && <>{!kb && <section><h2>最近打开</h2><div className="ab-library-recent-grid">{recentIds.map(id=>visible.find(item=>item.id===id && item.type!=='文件夹')).filter(Boolean).slice(0,8).map(item=><div {...dragProps(item)} key={item.id} className="ab-library-recent-item" role="button" tabIndex={0} onClick={()=>openFile(item)} onKeyDown={event=>{if(event.target===event.currentTarget && (event.key==='Enter'||event.key===' ')){event.preventDefault();openFile(item);}}}>{symbol(item,24)}<span className="ab-library-recent-info"><strong>{item.name}</strong><small>{item.type} · {item.size}</small></span>{cardActions(item)}</div>)}</div>{!recentIds.some(id=>visible.some(item=>item.id===id)) && <p className="ab-library-section-empty">打开文件后，会显示在这里</p>}</section>}
        <section><h2>全部文件 <span>{allFiles.length}</span></h2><div className="ab-library-list-head">{sortHeading('name','名称')}<LibraryTypeFilter key={tableScope} types={availableTypes} selected={selectedTypes} onChange={values=>setTableTypes({scope:tableScope,values})}/>{sortHeading('size','文件大小')}<span>文件路径</span>{sortHeading('date','更新时间')}<span className="ab-library-actions-heading">操作</span></div><div className="ab-library-results ab-library-results--list">{pageFiles.map(item=>renderItem(item,'list'))}{!allFiles.length && tableCandidates.length>0 && <p className="ab-library-section-empty">没有匹配的文件，请调整文件类型筛选</p>}</div>
          <nav className="ab-library-pagination" aria-label="全部文件分页">
            <span className="ab-library-pagination-total">共 <strong>{allFiles.length}</strong> 条<span className="ab-library-pagination-range">显示 {allFiles.length?(currentPage-1)*pageSize+1:0}–{Math.min(currentPage*pageSize,allFiles.length)} 条</span></span>
            <div className="ab-library-pagination-controls"><label className="ab-library-page-size">每页 <select aria-label="每页条数" value={pageSize} onChange={event=>setPageSize(Number(event.target.value))}>{[5,10,20,50].map(size=><option key={size} value={size}>{size} 条</option>)}</select></label>
            <div className="ab-library-page-numbers">
              <button type="button" className="page-arrow" aria-label="上一页" title="上一页" disabled={currentPage===1} onClick={()=>setFilePage(currentPage-1)}><Icon name="chevron-left" size={16} strokeWidth={1.7}/></button>
              {pageNumbers.map((page,index)=><React.Fragment key={page}>{index>0 && page-pageNumbers[index-1]>1 && <span className="pagination-gap" aria-hidden="true">…</span>}<button type="button" aria-label={'第 '+page+' 页'} aria-current={page===currentPage?'page':undefined} onClick={()=>setFilePage(page)}>{page}</button></React.Fragment>)}
              <button type="button" className="page-arrow" aria-label="下一页" title="下一页" disabled={currentPage===pageCount} onClick={()=>setFilePage(currentPage+1)}><Icon name="chevron-right" size={16} strokeWidth={1.7}/></button>
            </div></div>
          </nav></section></>}
      </div> : <>
      <div className="ab-library-result-count">{isOverview?libraries.length:visible.length} 项{isOverview && <span>个人库可维护内容 · 团队库只读</span>}</div>
      {!isOverview && view==='list' && <div className={"ab-library-list-head"+(isOverview?" is-overview":"")}><span>名称</span><span>{isOverview?'权限':'文件类型'}</span><span>{isOverview?'更新时间':'文件大小'}</span>{!isOverview&&<span>更新时间</span>}</div>}
      <div className={'ab-library-results ab-library-results--'+(isOverview?'cards':view)}>{(isOverview?libraries:visible).map(item=>renderItem(item,isOverview?'cards':view))}</div>
      </>}
      {(isOverview?libraries:visible).length===0 && <div className="ab-library-empty"><Icon name="search" size={40} strokeWidth={1.2}/><h3>{query?'没有找到匹配的资料':'这里还没有资料'}</h3><p>{query?'试试其他关键词，或调整筛选条件':'添加资料后，即可在这里查看和管理'}</p></div>}
    </> : detailTab==='sources' ? <LibrarySources sources={sources} onSave={saveSource} onRemove={id=>{if(!readOnly){setSources(list=>list.filter(item=>item.id!==id));setFiles(list=>list.map(item=>item.sourceId===id?{...item,sourceProvider:undefined,sourceId:undefined}:item));}}} folderNames={files.filter(item=>item.space==='personal'&&item.parent==='')}/> : <form className="ab-library-settings" onSubmit={event=>{event.preventDefault();if(!settingsChanged||!settingsDraft.name.trim())return;const next={...settingsDraft,name:settingsDraft.name.trim()};setSettings(next);setSettingsDraft(next);setNotice('设置已保存到当前演示');}}><div className="ab-library-settings-body"><h3>基本信息</h3><TextFields className="ab-library-form-field" width="100%" label="知识库名称" required value={settingsDraft.name} onChange={value=>setSettingsDraft({...settingsDraft,name:value})}/><TextFields className="ab-library-form-field" width="100%" variant="multiline" label="知识库描述" value={settingsDraft.description} onChange={value=>setSettingsDraft({...settingsDraft,description:value})}/></div><footer className="ab-library-settings-dock"><Button size="large" variant="secondary" onClick={()=>setSettingsDraft({...settings})}>取消</Button><Button size="large" type="submit" disabled={!settingsChanged||!settingsDraft.name.trim()}>保存设置</Button></footer></form>}
  </>;
  const layoutSwitch = <div className="ab-library-layout-switch"><span>布局方案</span><Segmented size="medium" value={layout} onChange={value=>{setLayout(value);if(value==='tabs' && filter==='文件夹')setFilter('全部');}} options={[{value:'sidebar',label:'A · 二级侧栏'},{value:'tabs',label:'B · 顶部页签'}]}/></div>;
  const header = <header className="ab-library-header"><div><h1>{layout==='tabs' ? '资料库' : path.length ? path[path.length-1].name : kb ? title : current.label}{kb && <span className={'ab-library-badge '+(readOnly?'':'is-editable')}>{readOnly?'只读':'可编辑'}</span>}</h1><p>{kb ? (readOnly?'由团队统一维护，浏览和读取已共享的知识':settings.description) : layout==='sidebar' ? current.description : '文件、创作与知识，都在这里'}</p></div>{layoutSwitch}</header>;
  const pathItems = [
    {id:section,label:current.label,icon:current.icon,iconSrc:section==='local'?'../assets/icons/prompt-input/local.svg':section==='knowledge'?'../assets/icons/business/book-open.svg':undefined,onClick:()=>{setPreview(null);changeSection(section);}},
    ...(kb?[{id:kb.id,label:title,onClick:()=>{setPreview(null);setPath([]);setQuery('');setDetailTab('files');}}]:[]),
    ...path.map((folder,index)=>({id:folder.id,label:folder.name,onClick:()=>{setPreview(null);setPath(path.slice(0,index+1));setQuery('');setDetailTab('files');}})),
    ...(preview?[{id:preview.id,label:preview.name}]:[]),
  ];
  const isMarkdownPreview = preview && /\.md$/i.test(preview.name);
  const previewActions = preview && <div className="ab-library-preview-actions"><IconButton icon="quote-to-chat" size="small" variant="unfilled" ariaLabel="引用到对话" title="引用到对话" onClick={()=>onCreateChat?.({...preview,src:libraryFileIcon(preview)})}/>{renameAction(preview)}<FileMore addToKnowledge={['local','cloud'].includes(preview.space)} hideRename local={preview.space==='local'} key={preview.id} iconButton readOnly={!!readOnly} onAction={action=>handleFileAction(preview,action)}/></div>;
  const topbar = <LibraryPathBar {...historyControls} items={pathItems} actions={preview ? previewActions : layoutSwitch}/>;
  const fileDetail = preview && <section className="ab-library-file-detail" aria-label={preview.name}>
    {layout==='tabs' && <LibraryPathBar {...historyControls} items={pathItems} actions={previewActions}/>}
    <div className="ab-library-file-detail-body">
      {isMarkdownPreview ? <LibraryMarkdownPreview key={preview.id} text={preview.text || ''} readOnly={!!readOnly} onChange={updateMarkdown}/> : editing ? <TextFields className="ab-library-form-field" width="100%" variant="multiline" label="文档内容" minHeight={420} maxHeight={600} value={draft} onChange={setDraft}/> : preview.text!==undefined ? <pre>{preview.text}</pre> : <div className="ab-library-empty">{symbol(preview,64)}<h3>{preview.name}</h3><p>示例文件仅展示元信息，尚未接入原文件预览</p></div>}
    </div>
  </section>;
  return <section id={id} className={'ab-library '+(preview?'ab-library--detail ':'')+(kb&&!readOnly&&detailTab==='settings'?'ab-library--settings ':'')+className} style={style} aria-label="资料库">
    {layout==='tabs'?(preview?fileDetail:<LibraryTabsLayout sections={LIBRARY_SECTIONS} active={section} onChange={changeSection} header={header} tools={(detailTab==='files' || !kb) ? fileTools : null}>{content}</LibraryTabsLayout>):<LibrarySidebarLayout sections={LIBRARY_SECTIONS} active={section} knowledge={knowledge} path={path} files={files} libraries={LIBRARY_KNOWLEDGE.map(item=>item.id==="personal"?{...item,...settings}:item)} selectedFile={preview?.id} onNavigate={navigateTree} onCreate={startCreate} onUpload={()=>setUploadOpen(true)} onCreateChat={onCreateChat} onFileAction={handleFileAction} dragProps={dragProps} dropProps={dropProps} topbar={topbar}>{preview?fileDetail:content}</LibrarySidebarLayout>}
    {notice && <div className="ab-library-notice" role="status">{typeof notice==='string'?notice:notice.text}{notice.retry&&<button type="button" className="ab-library-notice-retry" onClick={()=>{notice.retry();setNotice('');}}>重试</button>}<button onClick={()=>setNotice('')} aria-label="关闭提示"><Icon name="x" size={16} strokeWidth={1.5}/></button></div>}
    {renamingFile && <dialog ref={renameDialogRef} className="ab-library-rename" aria-labelledby="library-rename-title" onCancel={event=>{event.preventDefault();setRenamingFile(null);}}>
      <form onSubmit={event=>{
        event.preventDefault();
        const nextName=renameDraft.trim();
        if(!nextName || itemReadOnly(renamingFile))return;
        if(files.some(item=>item.id!==renamingFile.id && item.space===renamingFile.space && item.parent===renamingFile.parent && item.name===nextName))return;
        const update=item=>item?.id===renamingFile.id?{...item,name:nextName}:item;
        setFiles(items=>items.map(update));setPreview(update);setPath(items=>items.map(update));
        setSources(items=>items.map(item=>item.folderId===renamingFile.id?{...item,name:nextName}:item));
        setRenamingFile(null);setNotice('已重命名为 '+nextName);
      }}>
        <header><h2 id="library-rename-title">重命名</h2><IconButton icon="close" variant="unfilled" size="large" shape="square" className="pop-window__close" ariaLabel="关闭重命名" onClick={()=>setRenamingFile(null)}/></header>
        <TextFields width="100%" label="名称" required value={renameDraft} onChange={setRenameDraft} placeholder="输入新名称" error={files.some(item=>item.id!==renamingFile.id && item.space===renamingFile.space && item.parent===renamingFile.parent && item.name===renameDraft.trim())} helperText={files.some(item=>item.id!==renamingFile.id && item.space===renamingFile.space && item.parent===renamingFile.parent && item.name===renameDraft.trim())?'当前文件夹中已存在同名项目':''}/>
        <footer><Button size="large" variant="secondary" onClick={()=>setRenamingFile(null)}>取消</Button><Button size="large" type="submit" disabled={!renameDraft.trim() || renameDraft.trim()===renamingFile.name || files.some(item=>item.id!==renamingFile.id && item.space===renamingFile.space && item.parent===renamingFile.parent && item.name===renameDraft.trim())}>保存</Button></footer>
      </form>
    </dialog>}
    {relatedFile && <dialog ref={relatedDialogRef} className="ab-library-related" aria-labelledby="library-related-title" onCancel={event=>{event.preventDefault();setRelatedFile(null);}} onClick={event=>{if(event.target===event.currentTarget){const rect=event.currentTarget.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)setRelatedFile(null);}}}>
      <header><div><h2 id="library-related-title">关联对话</h2><p>{relatedFile.name}</p></div><IconButton icon="close" variant="unfilled" size="large" shape="square" className="pop-window__close" ariaLabel="关闭关联对话" onClick={()=>setRelatedFile(null)}/></header>
      <div className="ab-library-related-search"><SearchBar size="medium" variant="filled" placeholder="搜索对话名称" value={relatedQuery} onChange={setRelatedQuery} onSearch={setRelatedQuery}/></div>
      <div className="ab-library-related-label">对话 <span>{filteredRelatedChats.length}</span></div>
      <ul>{filteredRelatedChats.map(chat=><li key={chat.id}>{chat.open ? <button className="ab-library-related-row" onClick={()=>{setRelatedFile(null);chat.open();}}><Icon name="message-circle" size={16}/><span>{chat.title}</span><Icon name="chevron-right" size={16}/></button> : <div className="ab-library-related-row"><Icon name="message-circle" size={16}/><span>{chat.title}</span><small>示例</small></div>}</li>)}</ul>
      {!filteredRelatedChats.length && <p className="ab-library-related-empty">{relatedChats.length?'没有匹配的对话':'暂无关联对话'}</p>}
      <footer>关联了此文件的对话会显示在这里<span>Esc 关闭</span></footer>
    </dialog>}
    {uploadOpen && <LibraryUpload demoFiles={files.filter(item=>item.space===space&&item.parent===parent&&item.type!=='文件夹').slice(0,2)} onClose={()=>setUploadOpen(false)} onSubmit={requestUpload}/>}
    {uploadConflict&&<LibraryModal onClose={()=>setUploadConflict(null)}><div role="dialog" aria-modal="true" aria-label="发现同名文件"><PopWindow className="ab-upload-conflict" title="发现同名文件" width={600} onClose={()=>setUploadConflict(null)} description={'已存在「'+uploadConflict.conflicts[uploadConflict.index].path+'」，请选择覆盖方式。'} footer={<><div className="ab-upload-apply-all"><Checkbox size="small" checked={applyUploadToAll} onChange={setApplyUploadToAll} label="应用到所有文件"/></div><Button size="large" variant="secondary" onClick={()=>setUploadConflict(null)}>取消</Button><Button size="large" onClick={confirmUploadConflict}>确认</Button></>}>
      <div className="ab-upload-conflict-options" role="radiogroup" aria-label="同名文件处理方式">
        {[{value:'replace',title:'替换已有文件',text:'上传成功后替换内容，保留已有文件。'},{value:'keep',title:'保留两个文件',text:'为新上传的文件自动添加编号，如文件名 (1)。'}].map(option=><Radio key={option.value} name="upload-conflict-choice" value={option.value} checked={uploadChoice===option.value} onChange={setUploadChoice} label={option.title} description={option.text}/>)}
      </div>
    </PopWindow></div></LibraryModal>}

    {knowledgeFile && <dialog ref={knowledgeDialogRef} className="ab-library-rename" aria-labelledby="library-add-knowledge-title" onCancel={event=>{event.preventDefault();setKnowledgeFile(null);}}>
      <form onSubmit={event=>{
        event.preventDefault();
        if(knowledgeDuplicate || !validKnowledgeTarget)return;
        setFiles(items=>[...items,{...knowledgeFile,id:'knowledge-'+Date.now(),space:'personal',parent:knowledgeTarget,date:stamp(),status:'待索引'}]);
        setKnowledgeFile(null);setNotice('已添加到知识库，等待索引');
      }}>
        <header><h2 id="library-add-knowledge-title">添加到知识库</h2><IconButton icon="close" variant="unfilled" size="large" shape="square" className="pop-window__close" ariaLabel="关闭" onClick={()=>setKnowledgeFile(null)}/></header>
        <p className="ab-library-knowledge-description">将「{knowledgeFile.name}」添加到知识库，保留原文件。</p>
        <div className="ab-library-knowledge-destination-label">选择目标文件夹</div>
        <div className="ab-library-knowledge-folders" role="radiogroup" aria-label="我的知识库中的目标文件夹" onKeyDown={event=>{
          if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
          event.preventDefault();const options=Array.from(event.currentTarget.querySelectorAll('[role=radio]'));const index=options.indexOf(document.activeElement);
          const next=event.key==='Home'?0:event.key==='End'?options.length-1:(index+(['ArrowDown','ArrowRight'].includes(event.key)?1:-1)+options.length)%options.length;
          options[next]?.focus();options[next]?.click();
        }}>
          {[{id:'',name:settings.name,depth:0},...knowledgeFolderOptions()].map(folder=><button key={folder.id} type="button" role="radio" aria-checked={knowledgeTarget===folder.id} tabIndex={knowledgeTarget===folder.id?0:-1} className={'ab-library-knowledge-folder'+(knowledgeTarget===folder.id?' is-selected':'')} style={{paddingLeft:12+folder.depth*24}} onClick={()=>setKnowledgeTarget(folder.id)}>{Array.from({length:folder.depth},(_,level)=><i key={level} className="ab-library-knowledge-guide" style={{left:20+level*24}} aria-hidden="true"/>)}<Icon name={folder.id?'folder':'book-open'} size={16} strokeWidth={1.5}/><span>{folder.name}</span>{folder.id===''&&<small>根目录</small>}{knowledgeTarget===folder.id&&<Icon name="check" size={16} strokeWidth={2}/>}</button>)}
        </div>
        {knowledgeFolders.length===0 && <p className="ab-library-knowledge-description">暂无文件夹，可添加到根目录。</p>}
        {knowledgeDuplicate && <p className="ab-library-knowledge-error" role="alert">目标文件夹中已有同名文件，请选择其他文件夹。</p>}

        <footer><Button size="large" variant="secondary" onClick={()=>setKnowledgeFile(null)}>取消</Button><Button size="large" type="submit" disabled={knowledgeDuplicate || !validKnowledgeTarget}>添加</Button></footer>
      </form>
    </dialog>}
    {deletingFolder && <LibraryModal onClose={()=>setDeletingFolder(null)}><form className="ab-library-delete-folder" role="dialog" aria-modal="true" aria-labelledby="library-delete-folder-title" aria-describedby="library-delete-folder-description" onSubmit={event=>{
      event.preventDefault();
      const folder=files.find(item=>item.id===deletingFolder.id);
      if(!folder||itemReadOnly(folder)){setDeletingFolder(null);return;}
      setFiles(items=>items.filter(item=>item.id!==folder.id).map(item=>item.parent===folder.id&&item.space===folder.space?{...item,parent:folder.parent,date:stamp()}:item));
      setRecentIds(ids=>ids.filter(id=>id!==folder.id));
      setPath(current=>current.filter(item=>item.id!==folder.id).map(item=>item.parent===folder.id?{...item,parent:folder.parent}:item));
      setPreview(current=>current?.id===folder.id?null:current?.parent===folder.id?{...current,parent:folder.parent}:current);
      setNotice('已删除文件夹，文件夹内的内容已移动到上层文件夹');
      setDeletingFolder(null);
    }}>
      <PopWindow title={<span id="library-delete-folder-title">删除文件夹？</span>} width={640} onClose={()=>setDeletingFolder(null)}
        description={<span id="library-delete-folder-description">删除「{deletingFolder.name}」后，文件夹内的内容会自动移动到上层文件夹，不会被删除。</span>}
        footer={<><Button size="large" variant="secondary" onClick={()=>setDeletingFolder(null)}>取消</Button><Button size="large" variant="primary" type="submit" style={{"--btn-main-color":"var(--error)","--btn-label":"var(--on-error)"}}>删除文件夹</Button></>}/>
    </form></LibraryModal>}
    {movingFile && <LibraryModal onClose={()=>setMovingFile(null)}><form className="ab-library-dialog" role="dialog" aria-modal="true" aria-label="移动文件" onSubmit={event=>{event.preventDefault();if(itemReadOnly(movingFile)||moveTarget===movingFile.parent||descendantIds(movingFile).has(moveTarget))return;const destination=moveTarget===''||files.some(item=>item.id===moveTarget&&item.type==='文件夹'&&item.space===movingFile.space);if(!destination)return;setFiles(items=>items.map(item=>item.id===movingFile.id?{...item,parent:moveTarget,date:stamp()}:item));if(path.some(folder=>folder.id===movingFile.id)){setPath([]);setPreview(null);}setNotice('已移动 '+movingFile.name);setMovingFile(null);}}>
      <header><h3>移动文件</h3><IconButton icon="close" variant="unfilled" size="large" shape="square" className="pop-window__close" ariaLabel="关闭" onClick={()=>setMovingFile(null)}/></header>
      <p>{movingFile.name}</p><label className="ab-library-move-target">目标文件夹<select autoFocus value={moveTarget} onChange={event=>setMoveTarget(event.target.value)}><option value="">{LIBRARY_KNOWLEDGE.find(library=>library.id===movingFile.space)?.name || LIBRARY_SECTIONS.find(section=>section.id===movingFile.space)?.label}（根目录）</option>{files.filter(item=>item.space===movingFile.space&&item.type==='文件夹'&&!descendantIds(movingFile).has(item.id)).map(folder=>{const labels=[folder.name];let ancestor=files.find(item=>item.id===folder.parent);const seen=new Set([folder.id]);while(ancestor&&!seen.has(ancestor.id)){seen.add(ancestor.id);labels.unshift(ancestor.name);ancestor=files.find(item=>item.id===ancestor.parent);}return <option key={folder.id} value={folder.id}>{labels.join(' / ')}</option>;})}</select></label>
      <footer><Button size="medium" variant="secondary" onClick={()=>setMovingFile(null)}>取消</Button><Button size="medium" type="submit" disabled={moveTarget===movingFile.parent}>移动</Button></footer>
    </form></LibraryModal>}
    {dialog && <LibraryModal onClose={()=>setDialog(null)}><form className="ab-library-dialog" role="dialog" aria-modal="true" aria-label={dialog==='source'?'配置数据源':({folder:'新建文件夹',document:'新建文档',csv:'新建表格',html:'新建网页',txt:'新建文本'}[dialog] || '新建文档')} onSubmit={e=>{e.preventDefault();if(dialog==='source'){setNotice('来源配置尚未接入授权与同步服务，未发起连接');setDialog(null);}else addFile();}}><header><h3>{dialog==='source'?'配置 '+name:({folder:'新建文件夹',document:'新建文档',csv:'新建表格',html:'新建网页',txt:'新建文本'}[dialog] || '新建文档')}</h3><IconButton icon="close" variant="unfilled" size="large" shape="square" className="pop-window__close" ariaLabel="关闭" onClick={()=>setDialog(null)}/></header>{dialog==='source'?<><label>来源链接<input autoFocus required type="url" placeholder="https://"/></label><p className="ab-library-muted">此处用于方案演示，真实授权与同步需接入服务。</p></>:<><TextFields className="ab-library-form-field" width="100%" label="名称" required value={name} onChange={setName} placeholder={dialog==='folder'?'输入文件夹名称':'输入文件名称'}/>{['document','txt','csv','html'].includes(dialog) && <TextFields className="ab-library-form-field" width="100%" variant="multiline" label="内容" minHeight={220} maxHeight={400} value={draft} onChange={setDraft} placeholder="开始记录你的知识…"/>}</>}<footer><Button size="medium" variant="secondary" onClick={()=>setDialog(null)}>取消</Button><Button size="medium" type="submit">{dialog==='source'?'确认配置':'创建'}</Button></footer></form></LibraryModal>}
  </section>;
}
