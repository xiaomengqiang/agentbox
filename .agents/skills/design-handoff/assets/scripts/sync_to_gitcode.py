#!/usr/bin/env python3
"""Python 3.9+, standard library. Dry-run by default; never commits or pushes."""
import argparse, hashlib, json, shutil, subprocess, sys, datetime
from pathlib import Path, PurePosixPath

BASE = Path(__file__).resolve().parents[1]
def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest() if p.is_file() else None

def confined(root, name):
    rel = PurePosixPath(name)
    if rel.is_absolute() or '..' in rel.parts or '\\' in name:
        raise ValueError('Unsafe mapping path: ' + name)
    p = root.joinpath(*rel.parts)
    if not p.resolve().is_relative_to(root.resolve()):
        raise ValueError('Path escapes root: ' + name)
    for ancestor in [p, *p.parents]:
        if ancestor == root: break
        if ancestor.is_symlink(): raise ValueError('Symlink not allowed: ' + str(ancestor))
    return p

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--repo', required=True, help='MindAgent-Client repository root')
    ap.add_argument('--apply', action='store_true', help='Write files; otherwise dry-run')
    ap.add_argument('--include-shared', action='store_true', help='After interface review, include mapped atom components and tokens')
    args = ap.parse_args()
    repo = Path(args.repo).expanduser().resolve()
    top = Path(subprocess.check_output(['git','-C',str(repo),'rev-parse','--show-toplevel'],text=True).strip()).resolve()
    if top != repo or not (repo/'web/frontend/design/atom-components').is_dir():
        raise ValueError('--repo must be the repository root containing web/frontend/design/atom-components')
    manifest = json.loads((BASE/'PATH_MAPPING.json').read_text())
    key = hashlib.sha256(str(repo).encode()).hexdigest()[:16]
    statefile = BASE/'.sync-state'/f'{key}.json'
    state = json.loads(statefile.read_text()) if statefile.exists() else {}
    changes=[]; conflicts=[]; destinations=set()
    for entry in manifest['entries']:
        if entry['mode']=='shared-review' and not args.include_shared: continue
        source=confined(BASE,entry['source']); target=confined(repo,entry['target'])
        if not entry['target'].startswith('web/frontend/design/'):
            raise ValueError('Target outside design: '+entry['target'])
        if entry['target'] in destinations: raise ValueError('Duplicate target: '+entry['target'])
        destinations.add(entry['target'])
        if not source.is_file(): raise ValueError('Missing mapped file: '+entry['source'])
        if target.exists() and not target.is_file(): raise ValueError('Target is not a file: '+str(target))
        current=digest(target); desired=digest(source)
        if current==desired: continue
        expected=state.get(entry['target'],entry['baseline_sha256'])
        if current is not None and current!=expected:
            conflicts.append(entry['target']); continue
        changes.append((entry,source,target,desired,current))
    for entry,_,_,_,old in changes:
        print(('UPDATE ' if old else 'ADD    ')+entry['target'])
    if conflicts:
        print('\nCONFLICT: no files written. Merge target changes into package sources, or make target identical to the reviewed source, then rerun.',file=sys.stderr)
        for target in conflicts: print(target,file=sys.stderr)
        return 2
    print(f'\n{len(changes)} change(s); '+('APPLY' if args.apply else 'DRY RUN (add --apply to write)'))
    if not args.apply or not changes: return 0
    stamp=datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')
    backup=BASE/'.sync-backups'/key/stamp
    # Preflight all conflicts above before any mutation. Keep backups of changed existing files.
    for entry,source,target,desired,old in changes:
        if old:
            save=backup/entry['target']; save.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(target,save)
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(source,target)
        state[entry['target']]=desired
    statefile.parent.mkdir(parents=True,exist_ok=True)
    statefile.write_text(json.dumps(state,indent=2)+'\n')
    report=BASE/'LAST_SYNC.json'
    report.write_text(json.dumps({'repository':str(repo),'changed':[e['target'] for e,*_ in changes],'backup':str(backup)},ensure_ascii=False,indent=2)+'\n')
    print('Written. Review git diff before committing. No git add/commit/push was run.')
    print('Changed paths: '+str(report))
    return 0

if __name__=='__main__':
    try: sys.exit(main())
    except (ValueError,OSError,subprocess.CalledProcessError) as exc:
        print('ERROR: '+str(exc),file=sys.stderr); sys.exit(1)
