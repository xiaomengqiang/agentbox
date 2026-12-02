// Compile inline JSX and inline local JS runtimes. Images/fonts stay in the supplied folders.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const file = path.join(root, 'dist/business.html');
const babel = require(path.join(root, 'assets/vendor/babel.min.js'));
let html = fs.readFileSync(file, 'utf8');
html = html.replace(/<script type="text\/babel"[^>]*>([\s\S]*?)<\/script>/g, (_, code) => {
  const js = babel.transform(code, { presets: ['react'], compact: true }).code;
  new vm.Script(js); // Syntax validation of the complete compiled module graph.
  return '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>';
});
html = html.replace(/<script src="\.\.\/assets\/vendor\/([^"]+)"><\/script>/g, (_, name) => {
  if (name === 'babel.min.js') return '';
  return '<script>' + fs.readFileSync(path.join(root, 'assets/vendor', name), 'utf8').replace(/<\/script/gi, '<\\/script') + '</script>';
});
if (/<script[^>]+src=|type="text\/babel"/.test(html)) throw new Error('Unresolved runtime');
fs.writeFileSync(file, html);
console.log('PASS: complete preview JSX compiled; local JS runtimes inlined. Keep asset folders beside HTML.');
