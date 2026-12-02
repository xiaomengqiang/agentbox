import PopWindow from "../../../../components/composite/PopWindow/index.jsx";
import React, { useState, useRef, useEffect } from "react";
import Button from "../../../../components/base/Button/index.jsx";
import TextFields from "../../../../components/base/TextFields/index.jsx";
import Checkbox from "../../../../components/base/Checkbox/index.jsx";
import Switch from "../../../../components/base/Switch/index.jsx";
import IconButton from "../../../../components/base/IconButton/index.jsx";
import MenuItem from "../../../../components/base/MenuItem/index.jsx";
import Tab from "../../../../components/base/Tab/index.jsx";
import { Icon } from "../../../../components/base/Icon/index.jsx";
import "./index.css";
const PROVIDERS=[{id:'tencent',name:'腾讯文档',icon:'file-text',description:'连接个人开发者文档，集中管理工作资料'}, {id:'drive',name:'飞书云盘',icon:'cloud',description:'按文件夹读取团队文档与项目资料'}, {id:'wiki',name:'飞书 Wiki',icon:'book-open',description:'将知识空间内容纳入个人知识库'}];
const CATALOG=['团队文档/产品资料/需求说明.md','团队文档/产品资料/版本计划.md','团队文档/会议记录/项目周会.md','使用指南.md'];
export const providerLogo = provider => provider==='tencent'?'../assets/icons/business/providers/tencent-docs.ico':'../assets/icons/business/providers/feishu.png';
const sourceResult = record => {
 if(!record)return '尚未同步';
 if(record.status==='失败')return '错误原因：'+(record.error||record.result||'同步失败');
 if(record.counts)return ['added','updated','deleted','skipped','failed'].map((key,index)=>['新增','更新','删除','跳过','失败'][index]+' '+(record.counts[key]||0)).join('、');
 return record.result?.replace(/ · /g,'、') || '暂无详情';
};
const PERIODS={daily:'每天',weekly:'每周',monthly:'每月',yearly:'每年'};
const fresh=provider=>({provider,name:'',client:'',secret:'',openId:'',url:'',deleteLinked:true,paths:[],auto:false,frequency:'daily',weekday:1,month:1,day:1,time:'09:00',history:[]});
export function sourceScheduleLabel(source){return PERIODS[source.frequency]+(source.frequency==='weekly'?' '+['','周一','周二','周三','周四','周五','周六','周日'][source.weekday]:source.frequency==='monthly'?' '+source.day+'日':source.frequency==='yearly'?' '+source.month+'月'+source.day+'日':'')+' '+source.time;}
export default function LibrarySources({ sources, onSave, onRemove, folderNames=[] }) {
 const [draft,setDraft]=useState(null),[step,setStep]=useState(0),[panel,setPanel]=useState('connection'),[error,setError]=useState(''),[confirm,setConfirm]=useState(false);
 const update=(key,value)=>setDraft(current=>({...current,[key]:value}));
 const dialogRef=useRef(null);
 const [menu,setMenu]=useState(null),[removing,setRemoving]=useState(null),[collapsed,setCollapsed]=useState([]);
 useEffect(()=>{const modal=dialogRef.current;if(!modal)return;const previous=document.activeElement;modal.showModal();return ()=>{modal.close();previous?.isConnected&&previous.focus();};},[!!draft,!!removing]);
 useEffect(()=>{if(!menu)return;const dismiss=()=>setMenu(null);document.addEventListener('click',dismiss);return ()=>document.removeEventListener('click',dismiss);},[menu]);
 const begin=provider=>{setCollapsed([]);setDraft(fresh(provider));setStep(0);setPanel('connection');setError('');setConfirm(false);};
 const manage=source=>{setCollapsed([]);setDraft({...source,paths:[...source.paths]});setPanel('connection');setError('');setConfirm(false);};
 const close=()=>{setDraft(null);setError('');setConfirm(false);};
 const normalize=value=>value.trim().normalize('NFKC').toLocaleLowerCase();
 const validate=()=>{
   if(!draft.provider)return '请选择数据源类型';
   if(draft.id)return '';
   if(draft.name.trim().length>80)return '名称不能超过 80 个字符';
   if(!draft.name.trim()||/[\\/]/.test(draft.name))return '请输入有效名称，不能包含斜杠';
   if(sources.some(item=>item.id!==draft.id&&normalize(item.name)===normalize(draft.name))||folderNames.some(item=>item.id!==draft.folderId&&normalize(item.name)===normalize(draft.name)))return '名称已存在，请更换数据源名称';
   if(!draft.client.trim()||!draft.secret.trim()||(draft.provider==='tencent'&&!draft.openId.trim()))return '请填写完整的连接信息';
   if(draft.provider==='drive'){
     let valid=/^[A-Za-z0-9_-]+$/.test(draft.url);
     try{const url=new URL(draft.url);valid=url.protocol==='https:'&&/(^|\.)(feishu\.cn|larksuite\.com)$/.test(url.hostname)&&/\/folder\/[^/]+/.test(url.pathname);}catch{}
     if(!valid)return '请输入有效的飞书文件夹链接或 folder_token';
     if(sources.some(item=>item.id!==draft.id&&item.provider==='drive'&&item.url===draft.url))return '该文件夹已接入';
   }
   return '';
 };
 const submit=e=>{e.preventDefault();let message=validate();if(!message&&(!draft.id&&step>0||draft.id&&panel==='scope')&&!draft.paths.length)message='请至少选择一个文件或文件夹';if(message){setError(message);return;}setError('');if(!draft.id&&step<2){setStep(step+1);return;}const next={...draft,id:draft.id||'source-'+Date.now(),name:draft.name.trim(),credentialConfigured:draft.credentialConfigured||!!draft.secret,secret:''};onSave(next);if(draft.id){setDraft(next);setError(panel==='scope'?'读取范围已保存':'同步计划已保存');}else close();};
 const field=(key,label,type='text',placeholder='')=><TextFields className="ab-source-text-field" width="100%" label={label} required maxLength={key==='name'?80:undefined} variant={type==='password'?'password':'single'} value={draft[key]} onChange={value=>update(key,value)} placeholder={placeholder||'请输入'+label}/>;
 const schedule=()=> <div className="ab-source-schedule"><label className="ab-source-field">重复周期<select value={draft.frequency} onChange={e=>{update('frequency',e.target.value);update('day',1);}}>{Object.entries(PERIODS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>{draft.frequency==='weekly'&&<label className="ab-source-field">星期<select value={draft.weekday} onChange={e=>update('weekday',Number(e.target.value))}>{['一','二','三','四','五','六','日'].map((label,i)=><option value={i+1} key={label}>周{label}</option>)}</select></label>}{draft.frequency==='yearly'&&<label className="ab-source-field">月份<select value={draft.month} onChange={e=>{update('month',Number(e.target.value));update('day',1);}}>{Array.from({length:12},(_,i)=><option key={i} value={i+1}>{i+1}月</option>)}</select></label>}{['monthly','yearly'].includes(draft.frequency)&&<label className="ab-source-field">日期<select value={draft.day} onChange={e=>update('day',Number(e.target.value))}>{Array.from({length:draft.frequency==='yearly'?new Date(2024,draft.month,0).getDate():31},(_,i)=><option key={i} value={i+1}>{i+1}日</option>)}</select></label>}<label className="ab-source-field">时间（Asia/Shanghai）<input required type="time" value={draft.time} onChange={e=>update('time',e.target.value)}/></label></div>;
 const scope=()=>{
   const row=(path,label,paths,depth,folder=false)=>{
     const selected=paths.filter(path=>draft.paths.includes(path)).length;
     if(collapsed.some(parent=>path.startsWith(parent+'/')))return null;
     return <div key={path} className="ab-source-scope-row" style={{paddingLeft:12+depth*20}}><Checkbox checked={selected===paths.length} indeterminate={selected>0&&selected<paths.length} onChange={checked=>update('paths',checked?[...new Set([...draft.paths,...paths])]:draft.paths.filter(path=>!paths.includes(path)))}/>{folder?<button type="button" className="ab-source-scope-toggle" aria-expanded={!collapsed.includes(path)} onClick={()=>setCollapsed(items=>items.includes(path)?items.filter(item=>item!==path):[...items,path])}><Icon name={collapsed.includes(path)?'folder':'folder-open'} size={16}/>{label}</button>:<span><Icon name="file-text" size={16}/>{label}</span>}</div>;
   };
   return <><div className="ab-source-scope-heading"><h4>读取范围</h4><span>已选择 {draft.paths.length} 个文件</span></div><p className="ab-source-help">勾选文件或文件夹，选择文件夹会包含其全部内容</p><div className="ab-source-scope">{row('root','全部内容',CATALOG,0,true)}{row('root/team','团队文档',CATALOG.slice(0,3),1,true)}{row('root/team/product','产品资料',CATALOG.slice(0,2),2,true)}{CATALOG.slice(0,2).map(path=>row('root/team/product/'+path,path.split('/').pop(),[path],3))}{row('root/team/meeting','会议记录',[CATALOG[2]],2,true)}{row('root/team/meeting/weekly','项目周会.md',[CATALOG[2]],3)}{row('root/guide','使用指南.md',[CATALOG[3]],1)}</div></>;
 };
 const sync=source=>{
   const record={date:new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}),status:source.demo?'成功':'失败',result:source.demo?'新增 0 · 更新 0 · 删除 0 · 跳过 '+source.paths.length+' · 失败 0':'连接不可用，请检查授权是否过期或数据源服务是否已接入'};
   const next={...source,history:[...source.history,record].slice(-30)};onSave(next);if(draft?.id===source.id)setDraft(current=>({...current,history:next.history}));
 };
 return <section className="ab-sources"><header className="ab-sources-heading"><div><h4>推荐知识源</h4></div></header>
 <div className="ab-source-catalog">{PROVIDERS.map(provider=><button className={'ab-source-provider tone-'+provider.id} key={provider.id} onClick={()=>begin(provider.id)}><span className="ab-source-provider-icon"><img src={providerLogo(provider.id)} width={24} height={24} alt=""/></span><span><strong>{provider.name}</strong><small>{provider.description}</small></span><Icon name="plus" size={16}/></button>)}</div>
 <div className="ab-source-list-heading"><h4>已添加的数据源</h4><span>{sources.length} 个</span><Button size="large" onClick={()=>begin('')}>添加数据源</Button></div>
 {sources.length?<div className="ab-source-table-wrap"><table className="ab-source-table"><colgroup><col className="ab-source-col-name"/><col className="ab-source-col-date"/><col className="ab-source-col-status"/><col/><col className="ab-source-col-auto"/><col className="ab-source-col-actions"/></colgroup><thead><tr>{['数据源','最近同步时间','最近同步状态','同步结果','自动同步','操作'].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>{sources.map(source=>{const last=source.history.at(-1);return <tr key={source.id}><td><button type="button" className="ab-source-name" onClick={()=>manage(source)}><img src={providerLogo(source.provider)} width={24} height={24} alt=""/><strong>{source.name}</strong></button></td><td>{last?.date||'暂无记录'}</td><td><span className={'ab-source-status '+(last?.status==='成功'?'is-success':'')}>{last?.status||'尚未同步'}</span></td><td>{sourceResult(last)}</td><td><div className="ab-source-auto"><Switch checked={source.auto} label={source.name+'自动同步'} onChange={auto=>onSave({...source,auto})}/>{source.auto&&<><span aria-hidden="true">·</span><span>{sourceScheduleLabel(source)}</span></>}</div></td><td><div className="ab-source-actions ab-library-row-actions"><button type="button" data-tooltip="管理" aria-label={'管理 '+source.name} onClick={()=>manage(source)}><Icon name="pencil" size={16} strokeWidth={1.5}/></button><button type="button" data-tooltip="更多" aria-expanded={menu===source.id} aria-haspopup="menu" aria-label={source.name+'的更多操作'} onClick={event=>{event.stopPropagation();setMenu(menu===source.id?null:source.id);}}><Icon mask="../assets/icons/sidebar/more.svg" size={16}/></button>{menu===source.id&&<div className="ab-source-menu" onKeyDown={event=>{if(event.key==='Escape')setMenu(null);}}><MenuItem size="medium" dropdownIcon={false} trailingIcon={false} newChatAction={false} items={[{id:'sync',label:'立即同步',icon:<Icon name="refresh-cw" size={16} strokeWidth={1}/>}]} onSelect={()=>{setMenu(null);sync(source);}}/><div className="ab-library-more-separator" role="separator"/><MenuItem size="medium" variant="error" dropdownIcon={false} trailingIcon={false} newChatAction={false} items={[{id:'remove',label:'删除数据源',icon:<Icon mask="../assets/icons/function/delete.svg" size={16}/>}]} onSelect={()=>{setMenu(null);setRemoving(source);}}/></div>}</div></td></tr>;})}</tbody></table></div>:<div className="ab-source-empty"><svg className="ab-source-empty-art" width="160" height="100" viewBox="0 0 160 100" fill="none" aria-hidden="true">
 <ellipse cx="80" cy="87" rx="60" ry="7" fill="#F1F2F4"/>
 <circle cx="80" cy="46" r="36" fill="#F7F8FA"/>
 <rect x="28" y="27" width="39" height="50" rx="7" transform="rotate(-12 28 27)" fill="#F0F2F5" stroke="#DADFE5"/>
 <path d="M37 39L54 35M39 47L56 43M41 55L52 52" stroke="#C7CDD5" strokeWidth="2" strokeLinecap="round"/>
 <rect x="65" y="16" width="47" height="60" rx="8" transform="rotate(8 65 16)" fill="white" stroke="#DADFE5"/>
 <path d="M76 33L95 36M74 42L96 45M73 51L87 53" stroke="#CCD4E0" strokeWidth="2" strokeLinecap="round"/>
 <path d="M47 59C47 55.686 49.686 53 53 53H70L77 61H115C118.314 61 121 63.686 121 67V81C121 84.314 118.314 87 115 87H53C49.686 87 47 84.314 47 81V59Z" fill="#E7ECF4" stroke="#CDD6E4"/>
 <circle cx="117" cy="34" r="13" fill="#F0F4FC" stroke="#D5DFEF"/>
 <path d="M112 34H122M117 29V39" stroke="#8199BF" strokeWidth="1.8" strokeLinecap="round"/>
 <circle cx="29" cy="66" r="3" fill="#DCE4F0"/><path d="M133 64V70M130 67H136" stroke="#C8D2E0" strokeWidth="1.5" strokeLinecap="round"/>
 </svg><h4>连接你的第一个数据源</h4><p>选择上方来源，将常用文档集中到个人知识库</p></div>}
 {draft&&<dialog ref={dialogRef} className="ab-library-dialog ab-source-dialog" aria-label={draft.id?'数据源详情':'添加数据源'} onCancel={event=>{event.preventDefault();close();}}><form onSubmit={submit}><header><div><h3>{draft.id?draft.name:'添加数据源'}</h3><p>{draft.id?"管理连接信息、读取范围和同步计划":"先设置数据源，再选择读取范围和同步时间"}</p></div><IconButton icon="close" variant="unfilled" size="large" shape="square" className="pop-window__close" ariaLabel="关闭" onClick={close}/></header>
 {draft.id?<Tab size="medium" activeId={panel} onChange={item=>{setPanel(item.id);setError('');setConfirm(false);}} items={[{id:'connection',label:'连接信息'},{id:'scope',label:'读取范围'},{id:'sync',label:'同步设置'},{id:'history',label:'同步记录'}]}/>:<ol className="ab-source-steps">{['设置数据源','读取范围','同步时间'].map((label,i)=><li key={label} aria-current={step===i?'step':undefined}><span>{i+1}</span>{label}</li>)}</ol>}
 <div className="ab-source-form-body">
 {draft.id&&<dl className="ab-source-facts"><div><dt>来源</dt><dd><img src={providerLogo(draft.provider)} width={20} height={20} alt=""/>{PROVIDERS.find(item=>item.id===draft.provider)?.name}</dd></div><div><dt>导入路径</dt><dd>我的知识库 / 根目录 / {draft.name}</dd></div><div><dt>最近同步状态</dt><dd>{draft.history.at(-1)?.status||'尚未同步'}</dd></div><div><dt>最近同步时间</dt><dd>{draft.history.at(-1)?.date||'尚未同步'}</dd></div></dl>}
 {draft.id&&panel==='connection'&&<><p className="ab-source-help">连接信息创建后不可修改，如需更换请添加新的数据源</p><dl className="ab-source-facts">{[[draft.provider==='tencent'?'Client ID':'App ID',draft.client],[draft.provider==='tencent'?'Access Token':'App Secret',draft.credentialConfigured?'••••••••':'未配置'],...(draft.provider==='tencent'?[['Open ID',draft.openId]]:draft.provider==='drive'?[['文件夹链接或 folder_token',draft.url]]:[]),['源端删除时联动删除',draft.deleteLinked?'开启':'关闭']].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||'—'}</dd></div>)}</dl></>}

 {(!draft.id&&step===0)&&<><label className="ab-source-field">数据源类型<select disabled={!!draft.id} value={draft.provider} onChange={e=>setDraft({...fresh(e.target.value),name:draft.name})}><option value="" disabled>请选择数据源</option>{PROVIDERS.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}</select></label>{field('name','数据源名称')}<p className="ab-source-help">将在知识库根目录创建同名文件夹</p>{draft.provider&&<>{field('client',draft.provider==='tencent'?'Client ID':'App ID')}{field('secret',draft.provider==='tencent'?'Access Token':'App Secret','password')}{draft.provider==='tencent'&&field('openId','Open ID')}{draft.provider==='drive'&&field('url','文件夹链接或 folder_token')}</>}<Checkbox checked={draft.deleteLinked} onChange={checked=>update('deleteLinked',checked)} label="源端删除时联动删除"/></>}
 {(draft.id?panel==='scope':step===1)&&scope()}
 {(draft.id?panel==='sync':step===2)&&<>{draft.id?<><Switch checked={draft.auto} label="自动同步" onChange={value=>update('auto',value)}/><p className="ab-source-help">按北京时间定期检查所选范围内的文件</p></>:<div className="ab-source-sync-choices">{[false,true].map(auto=><label key={String(auto)} className={draft.auto===auto?'is-selected':''}><input type="radio" name={'source-sync'} checked={draft.auto===auto} onChange={()=>update('auto',auto)}/><strong>{auto?'自动同步':'手动同步'}</strong><span>{auto?'按周期更新知识内容':'需要时手动发起同步'}</span></label>)}</div>}{draft.auto&&schedule()}</>}
 {draft.id&&panel==='history'&&(draft.history.length?<table className="ab-source-table"><colgroup><col className="ab-source-col-name"/><col className="ab-source-col-date"/><col className="ab-source-col-status"/><col/><col className="ab-source-col-auto"/><col className="ab-source-col-actions"/></colgroup><thead><tr><th>同步时间</th><th>同步结果</th></tr></thead><tbody>{draft.history.slice().reverse().map((entry,i)=><tr key={i}><td>{entry.date}</td><td>{entry.status} · {entry.result}</td></tr>)}</tbody></table>:<div className="ab-source-empty">暂无同步记录</div>)}
 {error&&<p className="ab-source-error" role="alert">{error}</p>}
 </div><footer>{draft.id&&<div className="ab-source-delete">{confirm?<><span>移除数据源？已导入文件会保留。</span><Button size="small" variant="text" onClick={()=>setConfirm(false)}>取消</Button><Button size="medium" variant="primary" style={{"--btn-main-color":"var(--error)","--btn-label":"var(--on-error)"}} onClick={()=>{onRemove(draft.id);close();}}>确认移除</Button></>:<Button size="medium" variant="text" onClick={()=>setConfirm(true)}>移除数据源</Button>}</div>}{draft.id&&panel==='scope'&&<Button variant="secondary" size="medium" onClick={()=>setError(draft.demo?'目录已刷新':'连接不可用，请检查授权是否过期或数据源服务是否已接入')}>刷新连接</Button>}{!draft.id&&step>0&&<Button variant="secondary" size="medium" onClick={()=>{setStep(step-1);setError('');}}>上一步</Button>}<Button variant="secondary" size="medium" onClick={close}>取消</Button>{(!draft.id||['scope','sync'].includes(panel))&&<Button size="medium" type="submit">{draft.id?(panel==='scope'?'保存范围':'保存计划'):step===2?'添加数据源':step===0?'设置数据源':'下一步'}</Button>}</footer></form></dialog>}
 {removing&&<dialog ref={dialogRef} className="ab-source-remove-dialog" aria-label="删除数据源" onCancel={event=>{event.preventDefault();setRemoving(null);}}><PopWindow title="删除数据源" showIcon icon="alert" description={`确定删除「${removing.name}」？移除后停止同步，已导入文件保留。`} onClose={()=>setRemoving(null)} footer={<><Button size="large" style={{minWidth:140}} variant="secondary" onClick={()=>setRemoving(null)}>取消</Button><Button size="large" variant="primary" style={{minWidth:140,"--btn-main-color":"var(--error)","--btn-label":"var(--on-error)"}} onClick={()=>{onRemove(removing.id);setRemoving(null);}}>确认删除</Button></>}/></dialog>}
 </section>;
}
