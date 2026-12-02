import { providerLogo } from "./components/Sources/index.jsx";
import React, { useState, useEffect, useRef } from "react";
import LibraryCreateMenu from "./components/CreateMenu/index.jsx";
import FileMore from "./components/FileMore/index.jsx";
import { libraryFileIcon } from "./icons.js";
import { Icon } from "../../components/base/Icon/index.jsx";

export default function LibrarySidebarLayout({ sections, active, knowledge, path, files, libraries, selectedFile, onNavigate, onCreate, onUpload, onCreateChat, onFileAction, dragProps, dropProps, header, topbar, children }) {
  const [expanded, setExpanded] = useState(() => new Set(['local', 'knowledge', 'team-libraries', 'kb-personal']));
  const toggledFolder = useRef(null);
  const selected = selectedFile ? 'file-'+selectedFile : path.length ? 'file-'+path[path.length-1].id : knowledge ? 'kb-'+knowledge : active;
  useEffect(() => {
    const preserveFolder = toggledFolder.current;
    toggledFolder.current = null;
    setExpanded(previous => {
      const next = new Set(previous); next.add(active);
      if(knowledge) { next.add('kb-'+knowledge); if(libraries.find(k=>k.id===knowledge)?.scope==='team') next.add('team-libraries'); }
      path.forEach(folder=>{if('file-'+folder.id!==preserveFolder)next.add('file-'+folder.id);});
      return next;
    });
  }, [active, knowledge, path]);
  const toggle = key => setExpanded(previous => {const next=new Set(previous);if(next.has(key))next.delete(key);else next.add(key);return next;});
  const contents = (space, parent='', ancestors=[]) => files.filter(file=>file.space===space && file.parent===parent && (libraries.find(k=>k.id===space)?.scope!=='team' || !file.status || file.status==='已完成')).sort((a,b)=>(a.type==='文件夹'?0:1)-(b.type==='文件夹'?0:1)||a.name.localeCompare(b.name,'zh-CN')).map(file=>({key:'file-'+file.id,label:file.name,icon:file.type==='文件夹'?'folder':file.icon,folder:file.type==='文件夹',space,file,path:ancestors,children:file.type==='文件夹'?contents(space,file.id,[...ancestors,file]):undefined}));
  const libraryNode = library => ({key:'kb-'+library.id,label:library.name,icon:library.scope==='personal'?'user':'book-open',space:library.id,readOnly:library.scope==='team',children:contents(library.id)});
  const nodes = sections.map(section=>({key:section.id,label:section.label,icon:section.icon,space:section.id,children:section.id==='knowledge'?[...libraries.filter(k=>k.scope==='personal').map(libraryNode),{key:'team-libraries',label:'团队知识库',icon:'users',group:true,children:libraries.filter(k=>k.scope==='team').map(libraryNode)}]:contents(section.id)}));
  const hasExpandedRoots = nodes.some(node => expanded.has(node.key));
  const toggleAll = () => {
    if (hasExpandedRoots) { setExpanded(new Set()); return; }
    const keys = [];
    const collect = items => items.forEach(node => {
      if (node.children) { keys.push(node.key); collect(node.children); }
    });
    collect(nodes);
    setExpanded(new Set(keys));
  };
  const select = node => {
    if(node.group){toggle(node.key);return;}
    if(node.folder){
      setExpanded(previous=>new Set([...previous,node.key]));
      onNavigate(node);
      return;
    }
    if(node.children) setExpanded(previous=>new Set([...previous,node.key]));
    onNavigate(node);
  };
  // Each folder level advances by its 16px icon + 8px label gap.
  const branch = (items, depth=0) => <ul className="ab-library-tree-branch">{items.map(node=>{
    const isOpen=expanded.has(node.key), isBranch=!!node.children;
    const isReadOnly = libraries.find(library=>library.id===node.space)?.scope==='team';
    const canCreate = !node.group && isBranch && !isReadOnly;
    const createNode = node.space==='knowledge'?{space:'personal',key:'kb-personal'}:node;
    return <li key={node.key}><div {...(node.file?dragProps(node.file):{})} {...(node.folder?dropProps(node.file):!node.group && ['local','cloud',...libraries.map(library=>library.id)].includes(node.space)?dropProps({id:'',space:node.space,name:node.label}):{})} className={'ab-library-tree-row'+(selected===node.key?' is-active':'')+(sections.some(section=>section.id===node.key)?' ab-library-tree-root':'')+(active===node.key?' is-current-section':'')} style={{marginLeft:depth*24+(node.folder||!isBranch?22:0),paddingLeft:8,'--tree-row-bg-inset':isBranch&&!node.folder&&depth>0?'6px':'0px'}} onClick={node.folder?()=>select(node):undefined}>
      {isBranch&&!node.folder?<button type="button" className="ab-library-tree-toggle" aria-label={(isOpen?'收起':'展开')+node.label} aria-expanded={isOpen} onClick={()=>toggle(node.key)}><Icon name={isOpen?'chevron-down':'chevron-right'} size={12} strokeWidth={2}/></button>:null}
      {node.folder&&<button {...dragProps(node.file)} type="button" className="ab-library-tree-folder-toggle" aria-label={(isOpen?'收起':'展开')+node.label} aria-expanded={isOpen} onClick={event=>{event.stopPropagation();toggle(node.key);}}><Icon mask={isOpen?'../assets/icons/sidebar/folder-open.svg':'../assets/icons/sidebar/folder-close.svg'} size={16}/></button>}
      <button {...(node.file?dragProps(node.file):{})} type="button" className="ab-library-tree-name" title={node.label} aria-current={selected===node.key?'location':undefined} onClick={event=>{event.stopPropagation();select(node);}}>{!node.folder&&<Icon name={node.file?undefined:node.icon} src={node.file?libraryFileIcon(node.file):undefined} size={16} strokeWidth={1.5}/>}<span>{node.label}</span>{node.file?.type==='文件夹'&&node.file.sourceProvider&&<img className="ab-library-tree-provider" src={providerLogo(node.file.sourceProvider)} width={14} height={14} alt="数据源"/>}{node.readOnly&&<Icon name="lock-keyhole" size={12} strokeWidth={2}/>}</button>
      {(canCreate || node.folder) && <span className="ab-library-tree-actions" onClick={event=>event.stopPropagation()}>
        {canCreate && <LibraryCreateMenu iconButton knowledge={!['local','cloud'].includes(node.space)} onOpen={()=>select(createNode)} onCreate={onCreate} onUpload={onUpload} onCreateChat={onCreateChat}/>}
        {node.folder && <FileMore local={node.file?.space==='local'} iconButton folder readOnly={isReadOnly} onAction={action=>onFileAction(node.file,action)}/>}
      </span>}
    </div>{isBranch&&isOpen&&<div className={node.folder||node.group||node.key.startsWith('kb-')?'ab-library-tree-children':''} style={{'--tree-guide-left':((node.folder?38:16)+depth*24)+'px'}}>{node.children.length?branch(node.children,depth+(node.key==='local'||node.key==='cloud'||node.key.startsWith('kb-')?0:1)):<div className="ab-library-tree-empty" style={{paddingLeft:44+depth*24}}>暂无内容</div>}</div>}</li>;
  })}</ul>;
  return <div className="ab-library-layout ab-library-layout--sidebar">
    <aside className="ab-library-nav" aria-label="资料库目录树">
      <div className="ab-library-nav-heading"><Icon name="library-big" size={24} strokeWidth={1}/><h2>资料库</h2></div>
      <div className="ab-library-tree-tools"><span>全部资料</span><button type="button" title={hasExpandedRoots?"收起全部":"展开全部"} aria-label={hasExpandedRoots?"收起全部":"展开全部"} aria-expanded={hasExpandedRoots} onClick={toggleAll}><Icon name={hasExpandedRoots?"chevrons-up":"chevrons-down"} size={16} strokeWidth={1.5}/></button></div>
      <nav className="ab-library-tree" aria-label="资料目录">{branch(nodes)}</nav>
    </aside><div className="ab-library-main-pane">{topbar}<div className="ab-library-content">{header}{children}</div></div>
  </div>;
}
