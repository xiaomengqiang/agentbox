#!/usr/bin/env python3
"""Build a portable design handoff ZIP from current project sources. Python 3.9+, Node.js."""
import argparse,hashlib,json,re,shutil,subprocess,tempfile,zipfile
from pathlib import Path

HERE=Path(__file__).resolve().parent
PROJECT=HERE.parents[3]
DESIGN='web/frontend/design'

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest() if p.is_file() else None

def inside(root,relative):
    p=Path(relative)
    if p.is_absolute() or '..' in p.parts: raise ValueError('Expected safe relative path: '+str(relative))
    result=root/p
    if not result.resolve().is_relative_to(root.resolve()): raise ValueError('Path escapes project: '+str(relative))
    return result

def run(args,cwd,log):
    proc=subprocess.run(args,cwd=cwd,text=True,capture_output=True)
    log.append({'command':args,'exit_code':proc.returncode,'output':proc.stdout+proc.stderr})
    if proc.returncode: raise RuntimeError(proc.stdout+proc.stderr)

def package(project,config,repo,output,playwright=None):
    cfg=json.loads(config.read_text()); ident=cfg['id']
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]*',ident): raise ValueError('id must be lowercase kebab-case')
    source=inside(project,cfg['scaffold'])
    if not inside(source,cfg['page']).is_file(): raise ValueError('Configured page does not exist')
    if not (repo/DESIGN/'atom-components').is_dir(): raise ValueError('repo must contain '+DESIGN+'/atom-components')
    if output.name != f'{ident}-handoff': raise ValueError('Output folder must be named '+ident+'-handoff')
    if output.is_symlink() or (output.exists() and not output.is_dir()):
        raise ValueError('Output must be a regular directory')
    if output.exists():
        marker=output/'PATH_MAPPING.json'
        if not marker.is_file(): raise ValueError('Refusing to replace a directory without a handoff manifest')
        old=json.loads(marker.read_text())
        expected=f'{DESIGN}/{ident}-handoff/'
        if not any(e.get('target','').startswith(expected) for e in old.get('entries',[])):
            raise ValueError('Existing output belongs to a different handoff')
    zip_output=output.parent/f'{ident}-handoff.zip'
    if zip_output.is_symlink() or (zip_output.exists() and not zip_output.is_file()):
        raise ValueError('ZIP target must be a regular file')
    # A build must never copy itself recursively or publish inside its inputs.
    if output.resolve().is_relative_to(project.resolve()): raise ValueError('Output must be outside the source project')
    output.parent.mkdir(parents=True,exist_ok=True)
    logs=[]
    with tempfile.TemporaryDirectory(prefix='handoff-build-',dir=output.parent) as temp:
        stage=Path(temp)/(ident+'-handoff'); stage.mkdir()
        ignore=shutil.ignore_patterns('.DS_Store','node_modules','.git','__pycache__','.sync-state','.sync-backups','LAST_SYNC.json')
        # Ship the separated source trees and one shared resource directory.
        for folder in ['components','business','assets','scripts']:
            shutil.copytree(project/folder,stage/folder,ignore=ignore)
        avatar_assets=Path('视觉素材/client-小鸟更新')
        shutil.copytree(project/avatar_assets,stage/avatar_assets,ignore=ignore)
        subagent_avatar=Path('视觉素材/蜂群头像/subagent-avatar.png')
        (stage/subagent_avatar).parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(project/subagent_avatar,stage/subagent_avatar)
        shutil.copytree(HERE.parent/'assets/scripts',stage/'scripts',dirs_exist_ok=True)
        # The project scanner is maintained at the project root; prefer its latest implementation.
        scanner=project/'scripts/catalog-icons.cjs'
        if scanner.is_file(): shutil.copy2(scanner,stage/'scripts/catalog-icons.cjs')
        query=json.dumps(cfg.get('query',{}),ensure_ascii=False).replace('<','\\u003c')
        (stage/'index.html').write_text('<!doctype html><meta charset="utf-8"><title>Design preview</title><script>const u=new URL("./dist/business.html",location.href);for(const [k,v] of Object.entries('+query+'))u.searchParams.set(k,v);location.replace(u.href);</script><a href="dist/business.html">打开预览</a>\n')
        run(['node','scripts/build.mjs'],stage,logs)
        run(['node','scripts/finalize_preview.cjs'],stage,logs)
        run(['node','scripts/catalog-icons.cjs'],stage,logs)
        run(['python3','scripts/test_sync.py'],stage,logs)
        entries=[]; destinations=set()
        def add(p,target,mode):
            if target in destinations: raise ValueError('Duplicate destination '+target)
            destinations.add(target); baseline=sha(repo/target); current=sha(p)
            e=dict(source=p.relative_to(stage).as_posix(),target=target,mode=mode,source_sha256=current,baseline_sha256=baseline,comparison='new' if baseline is None else 'identical' if current==baseline else 'different')
            if mode=='icon':e['icon_source']='local-asset'
            entries.append(e)
        def tree(folder,dest,mode):
            if folder.exists():
                for p in sorted(folder.rglob('*')):
                    if p.is_file():add(p,dest+'/'+p.relative_to(folder).as_posix(),mode)
        prefix=DESIGN+'/'+ident+'-handoff'
        tree(stage/'assets/icons',DESIGN+'/icon','icon')
        tree(stage/'components/base',DESIGN+'/atom-components','shared-review')
        tree(stage/'assets/styles',DESIGN+'/token','shared-review')
        icons=[e for e in entries if e['mode']=='icon']
        (stage/'ICON_MAPPING.md').write_text('# 本地资源图标映射\n\n本表来源均为 local-asset；原始绘制来源未核实，不按文件名认定为 Lucide。Lucide 名称、动态引用和配置候选见 ICON_SOURCES.md / JSON。comparison 只比较打包时本地仓库。\n\n| 包内路径 | 仓库路径 | 比较 |\n|---|---|---|\n'+''.join(f"| `{e['source']}` | `{e['target']}` | {e['comparison']} |\n" for e in icons))
        (stage/'AI_HANDOFF.md').write_text(f'''# {cfg['title']}接入说明

阅读目标仓库 AGENTS.md，再读 PATH_MAPPING.json、ICON_MAPPING.md 和 ICON_SOURCES.json。

页面源：{cfg['scaffold']}/{cfg['page']}。components、business、assets 和 dist 包含外围依赖，不能把其中每个页面都当成本次业务接入范围。

优先复用 {DESIGN}/atom-components/<Name>/index.jsx，没有 components 中间层。检查 default/named 导出、props、类型声明及导出索引；不直接覆盖整个组件库。预览 Icon 依赖构建器注入的 LUCIDE，生产使用仓库现有图标能力。

主题映射到 {DESIGN}/token，遵守仓库语义颜色及 SVG 规则。单色主题 SVG 按仓库要求使用 currentColor 和 ?react；多彩图稿保留原色。预览中的资源字符串不是生产 URL，需转换为相对 import、显式图标字典或 Vite 资源引用，动态字符串需单独检查。

Lucide 清单包含配置候选，不等于当前屏幕实际使用数量。mask > src > name；不要对普通字符串全局替换。localAssets.js 为预览生成资源表，不是生产资源唯一来源。

生产页面目标：{cfg.get('production_page_target') or '尚未确认；按实际业务结构确定，禁止猜测目录并覆盖'}。同步脚本只放置设计资料，不接路由、接口或重写 import。预览画布及 demo 壳不直接作为生产响应式页面。

{cfg.get('notes','')}

完成实际业务适配和项目 build/test 后再提交；不得把预览构建通过当成生产功能验证通过。
''')
        (stage/'README.md').write_text(f'''# {cfg['title']}开发交付包

完整解压后，用桌面浏览器打开 index.html。运行库已内嵌，但图片和字体仍依赖包内目录；不需要 npm、服务器或网络。请勿只发送单个 HTML。实际浏览器验证状态见 VALIDATION.json；未运行则不能声称已验证离线显示。

## 修改与同步

```sh
node scripts/build.mjs
node scripts/finalize_preview.cjs
node scripts/catalog-icons.cjs
python3 scripts/sync_to_gitcode.py --repo "/path/to/MindAgent-Client"
python3 scripts/sync_to_gitcode.py --repo "/path/to/MindAgent-Client" --apply
```

脚本默认预演，按逐文件映射放到 {prefix} 和 {DESIGN}/icon；原子组件/token 需审核后显式 --include-shared。冲突整批停止，不删除文件，不自动 add/commit/push。备份及同步状态在包内 .sync-backups / .sync-state。新增文件须补 PATH_MAPPING.json，删除/重命名需人工处理。

ICON_SOURCES.md / JSON 标明 Lucide、资源、动态表达式与未知名称；ICON_MAPPING.md 标明资源落盘路径。源哈希是交付快照，baseline 哈希仅用于冲突判断，勿改哈希绕过冲突。

## GitCode 提交

同步后在仓库运行 git status 和 git diff，按 LAST_SYNC.json 逐文件审核并 git add；检查 git diff --cached，完成业务测试，再 git commit。确认 git remote -v 指向团队 GitCode 仓库，在功能分支运行 git push -u origin HEAD。推送的是提交，文件夹由映射决定。

## 当前范围与限制

{cfg.get('notes','详见 AI_HANDOFF.md。')}

构建日志保留在 BUILD_LOG.json。图标名和颜色警告需在生产接入时审核。本包不声称所有业务行为已经验证。
''')
        (stage/'PATH_MAPPING.md').write_text(f'# 路径映射\n\n目标相对 MindAgent-Client 根目录。源码与预览 → {prefix}；共享图标 → {DESIGN}/icon；页面局部资源 → icon/{cfg.get("icon_namespace",ident)}；组件 → atom-components，主题 → token（后两项默认仅参考）。精确映射以 PATH_MAPPING.json 为准。预览副本和共享资源可能来自同一源文件，修改共享目标后需合并，避免分叉。\n')
        (stage/'BUILD_LOG.json').write_text(json.dumps(logs,ensure_ascii=False,indent=2)+'\n')
        validation={'build':'passed','jsx_compile':'passed','sync_tests':'passed','browser':'not_run','scope':'No production integration or full interaction coverage claimed'}
        if playwright:
            run(['node',str(HERE/'verify-preview.cjs'),str(playwright),str(stage/'index.html'),cfg.get('expected_text','')],stage,logs)
            validation['browser']=json.loads(logs[-1]['output'])
        (stage/'VALIDATION.json').write_text(json.dumps(validation,ensure_ascii=False,indent=2)+'\n')
        (stage/'HANDOFF_CONFIG.json').write_text(json.dumps(cfg,ensure_ascii=False,indent=2)+'\n')
        for p in sorted(stage.rglob('*')):
            if p.is_file():add(p,prefix+'/'+p.relative_to(stage).as_posix(),'preview')
        entries.append(dict(source='PATH_MAPPING.json',target=prefix+'/PATH_MAPPING.json',mode='preview',source_sha256=None,baseline_sha256=sha(repo/prefix/'PATH_MAPPING.json'),comparison='generated'))
        manifest=dict(version=1,repository_root='MindAgent-Client',design_root=DESIGN,production_page_target=cfg.get('production_page_target'),icon_sources_catalog='ICON_SOURCES.json',entries=entries)
        (stage/'PATH_MAPPING.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
        for e in entries:
            assert (stage/e['source']).is_file()
        files=sorted(p for p in stage.rglob('*') if p.is_file())
        (stage/'SHA256SUMS.txt').write_text(''.join(sha(p)+'  '+p.relative_to(stage).as_posix()+'\n' for p in files))
        archive=Path(temp)/'handoff.zip'
        with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
            for p in sorted(stage.rglob('*')):
                if p.is_file():z.write(p,stage.name+'/'+p.relative_to(stage).as_posix())
        with zipfile.ZipFile(archive) as z:
            assert z.testzip() is None
            for p in stage.rglob('*'):
                if p.is_file():assert z.read(stage.name+'/'+p.relative_to(stage).as_posix())==p.read_bytes()
        if playwright:
            extracted=Path(temp)/'verify-extracted'
            with zipfile.ZipFile(archive) as z:z.extractall(extracted)
            run(['node',str(HERE/'verify-preview.cjs'),str(playwright),str(extracted/stage.name/'index.html'),cfg.get('expected_text','')],extracted,logs)
        # Keep the previous folder until the new folder and ZIP have both been published.
        backup=Path(temp)/'previous-folder'
        had_previous=output.exists()
        if had_previous: output.rename(backup)
        try:
            stage.rename(output)
            archive.replace(zip_output)
        except OSError:
            if output.exists(): shutil.rmtree(output)
            if had_previous: backup.rename(output)
            raise
    print(json.dumps({'folder':str(output),'zip':str(zip_output),'mappings':len(entries),'icons':len(icons),'browser':'passed (folder and extracted ZIP)' if playwright else 'not_run'},ensure_ascii=False,indent=2))

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--project',type=Path,default=PROJECT)
    ap.add_argument('--config',type=Path,required=True)
    ap.add_argument('--repo',type=Path,required=True)
    ap.add_argument('--output',type=Path,help='Fixed output folder named <id>-handoff; replaced after successful validation')
    ap.add_argument('--playwright',type=Path,help='Optional installed Playwright module; verifies folder and extracted ZIP in Chrome with network blocked')
    a=ap.parse_args(); project=a.project.resolve();config=a.config.resolve()
    ident=json.loads(config.read_text())['id']
    output=(a.output or project.parent/'deliveries'/f'{ident}-handoff').resolve()
    try:package(project,config,a.repo.resolve(),output,a.playwright.resolve() if a.playwright else None)
    except (ValueError,RuntimeError,OSError) as exc:ap.exit(1,str(exc)+'\n')
