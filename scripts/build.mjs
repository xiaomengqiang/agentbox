#!/usr/bin/env node
// Shared zero-dependency bundler. Component and business entries import the
// same component sources and reference one assets/ directory. Outputs live
// in dist/; relative imports, JSX, theme tokens and Lucide nodes are bundled.
// Usage: node agentbox/scripts/build.mjs

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { extname, resolve, dirname } from "node:path";

// Both targets resolve imports from the same project, and emit into dist/.
const args = process.argv.slice(2);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const gallery = args.includes("--gallery");
const ENTRY = resolve(ROOT, gallery ? "components/preview/index.jsx" : "business/preview/index.jsx");
const OUT = resolve(ROOT, gallery ? "dist/components.html" : "dist/business.html");
const STYLE_DIR = resolve(ROOT, "assets/styles");
const STYLE_FILES = ["base.css", "light.css", "theme.css", "dark.css", "glass.css"].map((f) => resolve(STYLE_DIR, f));
const LUCIDE_JSON = resolve(ROOT, "assets/vendor/lucide-icon-nodes.json");
const ICONS_MODULE = "components/base/Icon/index.jsx";
await mkdir(resolve(ROOT, "dist"), { recursive: true });

// Matches: import [Def,] [Def2] [{ named, names }] from "source";
const IMPORT_RE = /^[ \t]*import\s+(?:(\w+)\s*,\s*)?(?:(\w+)\s+)?(?:\{([^}]*)\})?\s*from\s*["']([^"']+)["'];?[ \t]*$/gm;
// Matches: import "source";  (side-effect, used for CSS)
const SIDE_EFFECT_RE = /^[ \t]*import\s*["']([^"']+)["'];?[ \t]*$/gm;

// Icon usage patterns scanned across all module sources:
const ICON_SCAN_PATTERNS = [
  /\bname=["']([a-z0-9-]+)["']/g,                 // <Icon name="chevron-down" (any tag, any order)
  /\bicon[a-z]*\s*[:=]\s*["']([a-z0-9-]+)["']/g, // icon: "grid" data fields / icon="x" attrs
];
// Dynamic name expressions — extract every string literal inside: name={a ? "x" : "y"}
const NAME_EXPR_RE = /\bname=\{([^}]*)\}/g;
const STRING_LIT_RE = /["']([a-z0-9-]+)["']/g;

function splitNames(named) {
  return (named || "").split(",").map((s) => s.trim()).filter(Boolean);
}

function camelToKebab(s) {
  return s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

const modules = [];   // in topological order (dependencies first)
const loaded = new Set();
const cssFiles = [];  // in dependency order
let entryDefault = null;
const iconRefs = new Map(); // kebab-name -> Set of "file (usage)" for error reporting

function recordIconRef(rawName, label) {
  const kebab = camelToKebab(rawName);
  if (!iconRefs.has(kebab)) iconRefs.set(kebab, new Set());
  iconRefs.get(kebab).add(`${label} ("${rawName}")`);
}

function scanIconUsage(code, label) {
  for (const re of ICON_SCAN_PATTERNS) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(code)) !== null) recordIconRef(m[1], label);
  }
  NAME_EXPR_RE.lastIndex = 0;
  let em;
  while ((em = NAME_EXPR_RE.exec(code)) !== null) {
    STRING_LIT_RE.lastIndex = 0;
    let lm;
    while ((lm = STRING_LIT_RE.exec(em[1])) !== null) recordIconRef(lm[1], label);
  }
}

async function loadModule(filePath) {
  filePath = resolve(filePath);
  if (loaded.has(filePath)) return;
  loaded.add(filePath);

  const raw = await readFile(filePath, "utf8");
  const deps = [];
  const reactNames = new Set();
  const bundleNames = [];
  let code = raw;

  code = code.replace(IMPORT_RE, (_match, def1, def2, named, source) => {
    const def = def1 || def2;
    if (source === "react") {
      splitNames(named).forEach((n) => reactNames.add(n));
      return "";
    }
    if (source === "react-dom" || source === "react-dom/client") {
      return "";
    }
    deps.push(resolve(dirname(filePath), source));
    if (def) bundleNames.push(def);
    splitNames(named).forEach((n) => bundleNames.push(n));
    return "";
  });

  code = code.replace(SIDE_EFFECT_RE, (_match, source) => {
    const dep = resolve(dirname(filePath), source);
    deps.push(dep);
    if (extname(dep) === ".css" && !cssFiles.includes(dep)) cssFiles.push(dep);
    return "";
  });

  // Load dependencies first so the concatenation order is valid.
  for (const dep of deps) {
    if (extname(dep) === ".css") continue;
    await loadModule(dep);
  }

  const exported = [];
  const defaultFn = code.match(/^[ \t]*export\s+default\s+function\s+(\w+)/m);
  if (defaultFn) {
    code = code.replace(/^[ \t]*export\s+default\s+function\s+\w+/m, (m) => m.replace(/^[ \t]*export\s+default\s+/, ""));
    exported.push(defaultFn[1]);
    if (filePath === ENTRY) entryDefault = defaultFn[1];
  } else if (/^[ \t]*export\s+default\b/m.test(code)) {
    throw new Error(`${filePath}: "export default" must be a named function declaration (export default function Name)`);
  }
  code = code.replace(/^[ \t]*export\s+function\s+(\w+)/gm, (_m, name) => {
    exported.push(name);
    return `function ${name}`;
  });
  code = code.replace(/^[ \t]*export\s+const\s+(\w+)/gm, (_m, name) => {
    exported.push(name);
    return `const ${name}`;
  });
  code = code.replace(/^[ \t]*export\s+let\s+(\w+)/gm, (_m, name) => {
    exported.push(name);
    return `let ${name}`;
  });

  scanIconUsage(raw, filePath.slice(ROOT.length + 1).replace(/\\/g, "/"));

  modules.push({
    label: filePath.slice(ROOT.length + 1).replace(/\\/g, "/"),
    reactNames: [...reactNames],
    bundleNames: [...new Set(bundleNames)],
    code: code.trim(),
    exported,
    prelude: "",
  });
}

function wrapModule(mod) {
  const lines = [`/* ===== ${mod.label} ===== */`, "(function () {"];
  if (mod.prelude) lines.push(mod.prelude);
  if (mod.reactNames.length) lines.push(`  const { ${mod.reactNames.join(", ")} } = React;`);
  if (mod.bundleNames.length) lines.push(`  const { ${mod.bundleNames.join(", ")} } = __export;`);
  lines.push(mod.code);
  if (mod.exported.length) lines.push(`  Object.assign(__export, { ${mod.exported.join(", ")} });`);
  lines.push("})();");
  return lines.join("\n");
}

await loadModule(ENTRY);

// Inline the canonical outlined assets for business-level stroke styling.
const uploadFileIcon = modules.find((m) => m.label === "business/library/components/Upload/FileIcon.jsx");
if (uploadFileIcon) {
  const folder = resolve(ROOT, "assets/icons/file-type/outlined");
  const entries = await Promise.all((await readdir(folder)).filter((name) => name.endsWith(".svg")).sort()
    .map(async (name) => [name, await readFile(resolve(folder, name), "utf8")]));
  uploadFileIcon.prelude = `const UPLOAD_FILE_SVGS = ${JSON.stringify(Object.fromEntries(entries))};`;
}

if (!entryDefault) {
  throw new Error("demo.jsx must have: export default function Demo()");
}

// --- Lucide icon extraction & validation ---
const lucideRaw = JSON.parse(await readFile(LUCIDE_JSON, "utf8"));
const iconTableEntries = [];
const nonLucideNames = [];
for (const [kebab, usages] of [...iconRefs.entries()].sort()) {
  const nodes = lucideRaw[kebab];
  if (!nodes) {
    nonLucideNames.push(`  ${kebab}  <- used in ${[...usages].join(", ")}`);
    continue;
  }
  iconTableEntries.push(`${JSON.stringify(kebab)}: ${JSON.stringify(nodes)}`);
}
if (nonLucideNames.length) {
  console.log("WARN  Icon names not found in Lucide:");
  console.log(nonLucideNames.join("\n"));
  console.log("Keep them only if the user explicitly requested these names; otherwise pick valid names from https://lucide.dev/icons");
}
const lucidePrelude = iconTableEntries.length
  ? `  const LUCIDE = {\n    ${iconTableEntries.join(",\n    ")},\n  };`
  : "  const LUCIDE = {};";
const iconsMod = modules.find((m) => m.label === ICONS_MODULE);
if (iconsMod) iconsMod.prelude = lucidePrelude;

// --- CSS collection: style tokens (base/light/theme/dark) + component css ---
function rewriteCssUrls(css) {
  return css.replace(/url\((\s*)(["']?)\.\.\/(font|fonts|library|vendor|icons)\//g,
    (_, space, quote, folder) => `url(${space}${quote}../assets/${folder === "font" ? "fonts" : folder === "library" ? "vendor" : folder}/`);
}

const cssParts = [];
for (const f of STYLE_FILES) cssParts.push(rewriteCssUrls(await readFile(f, "utf8")));
for (const css of cssFiles) cssParts.push(await readFile(css, "utf8"));

// --- CSS lint: validate component css against the defined token set ---
function extractDefinedVars(css) {
  const names = new Set();
  const re = /(--[a-zA-Z0-9-]+)\s*:/g;
  let m;
  while ((m = re.exec(css)) !== null) names.add(m[1]);
  return names;
}

const definedVars = new Set(['--tree-row-bg-inset', '--tree-guide-left', '--text-link']);
for (const f of STYLE_FILES) extractDefinedVars(await readFile(f, "utf8")).forEach((n) => definedVars.add(n));
for (const css of cssFiles) extractDefinedVars(await readFile(css, "utf8")).forEach((n) => definedVars.add(n));

const cssLintErrors = [];
const cssLintWarnings = [];
for (const css of cssFiles) {
  const label = css.slice(ROOT.length + 1).replace(/\\/g, "/");
  const content = await readFile(css, "utf8");
  content.split("\n").forEach((line, idx) => {
    const at = `${label}:${idx + 1}`;
    const bare = line.replace(/\/\*.*?\*\//g, "");
    if (/^\s*(:root|\.dark)\s*\{/.test(bare)) {
      cssLintErrors.push(`${at}: component CSS must NOT define :root or .dark blocks`);
    }
    let vm;
    const varRe = /var\((--[a-zA-Z0-9-]+)/g;
    while ((vm = varRe.exec(bare)) !== null) {
      if (!definedVars.has(vm[1])) cssLintErrors.push(`${at}: unknown token var(${vm[1]})`);
    }
    if (/#[0-9a-fA-F]{3,8}\b/.test(bare)) {
      cssLintWarnings.push(`${at}: hardcoded hex color — prefer theme-layer tokens (intentional values are fine)`);
    }
  });
}
if (cssLintErrors.length) {
  console.error("FAIL  CSS lint errors:");
  for (const e of cssLintErrors) console.error(`  ${e}`);
  console.error("Fix :root/.dark blocks or unknown tokens — see references/design_system.md.");
  process.exit(1);
}
if (cssLintWarnings.length) {
  console.log("WARN  hardcoded hex colors (fine if intentional, prefer tokens otherwise):");
  for (const w of cssLintWarnings) console.log(`  ${w}`);
}

const jsBody = modules.map(wrapModule).join("\n\n");
const script = [
  "var __export = {};",
  jsBody,
  "/* ===== render ===== */",
  "const root = ReactDOM.createRoot(document.getElementById(\"root\"));",
  `root.render(React.createElement(__export.${entryDefault}));`,
].join("\n");

if (script.includes("</script>")) {
  throw new Error("Module code contains </script>, cannot inline into HTML");
}

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Agentbox Components</title>
<script src="../assets/vendor/react.production.min.js"></script>
<script src="../assets/vendor/react-dom.production.min.js"></script>
<script src="../assets/vendor/babel.min.js"></script>
<style>
${cssParts.join("\n\n")}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <filter id="glass-xs">
      <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" result="noise"/>
      <feGaussianBlur in="noise" stdDeviation="3" result="smooth"/>
      <feDisplacementMap in="SourceGraphic" in2="smooth" scale="8" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="glass-sm">
      <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" result="noise"/>
      <feGaussianBlur in="noise" stdDeviation="3" result="smooth"/>
      <feDisplacementMap in="SourceGraphic" in2="smooth" scale="15" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="glass-md">
      <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" result="noise"/>
      <feGaussianBlur in="noise" stdDeviation="3" result="smooth"/>
      <feDisplacementMap in="SourceGraphic" in2="smooth" scale="25" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="glass-lg">
      <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" result="noise"/>
      <feGaussianBlur in="noise" stdDeviation="3" result="smooth"/>
      <feDisplacementMap in="SourceGraphic" in2="smooth" scale="35" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="glass-xl">
      <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="2" result="noise"/>
      <feGaussianBlur in="noise" stdDeviation="3" result="smooth"/>
      <feDisplacementMap in="SourceGraphic" in2="smooth" scale="50" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
</svg>
<div id="root">Loading...</div>
<script type="text/babel" data-presets="react">
${script}
</script>
</body>
</html>
`;

await writeFile(OUT, html, "utf8");
console.log(`OK  ${OUT}`);
console.log(`    modules (${modules.length}): ${modules.map((m) => m.label).join(", ")}`);
console.log(`    css     (${cssFiles.length + STYLE_FILES.length}): style/(base,light,theme,dark,glass) + ${cssFiles.map((c) => c.slice(ROOT.length + 1).replace(/\\/g, "/")).join(", ")}`);
console.log(`    icons   (${iconTableEntries.length}): ${[...iconRefs.keys()].sort().join(", ") || "none"}`);
console.log(`    entry   : __export.${entryDefault}`);

// Both entries share one component and asset tree; keep their CSS bundles separate.
if (!gallery) {
  const result = spawnSync(process.execPath, [fileURLToPath(import.meta.url), "--dir", ROOT, "--gallery"], { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status || 1);
}
