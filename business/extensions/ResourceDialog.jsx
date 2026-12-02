import { useEffect, useRef, useState } from "react";
import { Icon } from "../../components/base/Icon/index.jsx";
import Segmented from "../../components/base/Segmented/index.jsx";
import Button from "../../components/base/Button/index.jsx";
import IconButton from "../../components/base/IconButton/index.jsx";
import PopWindow from "../../components/composite/PopWindow/index.jsx";
import TextFields from "../../components/base/TextFields/index.jsx";

function PluginFileTree({files, selected, onSelect}) {
  const [collapsed, setCollapsed] = useState({});
  const tree = [];
  files.forEach((file,index) => {
    let children = tree;
    const parts = file.name.split("/").filter(Boolean);
    parts.forEach((name,depth) => {
      const path = parts.slice(0,depth+1).join("/");
      let node = children.find(entry => entry.path === path);
      if (!node) { node = {name,path,children:[],index:depth === parts.length-1 ? index : null}; children.push(node); }
      children = node.children;
    });
  });
  function fileIcon(name) {
    const ext = name.split(".").pop().toLowerCase();
    const type = ({md:"markdown",mdx:"markdown",json:"code",yaml:"code",yml:"code",js:"code",ts:"code",py:"code",html:"code",css:"code",pdf:"pdf",docx:"docx",xlsx:"sheet",csv:"sheet",png:"image",jpg:"image",svg:"image",zip:"zip"})[ext] || "txt";
    // Explicit paths let the offline build embed every file-type icon.
    return {
      markdown: "../assets/icons/file-type/outlined/markdown.svg",
      code: "../assets/icons/file-type/outlined/code.svg",
      pdf: "../assets/icons/file-type/outlined/pdf.svg",
      docx: "../assets/icons/file-type/outlined/docx.svg",
      sheet: "../assets/icons/file-type/outlined/sheet.svg",
      image: "../assets/icons/file-type/outlined/image.svg",
      zip: "../assets/icons/file-type/outlined/zip.svg",
      txt: "../assets/icons/file-type/outlined/txt.svg",
    }[type];
  }
  function render(nodes,depth=0) { return <ul>{nodes.map(node => <li key={node.path}>{node.index === null ? <><button type="button" className="plugin-tree__row" style={{marginLeft:depth*24,paddingLeft:8,width:`calc(100% - ${depth*24}px)`}} aria-expanded={!collapsed[node.path]} onClick={() => setCollapsed(previous => ({...previous,[node.path]:!previous[node.path]}))}><Icon mask={collapsed[node.path] ? "../assets/icons/sidebar/folder-close.svg" : "../assets/icons/sidebar/folder-open.svg"} size={16}/><span>{node.name}</span></button>{!collapsed[node.path] && <div className="plugin-tree__branch" style={{"--tree-guide-left":`${16+depth*24}px`}}>{render(node.children,depth+1)}</div>}</> : <button type="button" className="plugin-tree__row" style={{marginLeft:depth*24,paddingLeft:8,width:`calc(100% - ${depth*24}px)`}} title={node.path} aria-current={selected === node.index ? "page" : undefined} onClick={() => onSelect(node.index)}><Icon mask={fileIcon(node.name)} size={16}/><span>{node.name}</span></button>}</li>)}</ul>; }
  const folders = [];
  function collectFolders(nodes) { nodes.forEach(node => { if (node.index === null) { folders.push(node.path); collectFolders(node.children); } }); }
  collectFolders(tree);
  const hasExpandedFolders = folders.some(path => !collapsed[path]);
  const toggleAll = () => setCollapsed(hasExpandedFolders ? Object.fromEntries(folders.map(path => [path, true])) : {});
  return <><div className="plugin-files__tree-title"><strong>文件目录</strong><button className="plugin-files__tree-toggle" type="button" disabled={!folders.length} title={hasExpandedFolders ? "收起全部" : "展开全部"} aria-label={hasExpandedFolders ? "收起全部" : "展开全部"} aria-expanded={hasExpandedFolders} onClick={toggleAll}><Icon name={hasExpandedFolders ? "chevrons-up" : "chevrons-down"} size={16} strokeWidth={1.5}/></button></div><div className="plugin-tree">{render(tree)}</div></>;
}

export default function PluginResourceDialog({ item, mode, onClose, onSave, onRemove, installed, onInstall, avatar, actions }) {
  const ref = useRef(null);
  const [draft, setDraft] = useState({...item});
  const [selected, setSelected] = useState(0);
  const [source, setSource] = useState(false);
  const files = item.packageFiles?.length ? item.packageFiles : [{name: item.type === "mcp" ? "config.txt" : "SKILL.md",text:item.content || ""}];
  const [error, setError] = useState("");
  const personal = item.market === "mine";
  const removing = mode === "remove";
  const editing = mode === "edit";
  const kind = ({skills:"技能",experts:"专家",mcp:"连接器",teams:"专家团队"})[item.type] || "资源";
  const title = removing ? `卸载${kind}` : editing ? "编辑资源" : "资源详情";
  useEffect(() => {
    const previous = document.activeElement;
    ref.current?.showModal();
    return () => { ref.current?.close(); previous?.focus(); };
  }, []);
  function save(event) {
    event.preventDefault();
    if (!draft.name.trim() || !draft.identifier.trim() || !draft.description.trim()) { setError("请填写名称、标识和描述"); return; }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.identifier)) { setError("标识使用小写英文、数字和连字符"); return; }
    if (!/^\d+\.\d+\.\d+$/.test(draft.version)) { setError("版本号格式为 1.0.0"); return; }
    const result = onSave({...draft,name:draft.name.trim(),description:draft.description.trim()});
    if (result) setError(result);
  }
  if (removing) return <dialog ref={ref} className="plugins-uninstall-dialog" aria-label={title} onCancel={event => {event.preventDefault(); onClose();}}>
    <PopWindow title={title} showIcon icon="alert" onClose={onClose}
      description={`卸载后，你和关联专家将无法使用该${kind}，已有对话记录会保留，重新安装后可恢复使用。`}
      footer={<><Button variant="secondary" size="large" style={{minWidth:140}} onClick={onClose}>取消</Button><Button size="large" variant="primary" style={{minWidth:140,"--btn-main-color":"var(--error)","--btn-label":"var(--on-error)"}} onClick={() => onRemove(item)}>确认移除</Button></>}/>
  </dialog>;
  return <dialog ref={ref} className={`plugins-resource-dialog ${!editing && !removing ? "plugin-detail" : ""} ${removing ? "plugin-confirm" : ""}`} aria-labelledby="plugins-resource-title" onCancel={event => {event.preventDefault(); onClose();}}>
    <header><h2 id="plugins-resource-title">{title}</h2><IconButton icon="close" variant="unfilled" size="large" shape="round" className="pop-window__close" ariaLabel="关闭" onClick={onClose}/></header>
    {editing ? <form onSubmit={save}>
      <div className="plugins-resource-dialog__fields">
        <TextFields label="资源名称" required width="100%" value={draft.name} onChange={value => setDraft({...draft,name:value})}/>
        <TextFields label="资源标识" required width="100%" value={draft.identifier} onChange={value => setDraft({...draft,identifier:value})}/>
        <TextFields label="描述" required variant="multiline" minHeight={88} maxHeight={160} width="100%" value={draft.description} onChange={value => setDraft({...draft,description:value})}/>
        <TextFields label="版本" required width="100%" value={draft.version} onChange={value => setDraft({...draft,version:value})}/>
        <TextFields label="内容" variant="multiline" minHeight={120} maxHeight={240} width="100%" value={draft.content || ""} onChange={value => setDraft({...draft,content:value})}/>
      </div>
      {error && <p role="alert" className="plugins-resource-dialog__error">{error}</p>}
      <footer><Button variant="secondary" onClick={onClose}>取消</Button><Button type="submit">保存</Button></footer>
    </form> : <><div className="plugin-detail__identity">{avatar}<div className="plugin-detail__name"><h3>{item.name}</h3><p className="plugins-resource-dialog__hint">/{item.identifier}</p></div>{actions}</div>
      <dl className="plugin-detail__resource-meta">
        <div><dt>来源</dt><dd>{item.source || "—"}</dd></div>
        <div><dt>版本</dt><dd>{item.version ? `v${item.version}` : "—"}</dd></div>
        <div><dt>详情</dt><dd>{item.description || "—"}</dd></div>
      </dl>
      <div className="plugin-files"><nav aria-label="文件目录"><PluginFileTree files={files} selected={selected} onSelect={index => {setSelected(index);document.querySelector(".plugin-files__content")?.scrollTo(0,0);}}/></nav><section><div className="plugin-files__bar"><span className="plugin-files__filename">{files[selected].name}</span><Segmented variant="icon" shape="square" value={source ? "source" : "preview"} onChange={value => setSource(value === "source")} options={[{value:"preview",label:"预览",icon:"eye"},{value:"source",label:"源码",icon:"code-xml"}]}/></div><article className="plugin-files__content">{source ? <pre>{files[selected].text}</pre> : (files[selected].text || "暂无资源文档").split("\n").map((line,i) => /^#{1,6} /.test(line) ? <h3 key={i}>{line.replace(/^#+ /,"")}</h3> : <p key={i}>{line || "\u00a0"}</p>)}</article></section></div></>}
  </dialog>;
}
