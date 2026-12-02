"""Update the linked single-agent preview; optionally export a portable snapshot."""
import argparse
from pathlib import Path
import base64
import mimetypes
import re
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--standalone', action='store_true', help='Export a separate portable snapshot instead of the linked preview')
args = parser.parse_args()

root = Path(__file__).resolve().parents[1]
preview = root / 'dist'
# Always build from the shared source; never export a stale or hand-edited copy.
subprocess.run(['node', str(root / 'scripts/build.mjs')], check=True, stdout=subprocess.DEVNULL)
if not args.standalone:
    output = root.parent / 'deliveries' / 'single-agent-completed.html'
    output.parent.mkdir(exist_ok=True)
    output.write_text("""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>单 Agent · 已完成</title>
<style>html,body{margin:0;width:100%;height:100%;overflow:hidden}iframe{display:block;width:100%;height:100%;border:0}</style>
</head>
<body>
<iframe id="workspace-preview" title="单 Agent 已完成预览" src="../agentbox/dist/business.html?frame=single-completed"></iframe>
<script>
const preview = new URL('../agentbox/dist/business.html', window.location.href);
preview.search = window.location.search;
preview.searchParams.set('frame', 'single-completed');
preview.searchParams.set('_refresh', Date.now().toString());
document.getElementById('workspace-preview').src = preview.href;
</script>
</body>
</html>
""", encoding='utf-8')
    print(f'Updated linked preview: {output}')
    raise SystemExit(0)

page = subprocess.check_output(['node', str(root / 'scripts/compile-standalone.cjs')], text=True)
# Supply only preview configuration; component code remains identical to the project.
page = page.replace('<head>', '<head><meta name="agentbox-preview-frame" content="single-completed">', 1)
embedded = {}
def embed(match):
    value = match.group(0)
    local = preview / value.removeprefix('./')
    if not local.is_file():
        return value
    if value not in embedded:
        mime = mimetypes.guess_type(local.name)[0] or 'application/octet-stream'
        embedded[value] = 'data:' + mime + ';base64,' + base64.b64encode(local.read_bytes()).decode()
    return embedded[value]
# Inline local images, fonts, and other literal resource paths, including CSS URLs.
page = re.sub(r'(?:\.\./|\./)?(?:assets|views|视觉素材)/[^\s\x22\x27<>`)]+\.(?:svg|png|webp|jpg|jpeg|gif|woff2?|ttf|otf|mp4)', embed, page)
page = re.sub(r'<title>.*?</title>', '<title>单 Agent · 已完成</title>', page)
assert '<meta name="agentbox-preview-frame" content="single-completed">' in page
assert 'const canvasWidth = 1920;' in page and 'const canvasHeight = 1080;' in page
output = root.parent / 'deliveries' / 'single-agent-completed-standalone.html'
output.parent.mkdir(exist_ok=True)
output.write_text(page)
print(f'Exported {output}; embedded {len(embedded)} local resources; {output.stat().st_size:,} bytes')
