const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const babel = require(path.join(root, 'assets/vendor/babel.min.js'));
let html = fs.readFileSync(path.join(root, 'dist/business.html'), 'utf8');
html = html.replace(/<script type="text\/babel"[^>]*>([\s\S]*?)<\/script>/g, (_, code) => {
  const js = babel.transform(code, { presets: ['react'], compact: false }).code;
  new vm.Script(js);
  return '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>';
});
html = html.replace(/<script src="\.\.\/assets\/vendor\/([^"]+)"><\/script>/g, (_, name) => name === 'babel.min.js' ? '' : '<script>' + fs.readFileSync(path.join(root, 'assets/vendor', name), 'utf8').replace(/<\/script/gi, '<\\/script') + '</script>');
if (/<script[^>]+src=|type="text\/babel"/.test(html)) throw Error('Unresolved runtime');
process.stdout.write(html);
