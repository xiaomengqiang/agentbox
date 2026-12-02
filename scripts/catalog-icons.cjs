// Rebuild the icon provenance catalog from JSX and configuration ASTs (no npm install).
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const Babel=require(path.join(root,'assets/vendor/babel.min.js'));
const table=JSON.parse(fs.readFileSync(path.join(root,'assets/vendor/lucide-icon-nodes.json'),'utf8'));
const records=[];
const kebab=s=>s.replace(/([a-z0-9])([A-Z])/g,'$1-$2').toLowerCase();
function literals(n){
 if(!n)return [];
 if(n.type==='StringLiteral')return [n.value];
 if(n.type==='ConditionalExpression')return [...literals(n.consequent),...literals(n.alternate)];
 if(n.type==='LogicalExpression')return [...literals(n.left),...literals(n.right)];
 return [];
}
function walk(dir){
 if(!fs.existsSync(dir))return;
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const f=path.join(dir,e.name);
  if(e.isDirectory()){if(!['assets','scripts','node_modules'].includes(e.name))walk(f);continue;}
  if(!/\.(jsx|js)$/.test(e.name)||e.name==='localAssets.js')continue;
  const source=fs.readFileSync(f,'utf8');
  function record(n,kind,value){
   const names=[...new Set(literals(value))];
   records.push({file:path.relative(root,f).split(path.sep).join('/'),line:n.loc.start.line,column:n.loc.start.column+1,kind,expression:source.slice(value.start,value.end),names:names.map(name=>({name,normalized:kebab(name),source:table[name]||table[kebab(name)]?'lucide':'unresolved-name'})),dynamic:value.type!=='StringLiteral',review:kind==='icon-config'?'配置候选；须沿调用链确认，可能被 src/mask 覆盖':kind==='local-asset'?'本地资源；不据外观推断原始设计来源':'Icon name 通路；src/mask 存在时优先于 name'});
  }
  Babel.transform(source,{filename:f,presets:['react'],code:false,ast:false,plugins:[()=>({visitor:{
   JSXOpeningElement(p){
    const n=p.node;if(n.name.type!=='JSXIdentifier'||n.name.name!=='Icon')return;
    for(const a of n.attributes){
     if(a.type!=='JSXAttribute'||!a.value)continue;
     const value=a.value.type==='JSXExpressionContainer'?a.value.expression:a.value;
     if(a.name.name==='name')record(a,'icon-name',value);
     if(['mask','src'].includes(a.name.name))record(a,'local-asset',value);
    }
   },
   ObjectProperty(p){const n=p.node; const key=n.key.name||n.key.value;if(!n.computed&&/^icon(?:Name)?$/.test(key||''))record(n,'icon-config',n.value);}
  }})]});
 }
}
for(const folder of ['components','business'])walk(path.join(root,folder));
const groups={};
for(const r of records.filter(r=>r.kind!=='local-asset'))for(const n of r.names){
 const key=n.source+':'+n.normalized;
 (groups[key]??={name:n.normalized,source:n.source,occurrences:[]}).occurrences.push({file:r.file,line:r.line,column:r.column,kind:r.kind});
}
const manifest={version:1,scope:'当前目录内 components / business的 JSX Icon 调用与 icon 配置候选；不是运行时渲染覆盖率。',lucide_table:'assets/vendor/lucide-icon-nodes.json',precedence:['mask','src','name'],replacement_rules:{lucide:'按名称及文件位置修改 Icon name 或上游 icon 配置；禁止全局字符串替换。',local_asset:'按 ICON_MAPPING / 路径映射替换资源，不能因同名而视为 Lucide。',dynamic:'动态表达式须追踪变量来源；静态扫描不能确定全部运行时名称。'},icons:Object.values(groups).sort((a,b)=>a.name.localeCompare(b.name)),references:records};
fs.writeFileSync(path.join(root,'ICON_SOURCES.json'),JSON.stringify(manifest,null,2)+'\n');
const valid=manifest.icons.filter(x=>x.source==='lucide');
let md='# 图标来源与批量替换清单\n\n此清单由 `node scripts/catalog-icons.cjs` 生成。依据随工程交付的 Lucide 离线表核对名称，不依赖在线最新版。\n\n- **lucide**：名称存在于离线表；来源文件和行号如下。配置候选不代表一定在屏幕显示。\n- **local-asset**：Icon 的 mask/src 通路，本地 SVG/图片；原始设计来源未知，不能凭外观或文件名认定来自 Lucide。\n- **unresolved-name**：名称不在当前离线表中，需要人工确认，不标为 Lucide。\n- **dynamic**：变量/条件表达式；JSON 保留表达式及位置，替换前追踪上游配置。\n\n`mask > src > name`，同时传入时优先使用资源。data.js 中的 icon 可能仅是备用元数据，实际文件图标由 Library/icons.js 返回本地 SVG。图标列表覆盖交付预览的外围页面，包含配置候选，不等于资料库当前实际显示数量。\n\n## Lucide 名称与调用位置\n\n| 名称 | 位置（含配置候选） |\n|---|---|\n';
for(const i of valid)md+='| `'+i.name+'` | '+i.occurrences.map(o=>'`'+o.file+':'+o.line+'`'+(o.kind==='icon-config'?'（配置）':'')).join('、')+' |\n';
md+='\n## 未确认名称\n\n';
for(const i of manifest.icons.filter(x=>x.source!=='lucide'))md+='- `'+i.name+'`：'+i.occurrences.map(o=>'`'+o.file+':'+o.line+'`').join('、')+'\n';
md+='\n## 批量替换约定\n\n1. 读取 ICON_SOURCES.json，筛选 icons[].source == "lucide"，按 occurrences 精确定位；行号仅作快照，编辑前校验当前 AST。\n2. 用另一 Lucide 名称替换时，修改 name / icon 字段，并确认新名在离线表中。不要替换普通文案、文件路径或无关同名字符串。\n3. 替换成本地 SVG 时，将调用改为 mask/src（生产按仓库 SVG 规范用 ?react），或调整上游数据结构及消费组件；仅把 name 改成文件路径无效。\n4. 动态 name 表达式需同步修改提供数据的配置；只改 JSX 不能覆盖全部情况。\n5. 本地资源按路径映射替换，保留原有主题和多彩图稿用途。修改后重新生成清单、构建预览并验证状态。\n\n机器清单还包含所有扫描到的 Icon mask/src 表达式和动态位置，便于逐项审核。\n';
fs.writeFileSync(path.join(root,'ICON_SOURCES.md'),md);
console.log(`${valid.length} Lucide names, ${records.length} references; catalog written.`);
