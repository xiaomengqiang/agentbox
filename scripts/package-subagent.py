"""Build a scoped subagent handoff from current shared project sources."""
from pathlib import Path
import subprocess, json, re, shutil, hashlib, zipfile, tempfile, base64
root=Path(__file__).resolve().parents[1]
workspace=root.parent
config=json.loads((root/'handoff/subagent.json').read_text())
subprocess.run(['python3',str(root/'scripts/export-single-agent.py'),'--standalone'],check=True)
out=workspace/'deliveries/subagent-handoff'
stage=Path(tempfile.mkdtemp(prefix='subagent-',dir=workspace/'deliveries'))
shutil.copy2(workspace/'deliveries/single-agent-completed-standalone.html',stage/'index.html')
assets=stage/'assets'; assets.mkdir()
shutil.copy2(root/'视觉素材/client-小鸟更新/workbench-avatar.png',assets/'workbench-avatar.png')
src=stage/'source';src.mkdir()
session=(root/'business/chat/ChatSession/index.jsx').read_text()
composer=(root/'business/chat/ChatComposer/index.jsx').read_text()
menu=composer[composer.index('export function DropMenu('):composer.index('/* ================= 主组件')]
(src/'DropMenu.jsx').write_text('import { useRef, useState, useLayoutEffect } from "react";\nimport { Icon } from "./Icon/index.jsx";\n'+menu)
start=session.index('          <div className="cs-subagents')
end=session.index('\n          </div>',start)+len('\n          </div>')
state='\n'.join(line for line in session.splitlines() if 'useState' in line and ('subagentsOpen' in line or 'selectedSubagent' in line))
(src/'Subagent.source.txt').write_text('// 原文件：business/chat/ChatSession/index.jsx\n// 以下为原样摘录，嵌入现有 React 会话组件；不是独立组件副本。\n'+state+'\n\n'+session[start:end]+'\n')
css=[]
for name in ['ChatComposer','ChatSession']:
 text=(root/f'business/chat/{name}/index.css').read_text()
 for match in re.finditer(r'([^{}]+)\{([^{}]*)\}',text):
  selector=re.sub(r'/\*[\s\S]*?\*/','',match[1]).strip()
  if any(k in selector for k in ['.cc-chip','.cc-menu','.cc-mitem','.cc-chev','.cc-drop-right','.cs-subagents']):
   css.append(selector+' {'+match[2]+'}')
(src/'interaction.css').write_text('\n\n'.join(css))
icons=json.loads((root/'assets/vendor/lucide-icon-nodes.json').read_text())
(src/'lucide-icons.json').write_text(json.dumps({k:icons[k] for k in ['bot','chevron-down','check']},ensure_ascii=False,indent=2))
shutil.copytree(root/'components/base/Icon',src/'Icon')
# The generic Icon renderer's embedded unrelated asset catalog is not needed for this scoped handoff.
connector_data = "data:image/svg+xml;base64," + base64.b64encode((root/"assets/icons/prompt-input/connector.svg").read_bytes()).decode()
(src/"Icon/localAssets.js").write_text("export const LOCAL_ICON_ASSETS = " + json.dumps({"../assets/icons/prompt-input/connector.svg": connector_data}) + ";\n")
for extra in (src/'Icon').iterdir():
 if extra.name not in ['index.jsx','index.css','localAssets.js']: extra.unlink() if extra.is_file() else shutil.rmtree(extra)
(stage/'README.md').write_text('''# 子 Agent 交互交付

双击 index.html 查看完整页面。此 HTML 内嵌运行库、图片和字体，可单独发送；其他页面内容用于呈现交互环境。

## 本次实现范围

- 状态栏「2个子agent」：默认 secondary；展开（active）时图标、文字和箭头为 primary 主文字色（不是品牌蓝）。
- 点击按钮展开，再次点击收起；失焦或 Escape 收起。展开时 caret 垂直翻转朝上，收起后朝下。
- 菜单复用请求权限的 DropMenu，包含两个子 Agent。
- 子 Agent 使用 assets/workbench-avatar.png，32 × 32px。
- 点击条目选中并关闭，再打开显示选中标记。当前仅为演示选择，不包含跳转子会话、执行任务或后端调用。
- 页面固定 1920 × 1080 等比例缩放。

## 原素材与源码

source/Subagent.source.txt：从当前 ChatSession 直接提取的状态和 JSX。
source/DropMenu.jsx：从当前 ChatComposer 直接提取的共享菜单。
source/interaction.css：从上述两处源 CSS 提取的相关规则，顺序保持一致；依赖工程现有主题变量。
source/Icon：现有图标渲染器；Lucide 节点见 source/lucide-icons.json（bot、chevron-down、check）。项目构建器会将节点注入 Icon，接入生产时也可直接使用现有 Lucide 组件。

这些摘录用于定位接入，不是第二套维护源码，也不包含完整可运行 React 工程。原工程仍是唯一修改入口。未确认生产仓库目录，因此未生成猜测的 GitCode 路径映射。

## 验证

构建时 JSX 已编译并通过 JavaScript 语法检查；检查独立 HTML 无外部脚本依赖及 ZIP 字节一致性。此次交付未执行浏览器离线和交互验收；详见 VALIDATION.json。
''')
html=(stage/'index.html').read_text()
assert not re.search(r'<script[^>]+src=|type="text/babel"',html)
assert '2个子agent' in session and re.search(r'iconSize:\s*32', html)
validation={'source':'current project','compiled_syntax':'passed','external_script_dependencies':0,'browser':'not_run','zip_bytes':'passed'}
(stage/'VALIDATION.json').write_text(json.dumps(validation,ensure_ascii=False,indent=2))
shutil.copy2(workspace/'deliveries/../agentbox/handoff/subagent.json',stage/'CONFIG.json')
log=Path('/tmp/subagent-handoff-build.log')
(stage/'BUILD_LOG.json').write_text(json.dumps({'log':log.read_text() if log.exists() else '', 'warnings':'See build log; existing icon-name and color lint warnings may appear.'},ensure_ascii=False,indent=2))
files=sorted(p for p in stage.rglob('*') if p.is_file())
(stage/'SHA256SUMS').write_text('\n'.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+str(p.relative_to(stage)) for p in files)+'\n')
zip_path=workspace/'deliveries/subagent-handoff.zip'
temp_zip=zip_path.with_suffix('.tmp.zip')
with zipfile.ZipFile(temp_zip,'w',zipfile.ZIP_DEFLATED) as z:
 for p in stage.rglob('*'):
  if p.is_file():z.write(p,str(Path('subagent-handoff')/p.relative_to(stage)))
with zipfile.ZipFile(temp_zip) as z:
 for p in stage.rglob('*'):
  if p.is_file():assert z.read(str(Path('subagent-handoff')/p.relative_to(stage)))==p.read_bytes()
if out.exists():shutil.rmtree(out)
stage.rename(out);temp_zip.replace(zip_path)
print(zip_path)
