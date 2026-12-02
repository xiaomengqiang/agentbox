// Resolve names before starting a batch. Existing folders merge; file replacement
// preserves identity and only takes effect after that file uploads successfully.
export function planUpload(files, entries, {space, parent, id, mode='keep', decisions={}}) {
  const catalog=files.filter(item=>item.space===space).map(item=>({...item}));
  const folders=new Map(), created=[], conflicts=[], planned=[];
  let sequence=0;
  const unique=(name,destination,isFolder)=>{
    const dot=isFolder?-1:name.lastIndexOf('.');
    const stem=dot>0?name.slice(0,dot):name, ext=dot>0?name.slice(dot):'';
    let candidate=name, n=1;
    while(catalog.some(item=>item.parent===destination&&item.name===candidate))candidate=stem+' ('+(n++)+')'+ext;
    return candidate;
  };
  for(const entry of entries){
    const parts=entry.path.split('/');let destination=parent;const display=[];
    parts.slice(0,-1).forEach((name,depth)=>{
      const key=parts.slice(0,depth+1).join('/');
      if(!folders.has(key)){
        const existing=catalog.find(item=>item.parent===destination&&item.name===name);
        let folder=existing?.type==='文件夹'?existing:null;
        if(!folder){
          if(existing)conflicts.push({path:key,type:'folder'});
          folder={id:id+'-folder-'+sequence++,space,parent:destination,name:unique(name,destination,true),type:'文件夹',icon:'folder',tone:'amber',size:''};
          catalog.push(folder);created.push(folder);
        }
        folders.set(key,folder);
      }
      const folder=folders.get(key);destination=folder.id;display.push(folder.name);
    });
    const name=parts.at(-1);
    const existing=catalog.find(item=>item.parent===destination&&item.name===name);
    if(existing)conflicts.push({path:entry.path,type:existing.type==='文件夹'?'folder':'file'});
    const replace=(decisions[entry.path]||mode)==='replace'&&existing&&existing.type!=='文件夹'&&!existing.pendingUpload;
    const targetName=replace?name:unique(name,destination,false);
    const targetId=replace?existing.id:id+'-file-'+sequence++;
    const target={id:targetId,space,parent:destination,name:targetName,type:'文档',pendingUpload:true};
    if(replace)catalog.splice(catalog.indexOf(existing),1,target);else catalog.push(target);
    planned.push({...entry,path:[...display,targetName].join('/'),targetId,targetName,targetParent:destination});
  }
  return {entries:planned,folders:created,conflicts};
}
