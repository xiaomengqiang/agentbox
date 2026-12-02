import PluginTableFilter from "./TableFilter.jsx";
import EmptyIllustration from "./EmptyIllustration.jsx";
import { useState, useEffect, useRef } from "react";
import PluginDropdownMenu from "./DropdownMenu.jsx";
import PluginResourceDialog from "./ResourceDialog.jsx";
import PluginCreateMenu from "./CreateMenu.jsx";
import Segmented from "../../components/base/Segmented/index.jsx";
import Tab from "../../components/base/Tab/index.jsx";
import SearchBar from "../../components/base/SearchBar/index.jsx";
import Checkbox from "../../components/base/Checkbox/index.jsx";
import Switch from "../../components/base/Switch/index.jsx";
import Chip from "../../components/base/Chip/index.jsx";
import IconButton from "../../components/base/IconButton/index.jsx";
import Button from "../../components/base/Button/index.jsx";
import { Icon } from "../../components/base/Icon/index.jsx";
import { PLUGIN_CATALOG } from "../preview/data/Plugins/catalog.js";
import "./index.css";

function MarketActions({ item, added, installing, enabled, onInstall, onToggle, onView, onRemove, onTry, detail = false }) {
  const items = [
    {id:"enable",label:"启用",leadingIcon:false,dividerAfter:true,switchChecked:enabled,keepOpen:true,suffix:<span className="tg-root"><span className={"tg-switch " + (enabled ? "tg-switch-on" : "tg-switch-off")}><span className="tg-knob"/></span></span>},
    {id:"view",label:"查看详情",icon:<Icon name="eye" size={16} strokeWidth={1.5}/>},
    ...(added ? [{id:"remove",label:"卸载",variant:"error",icon:<Icon name="trash-2" size={16} strokeWidth={1.5}/>}] : [])
  ];
  return <div className="plugins-page__installed-actions" onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
    {added && <PluginDropdownMenu textTrigger={detail ? "更多" : undefined} triggerIconSize={20} ariaLabel={`${item.name}的更多操作`} items={items} onSelect={action => { if(action.id === "enable") onToggle(); else if(action.id === "view") onView(); else onRemove(); }}/>}
    {added && detail ? <Button variant="primary" icon="../assets/icons/sidebar/new-chat.svg" onClick={onTry}>试一试</Button> : added ? <button type="button" className="plugins-page__action plugins-page__try" aria-label="试一试" data-tooltip="试一试" onClick={onTry}><Icon mask="../assets/icons/sidebar/new-chat.svg" size={20}/></button> : detail ? <Button variant="primary" icon={installing ? <Icon name="loader-circle" size={20} className="plugins-page__spinner"/> : <Icon mask="../assets/icons/function/add.svg" size={20}/>} disabled={installing} onClick={onInstall}>{installing ? "安装中…" : "安装"}</Button> : <button type="button" className="plugins-page__action plugins-page__install" disabled={installing} aria-busy={installing} aria-label={`${installing ? "正在安装" : "安装"}${item.name}`} data-tooltip={installing ? "正在安装" : "安装"} onClick={onInstall}>{installing ? <Icon name="loader-circle" size={20} className="plugins-page__spinner"/> : <Icon name="plus" size={20} strokeWidth={1.5}/>}</button>}
  </div>;
}

function ResourceAvatar({ item }) {
  const avatarRef = useRef(null);
  const [size, setSize] = useState(48);
  useEffect(() => {
    const textBlock = avatarRef.current?.nextElementSibling;
    if (!textBlock) return;
    // Observe the name + identifier block in cards, details and table rows.
    const observer = new ResizeObserver(([entry]) => {
      const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
      if (height > 4) setSize(height - 4);
    });
    observer.observe(textBlock);
    return () => observer.disconnect();
  }, []);
  const hash = Array.from(item.identifier).reduce((value, character) => (value * 31 + character.codePointAt(0)) >>> 0, 0);
  return <span ref={avatarRef} style={{width: size, height: size, fontSize: Math.max(2, Math.round(size / 4) * 2), alignSelf: "center"}} aria-hidden="true" className={`plugins-page__avatar plugins-page__avatar--${hash % 7}`}>{Array.from(item.name.trim())[0]}</span>;
}

const PLUGIN_MARKETS = [
  { id: "enterprise", label: "企业资源", icon: "building-2" },
  { id: "external", label: "外部市场", icon: "globe" },
  { id: "mine", label: "我的扩展", icon: "puzzle" }
];
const PLUGIN_TYPES = [
  { id: "skills", label: "Skills", icon: "zap" },
  { id: "swarmskills", label: "SwarmSkills", icon: "network" },
  { id: "experts", label: "专家", icon: "user-round" },
  { id: "teams", label: "专家团", icon: "users" },
  { id: "plugins", label: "插件", icon: "puzzle" },
  { id: "mcp", label: "连接器", icon: "plug" }
];
const PLUGIN_CATEGORIES = [
  { label: "全部", icon: "layout-grid" }, { label: "办公效率", icon: "briefcase-business" },
  { label: "数据分析", icon: "chart-column" }, { label: "内容创作", icon: "file-pen-line" },
  { label: "研发工具", icon: "code-xml" }, { label: "业务运营", icon: "workflow" }
];

export default function Plugins({ id, style, className = "", onTry }) {
  const [saved] = useState(() => { try { return JSON.parse(localStorage.getItem("agentbox-personal-extensions-v1") || "null") || {}; } catch { return {}; } });
  const [edits, setEdits] = useState(saved.edits || {});
  const [dialog, setDialog] = useState(null);
  const [storageError, setStorageError] = useState("");
  const [market, setMarket] = useState("enterprise");
  const [type, setType] = useState("skills");
  const [category, setCategory] = useState("全部");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState({key:"updatedAt", direction:"desc"});
  const [columnFilters, setColumnFilters] = useState({});
  useEffect(() => { setColumnFilters({}); }, [market, type]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmBatchRemove, setConfirmBatchRemove] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  useEffect(() => { setSelectedIds([]); setConfirmBatchRemove(false); }, [market, type, category, query, columnFilters, pageSize]);
  useEffect(() => { setPage(1); }, [market, type, category, query, pageSize, columnFilters, sort]);
  const [installed, setInstalled] = useState(() => {
    if (saved.marketInstallPreviewVersion === 2 && Array.isArray(saved.installed)) return saved.installed;
    // Refresh market demo seeds once while preserving personal resources and edits.
    return PLUGIN_CATALOG.filter(item => item.market === "mine"
      ? (Array.isArray(saved.installed) ? saved.installed.includes(item.id) : item.installed)
      : item.installed).map(item => item.id);
  });
  const [installing, setInstalling] = useState([]);
  const installTimers = useRef(new Map());
  useEffect(() => () => { installTimers.current.forEach(timer => clearTimeout(timer)); }, []);
  function installResource(item) {
    if (installTimers.current.has(item.id) || installed.includes(item.id)) return;
    setInstalling(previous => [...previous, item.id]);
    setNotice(`正在安装「${item.name}」`);
    // Local preview simulates the asynchronous installation; no service is connected.
    installTimers.current.set(item.id, setTimeout(() => {
      setInstalled(previous => previous.includes(item.id) ? previous : [...previous, item.id]);
      setRemoved(previous => previous.filter(value => value !== item.id));
      setEnabled(previous => ({...previous, [item.id]: true}));
      setInstalling(previous => previous.filter(value => value !== item.id));
      installTimers.current.delete(item.id);
      setNotice(`「${item.name}」安装完成（当前预览）`);
    }, 1200));
  }
  const [enabled, setEnabled] = useState(saved.enabled || {});
  const [removed, setRemoved] = useState(() => saved.marketInstallPreviewVersion === 2 ? (saved.removed || []) : (saved.removed || []).filter(id => PLUGIN_CATALOG.some(item => item.id === id && item.market === "mine")));
  const [notice, setNotice] = useState("");
  const currentType = PLUGIN_TYPES.find(item => item.id === type);
  useEffect(() => {
    try { localStorage.setItem("agentbox-personal-extensions-v1", JSON.stringify({edits,installed,removed,enabled,marketInstallPreviewVersion:2})); setStorageError(""); }
    catch { setStorageError("本地保存失败，刷新后可能丢失修改，请检查浏览器存储空间。"); }
  }, [edits,installed,removed,enabled]);
  function saveResource(next) {
    if (next.market !== "mine") return "仅个人资源可编辑";
    if (PLUGIN_CATALOG.some(item => item.id !== next.id && (edits[item.id]?.identifier || item.identifier) === next.identifier)) return "资源标识已存在，请使用其他标识";
    const updatedAt = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date());
    const nextEdits = {...edits,[next.id]:{...next,source:"个人",updatedAt}};
    try { localStorage.setItem("agentbox-personal-extensions-v1",JSON.stringify({edits:nextEdits,installed,removed,enabled,marketInstallPreviewVersion:2})); }
    catch { return "保存失败，请检查浏览器存储空间后重试"; }
    setEdits(nextEdits); setDialog(null); setNotice("已保存个人资源");
  }
  const all = PLUGIN_CATALOG.map(item => item.market === "mine" && edits[item.id] ? {...item,...edits[item.id],market:"mine",source:"个人"} : item).filter(item => market === "mine" ? installed.includes(item.id) && !removed.includes(item.id) : item.market === market);
  const candidates = all.filter(item => item.type === type && (category === "全部" || item.category === category) && (item.name + item.identifier + item.description + item.author + item.source).toLowerCase().includes(query.trim().toLowerCase()));
  const columnValue = (item, key) => key === "status" ? (enabled[item.id] !== false ? "已启用" : "已停用") : key === "version" ? `v${item.version}` : item.source;
  const list = market === "mine" ? candidates.filter(item => Object.entries(columnFilters).every(([key, values]) => values === null || values.includes(columnValue(item,key)))).sort((a,b) => {
    const result = String(a[sort.key] || "").localeCompare(String(b[sort.key] || ""), "zh-CN", {numeric:true});
    return (sort.direction === "asc" ? result : -result) || a.id.localeCompare(b.id);
  }) : candidates;
  const filterHeading = (key,label) => <PluginTableFilter label={label} types={[...new Set(candidates.map(item => columnValue(item,key)))]} selected={columnFilters[key] ?? null} onChange={values => setColumnFilters(previous => ({...previous,[key]:values}))}/>;
  const sortHeading = (key,label) => <th scope="col" aria-sort={sort.key === key ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}><div className="plugins-page__heading-content"><button type="button" className={`plugins-sort-heading${sort.key === key ? " is-active" : ""}`} title={`${label}：点击按${sort.key === key && sort.direction === "asc" ? "倒序" : "正序"}排列`} onClick={() => setSort(previous => ({key,direction:previous.key === key && previous.direction === "asc" ? "desc" : "asc"}))}>{label}<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path opacity={sort.key === key && sort.direction === "desc" ? .3 : 1} d="M5 12V3M2.5 5.5 5 3l2.5 2.5"/><path opacity={sort.key === key && sort.direction === "asc" ? .3 : 1} d="M11 4v9m-2.5-2.5L11 13l2.5-2.5"/></svg></button></div></th>;
  const pageCount = Math.max(1, Math.ceil(list.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const paginatedList = list.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  // Fit the widest action group on this page: 16px icons, 16px gaps, 16px cell padding per side.
  const actionCount = paginatedList.some(item => item.market === "mine") ? 3 : 2;
  const actionColumnWidth = actionCount * 16 + (actionCount - 1) * 16 + 32;
  const updatedAtCharacters = Math.max(12, ...paginatedList.map(item => String(item.updatedAt || "").length));
  const selectedItems = list.filter(item => selectedIds.includes(item.id));
  const pageSelectedCount = paginatedList.filter(item => selectedIds.includes(item.id)).length;
  function selectItems(ids, checked) {
    setConfirmBatchRemove(false);
    setSelectedIds(previous => checked ? [...new Set([...previous, ...ids])] : previous.filter(id => !ids.includes(id)));
  }
  function batchToggle(checked) {
    setEnabled(previous => ({...previous, ...Object.fromEntries(selectedItems.map(item => [item.id, checked]))}));
    setNotice(`已批量${checked ? "启用" : "停用"} ${selectedItems.length} 个扩展（当前预览）`);
    setSelectedIds([]);
    setConfirmBatchRemove(false);
  }
  function batchRemove() {
    const ids = selectedItems.map(item => item.id);
    setInstalled(previous => previous.filter(id => !ids.includes(id)));
    setRemoved(previous => [...new Set([...previous, ...ids])]);
    setNotice(`已删除 ${ids.length} 个扩展（当前预览）`);
    setSelectedIds([]);
    setConfirmBatchRemove(false);
  }
  function changeMarket(value) { setMarket(value); setQuery(""); setCategory("全部"); setNotice(""); }
  function changeType(value) { setType(value); setQuery(""); setCategory("全部"); setNotice(""); }
  function toggleItem(item, remove = market === "mine") {
    if (remove) {
      setSelectedIds(previous => previous.filter(value => value !== item.id));
      setInstalled(previous => previous.filter(value => value !== item.id));
      setRemoved(previous => [...previous, item.id]);
      setNotice(`已从我的插件删除「${item.name}」（当前预览）`);
    } else {
      setInstalled(previous => [...previous, item.id]);
      setRemoved(previous => previous.filter(value => value !== item.id));
      setNotice(`已添加「${item.name}」到我的插件（当前预览）`);
    }
  }
  return (
    <div className="plugins-page-shell">
    <section id={id} style={style} className={`plugins-page${market === "mine" ? " plugins-page--mine" : ""} ${market === "mine" && selectedItems.length > 0 ? "plugins-page--has-selection" : ""} ${className}`} aria-label="扩展资源">
      <header className="plugins-page__header">
        <div><h1>扩展资源</h1><p>发现和管理插件，拓展 AI 的能力</p></div>
        <div className="plugins-page__market-switch" aria-label="市场切换">
          <Segmented shape="round" size="large" value={market} onChange={changeMarket} options={PLUGIN_MARKETS.map(item => ({value: item.id, label: item.label, icon: <Icon name={item.icon} size={16} strokeWidth={2}/>}))} />
        </div>
      </header>
      {market !== "mine" && <div className={`plugins-page__banner${market === "external" ? " plugins-page__banner--external" : ""}`}>
        {market === "enterprise" ? <img src="../assets/images/plugins/enterprise-banner-art.svg" alt="" /> : <img src="../assets/images/plugins/external-banner-art.png" alt="" />}
        <div className="plugins-page__banner-copy">
          <h2>{market === "enterprise" ? "连接更多能力，让 AI 无限扩展" : "汇聚开放生态，发现更多可能"}</h2>
          <p>{market === "enterprise" ? "从技能到专家，从连接器到工作流，持续扩展 AI 的理解、执行与协作能力" : "探索社区精选技能、专家与工具，将灵感转化为新的工作能力"}</p>
        </div>
      </div>}
      <div className="plugins-page__toolbar">
        <Tab size="large" indicator className="plugins-page__types" items={PLUGIN_TYPES.map(item => ({id: item.id, label: item.label}))} activeId={type} onChange={item => changeType(item.id)} />
        <div className="plugins-page__tools">
          <SearchBar className="plugins-page__search" size="medium" variant="filled" value={query} onChange={setQuery} onSearch={setQuery} placeholder={`搜索${currentType.label}`} />
          {market === "external" && <PluginDropdownMenu size="large" label="jiuwen skillhub" ariaLabel="当前外部市场" activeId="jiuwen-skillhub" items={[{id:"jiuwen-skillhub",label:"jiuwen skillhub",icon:<Icon name="globe" size={16} strokeWidth={1.5}/>}]} onSelect={() => setQuery("")}/>}
          {market === "mine" && <PluginCreateMenu onSelect={item => setNotice(`已选择${item.label}`)} />}
        </div>
      </div>
      {market !== "mine" && <div className="plugins-page__categories" aria-label="插件分类">
        {PLUGIN_CATEGORIES.map(item => <Chip key={item.label} selected={category === item.label} onClick={() => setCategory(item.label)}><Icon name={item.icon} size={16} /><span>{item.label}</span></Chip>)}
      </div>}
      {storageError && <p role="alert">{storageError}</p>}
      <div role="status" className="plugins-page__status">{notice}</div>
      {market === "mine" ? <div className="plugins-page__list">
        <table aria-label="我的插件列表">
          <colgroup>
            <col style={{width:64}}/>
            <col/>
            <col style={{width:148}}/>
            <col style={{width:172}}/>
            <col style={{width:`calc(${updatedAtCharacters}ch + 92px)`, font:"var(--font-caption-lg)"}}/>
            <col style={{width:188}}/>
            <col style={{width:actionColumnWidth}}/>
          </colgroup>
          <thead><tr><th scope="col" className="plugins-page__selection-cell"><Checkbox label="全选当前页" checked={paginatedList.length > 0 && pageSelectedCount === paginatedList.length} indeterminate={pageSelectedCount > 0 && pageSelectedCount < paginatedList.length} disabled={!paginatedList.length} onChange={checked => selectItems(paginatedList.map(item => item.id), checked)}/></th>{sortHeading("name","资源名称")}<th scope="col">版本</th><th scope="col">{filterHeading("source","来源")}</th>{sortHeading("updatedAt","更新时间")}<th scope="col">{filterHeading("status","启用状态")}</th><th scope="col">操作</th></tr></thead>
          <tbody>{!list.length && <tr><td colSpan={7} style={{textAlign:"center",padding:32}}>暂无符合条件的扩展</td></tr>}{paginatedList.map(item => <tr key={item.id} className={selectedIds.includes(item.id) ? "is-selected" : ""}>
            <td className="plugins-page__selection-cell"><Checkbox label={`选择${item.name}`} checked={selectedIds.includes(item.id)} onChange={checked => selectItems([item.id], checked)}/></td>
            <td><div className="plugins-page__list-identity"><ResourceAvatar item={item}/><div><h3><button className="plugin-detail-link" onClick={() => setDialog({item,mode:"view"})}>{item.name}</button></h3><p title={item.identifier}>/{item.identifier}</p></div></div></td>
            <td>{item.market === "mine" ? "-" : `v${item.version}`}</td><td><span className={`plugins-page__source plugins-page__source--${item.market === "mine" ? "personal" : item.source === "内置" ? "builtin" : item.market === "enterprise" ? "enterprise" : "market"}`}>{item.source}</span></td><td>{item.updatedAt}</td>
            <td><Switch checked={enabled[item.id] !== false} aria-label={`启用${item.name}`} label={enabled[item.id] !== false ? "已启用" : "已停用"} onChange={checked => setEnabled(previous => ({...previous, [item.id]: checked}))}/></td>
            <td><div className="plugins-page__row-actions">
              <button type="button" className="plugins-page__action" aria-label={`查看${item.name}`} data-tooltip="查看" onClick={() => setDialog({item,mode:"view"})}><Icon name="eye" size={16} strokeWidth={1.5}/></button>
              {item.market === "mine" && <button type="button" className="plugins-page__action" aria-label={`编辑${item.name}`} data-tooltip="编辑" onClick={() => setDialog({item,mode:"edit"})}><Icon name="square-pen" size={16} strokeWidth={1.5}/></button>}
              <button type="button" className="plugins-page__action plugins-page__action--delete" aria-label={`删除${item.name}`} data-tooltip="删除" onClick={() => setDialog({item,mode:"remove"})}><Icon name="trash-2" size={16} strokeWidth={1.5}/></button>
            </div></td>
          </tr>)}</tbody>
        </table>
        <nav className="plugins-pagination" aria-label="我的扩展分页">
          <span>共 {list.length} 条</span>
          <div className="plugins-pagination__controls">
            <div className="plugins-pagination__size"><span>每页</span><PluginDropdownMenu label={`${pageSize} 条`} ariaLabel="每页条数" leadingIcon={false} activeId={pageSize} items={[5,10,20,50].map(size => ({id:size,label:`${size} 条`,suffix:size === pageSize ? <Icon name="check" size={16}/> : null}))} onSelect={item => setPageSize(item.id)}/></div>
            <button type="button" aria-label="上一页" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><Icon name="chevron-left" size={16}/></button>
            {Array.from({length:pageCount}, (_,index) => index+1).filter(value => value === 1 || value === pageCount || Math.abs(value-currentPage) <= 1).map((value,index,values) => <span className="plugins-pagination__number" key={value}>{index > 0 && value-values[index-1] > 1 && <span>…</span>}<button type="button" aria-label={`第 ${value} 页`} aria-current={value === currentPage ? "page" : undefined} onClick={() => setPage(value)}>{value}</button></span>)}
            <button type="button" aria-label="下一页" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><Icon name="chevron-right" size={16}/></button>
          </div>
        </nav>
      </div> : market !== "mine" ? <div className="plugins-page__grid">
        {list.map(item => {
          const added = installed.includes(item.id);
          return <article key={item.id} className="plugins-page__card" tabIndex={0} onClick={() => setDialog({item,mode:"view"})} onKeyDown={event => {if(event.target === event.currentTarget && ["Enter"," "].includes(event.key)){event.preventDefault();setDialog({item,mode:"view"});}}}>
            <div className="plugins-page__card-top">
              <ResourceAvatar item={item} />
              <div className="plugins-page__identity"><h3><button className="plugin-detail-link" onClick={() => setDialog({item,mode:"view"})}>{item.name}</button></h3><p title={item.identifier}>/{item.identifier}</p></div>
              <MarketActions onTry={() => onTry?.(item)} item={item} added={added} installing={installing.includes(item.id)} enabled={enabled[item.id] !== false} onInstall={() => installResource(item)} onToggle={() => setEnabled(previous => ({...previous, [item.id]: previous[item.id] === false}))} onView={() => setDialog({item,mode:"view"})} onRemove={() => setDialog({item,mode:"remove"})}/>
            </div>
            <p className="plugins-page__description">{item.description}</p>
            <footer><span className="plugins-page__source">{`来源：${item.source}`}</span><span>v{item.version}</span></footer>
          </article>;
        })}
      </div> : null}
      {!list.length && <div className="plugins-page__empty"><EmptyIllustration searching={Boolean(query || category !== "全部")}/><h3>{query || category !== "全部" ? "没有找到匹配的资源" : market === "mine" ? `还没有添加${currentType.label}` : `暂无${currentType.label}`}</h3><p>{query || category !== "全部" ? "试试其他关键词或分类" : market === "mine" ? "前往企业市场或外部市场，添加所需的能力" : "可用资源将在这里展示"}</p>{market === "mine" && !query && category === "全部" && <button type="button" onClick={() => changeMarket("enterprise")}>浏览企业市场</button>}</div>}
      {dialog && <PluginResourceDialog key={dialog.item.id + dialog.mode} item={dialog.item} avatar={<ResourceAvatar item={dialog.item}/>} actions={<MarketActions detail item={dialog.item} added={installed.includes(dialog.item.id)} installing={installing.includes(dialog.item.id)} enabled={enabled[dialog.item.id] !== false} onInstall={() => installResource(dialog.item)} onToggle={() => setEnabled(previous => ({...previous,[dialog.item.id]:previous[dialog.item.id] === false}))} onView={() => {}} onTry={() => onTry?.(dialog.item)} onRemove={() => setDialog({...dialog,confirm:true})}/>} mode={dialog.mode} onClose={() => setDialog(null)} onSave={saveResource} installed={installed.includes(dialog.item.id)} onInstall={installResource} onRemove={item => {toggleItem(item, true);setDialog(null);}}/>}
      {dialog?.confirm && <PluginResourceDialog item={dialog.item} mode="remove" onClose={() => setDialog({...dialog,confirm:false})} onRemove={item => {toggleItem(item,true);setDialog({...dialog,confirm:false});}}/>}
    </section>
    {market === "mine" && selectedItems.length > 0 && <div className="plugins-page__batch" role="region" aria-label="批量操作">
          <span className="plugins-page__batch-count" aria-live="polite"><Checkbox checked label={`已选择 ${selectedItems.length} 项`} onChange={() => {setSelectedIds([]);setConfirmBatchRemove(false);}}/></span>
          <div className="plugins-page__batch-actions">
          {confirmBatchRemove ? <>
            <span>确认删除所选扩展？</span>
            <Button size="large" variant="secondary" onClick={batchRemove}>确认删除</Button>
            <Button size="large" variant="secondary" onClick={() => setConfirmBatchRemove(false)}>取消</Button>
          </> : <>
            {selectedItems.some(item => enabled[item.id] === false) && <Button size="large" variant="secondary" onClick={() => batchToggle(true)}>批量启用</Button>}
            {selectedItems.some(item => enabled[item.id] !== false) && <Button size="large" variant="secondary" onClick={() => batchToggle(false)}>批量停用</Button>}
            <Button size="large" variant="secondary" onClick={() => setConfirmBatchRemove(true)}>批量删除</Button>
          </>}
          <IconButton icon="close" size="large" variant="unfilled" shape="round" className="plugins-page__batch-close" ariaLabel="取消选择" onClick={() => {setSelectedIds([]);setConfirmBatchRemove(false);}}/>
          </div>
        </div>}
    </div>
  );
}
