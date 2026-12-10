#!/usr/bin/env node
// Splits SillyTavern's built-in image generation extension into this
// extension's modules. See docs/UPSTREAM-SYNC.md for when and how to run it.
//
// Usage: node tools/split-upstream/split.mjs <upstream-dir> <out-root> [--check]
//   <upstream-dir>  path to public/scripts/extensions/stable-diffusion of a SillyTavern checkout
//   <out-root>      extension root to write into (src/, *.html, style.css)
//
// The output is ordinary source: commit it and edit it freely. To pick up a
// newer upstream, generate from the old and new upstream commits into two
// scratch folders and apply the diff between them to this repository.

import fs from 'node:fs';
import path from 'node:path';
import * as acorn from 'acorn';
import * as config from './config.mjs';

const [upstreamDir, outRoot] = process.argv.slice(2);
if (!upstreamDir || !outRoot) {
    console.error('Usage: node split.mjs <upstream-stable-diffusion-dir> <out-root>');
    process.exit(2);
}

const UPSTREAM_URL_DIR = '/scripts/extensions/stable-diffusion';
// Where this extension is served from; the folder name does not matter for relative paths.
const OWN_URL_DIR = '/scripts/extensions/third-party/EXTENSION';
const HEADER = (rel) => `// Split from SillyTavern ${config.UPSTREAM.commit} (${config.UPSTREAM.branch}) ${config.UPSTREAM.dir}/index.js\n// by tools/split-upstream. Edit freely; see docs/UPSTREAM-SYNC.md.\n`;

// Names that the fork provides itself (src/fork/namespace.js), referenced by JS_REPLACEMENTS.
const FORK_NAMES = { SETTINGS_KEY: 'fork/namespace', EXTENSION_TEMPLATE_PATH: 'fork/namespace' };

const warnings = [];

// ── DOM namespace ───────────────────────────────────────────────────────────

const htmlFiles = fs.readdirSync(upstreamDir).filter(f => f.endsWith('.html'));
const cssText = fs.readFileSync(path.join(upstreamDir, 'style.css'), 'utf8');
const domNames = new Set(config.EXTRA_DOM_NAMES);
const { from: P_FROM, to: P_TO } = config.DOM_PREFIX;
for (const f of htmlFiles) {
    const html = fs.readFileSync(path.join(upstreamDir, f), 'utf8');
    for (const m of html.matchAll(/\bid="([^"]+)"/g)) if (m[1].startsWith(P_FROM)) domNames.add(m[1]);
    for (const m of html.matchAll(/\bclass="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) if (c.startsWith(P_FROM)) domNames.add(c);
}
for (const m of cssText.matchAll(new RegExp(`[.#](${P_FROM}[\\w-]+)`, 'g'))) domNames.add(m[1]);
for (const core of config.CORE_DOM_NAMES) domNames.delete(core);

const domRegex = new RegExp(`(?<![\\w-])(${[...domNames].sort((a, b) => b.length - a.length).join('|')})(?![\\w-])`, 'g');
const renameDom = (text) => text.replace(domRegex, (t) => P_TO + t.slice(P_FROM.length));
// In JS, keep property accesses, unquoted object keys and protected literals: those are data, not DOM names.
const keepInJs = (text, offset, token) => {
    const before = text.slice(Math.max(0, offset - 2), offset);
    const after = text.slice(offset + token.length);
    if (/[\w$)\]?]\.$/.test(before)) return true;
    if (!/[#.'"`]$/.test(before) && /^\s*:/.test(after)) return true;
    return config.PROTECTED_JS_LITERALS.some(lit => text.startsWith(lit, offset - 1) && lit.slice(1, -1) === token);
};
const renameDomJs = (text) => text.replace(domRegex, (t, _g, offset) => (keepInJs(text, offset, t) ? t : P_TO + t.slice(P_FROM.length)));
// Leave data-i18n keys alone: they are lookups into SillyTavern's shared locale files.
const renameDomHtml = (html) => html.split(/(data-i18n="[^"]*")/).map((part, i) => (i % 2 ? part : renameDom(part))).join('');

// ── JS transforms ───────────────────────────────────────────────────────────

let js = fs.readFileSync(path.join(upstreamDir, 'index.js'), 'utf8');
for (const [re, replacement] of config.JS_REPLACEMENTS) {
    const before = js;
    js = js.replace(re, replacement);
    if (before === js) throw new Error(`JS replacement matched nothing: ${re}`);
}
// Report JS uses of DOM names that are not plain selectors, for review.
for (const m of js.matchAll(domRegex)) {
    const prefix = js.slice(Math.max(0, m.index - 1), m.index);
    if (prefix !== '#' && prefix !== '.') {
        const line = js.slice(0, m.index).split('\n').length;
        const verdict = keepInJs(js, m.index, m[0]) ? 'kept' : 'renamed';
        warnings.push(`${verdict} non-selector use at upstream line ${line}: ${js.split('\n')[line - 1].trim()}`);
    }
}
js = renameDomJs(js);

// ── Parse ───────────────────────────────────────────────────────────────────

const ast = acorn.parse(js, { ecmaVersion: 'latest', sourceType: 'module' });

/** local name -> { imported, abs } */
const upstreamImports = new Map();
for (const node of ast.body.filter(n => n.type === 'ImportDeclaration')) {
    const spec = node.source.value;
    const abs = spec.startsWith('/') ? spec : path.posix.resolve(UPSTREAM_URL_DIR, spec);
    for (const s of node.specifiers) {
        if (s.type !== 'ImportSpecifier') throw new Error(`Unsupported import form in upstream: ${js.slice(node.start, node.end)}`);
        upstreamImports.set(s.local.name, { imported: s.imported.name, abs, absolute: spec.startsWith('/') });
    }
}

function declaredNames(node) {
    const d = node.type === 'ExportNamedDeclaration' ? node.declaration : node;
    if (!d) return [];
    if (d.type === 'FunctionDeclaration' || d.type === 'ClassDeclaration') return [d.id.name];
    if (d.type === 'VariableDeclaration') return d.declarations.map(x => x.id.name);
    return [];
}

/** Collect identifier names referenced in a subtree (over-approximation is fine). */
function referencedNames(node, { skipFunctions = false } = {}) {
    const out = new Set();
    (function visit(n, parent, key) {
        if (!n || typeof n.type !== 'string') return;
        if (skipFunctions && n !== node && /Function/.test(n.type)) return;
        if (n.type === 'Identifier') {
            const isProp = (parent?.type === 'MemberExpression' && key === 'property' && !parent.computed)
                || ((parent?.type === 'Property' || parent?.type === 'MethodDefinition' || parent?.type === 'PropertyDefinition') && key === 'key' && !parent.computed && !parent.shorthand)
                || ((parent?.type === 'LabeledStatement' || parent?.type === 'BreakStatement' || parent?.type === 'ContinueStatement') && key === 'label');
            if (!isProp) out.add(n.name);
            return;
        }
        for (const [k, v] of Object.entries(n)) {
            if (k === 'type' || k === 'start' || k === 'end') continue;
            if (Array.isArray(v)) v.forEach(c => visit(c, n, k));
            else if (v && typeof v === 'object') visit(v, n, k);
        }
    })(node, null, null);
    return out;
}

// ── Assign declarations to modules ──────────────────────────────────────────

const explicit = new Map();
for (const [mod, names] of Object.entries(config.MODULES)) for (const n of names) explicit.set(n, mod);

function moduleFor(name) {
    if (explicit.has(name)) return explicit.get(name);
    for (const [token, file] of config.SOURCE_TOKENS) {
        if (new RegExp(`(^|[a-z])${token}(?=[A-Z]|$)`).test(name)) return `sources/${file}`;
    }
    if (/^on[A-Z]/.test(name)) return config.DEFAULT_HANDLER_MODULE;
    return null;
}

const units = []; // { names, mod, text, node }
const owner = new Map(); // name -> module
let prevEnd = 0;
const unmapped = [];
for (const node of ast.body) {
    const text = js.slice(prevEnd, node.end).replace(/^\s*\n/, '');
    prevEnd = node.end;
    if (node.type === 'ImportDeclaration') continue;
    const names = declaredNames(node);
    if (names.length === 0) {
        const stmt = js.slice(node.start, node.end).trim();
        if (config.DROP_STATEMENTS.some(re => re.test(stmt))) continue;
        throw new Error(`Unhandled top-level statement: ${stmt.slice(0, 120)}`);
    }
    const mod = moduleFor(names[0]);
    if (!mod) { unmapped.push(names[0]); continue; }
    names.forEach(n => owner.set(n, mod));
    units.push({ names, mod, text, node });
}
if (unmapped.length) throw new Error(`Unmapped upstream declarations (add them to config.mjs): ${unmapped.join(', ')}`);
for (const [n, m] of explicit) if (!owner.has(n)) warnings.push(`config maps ${n} -> ${m}, but upstream no longer declares it`);

// ── Build modules ───────────────────────────────────────────────────────────

const modules = new Map();
for (const u of units) {
    if (!modules.has(u.mod)) modules.set(u.mod, []);
    modules.get(u.mod).push(u);
}

const usedElsewhere = new Set(config.ALWAYS_EXPORT);
const moduleRefs = new Map();
for (const [mod, list] of modules) {
    const refs = new Set();
    for (const u of list) for (const r of referencedNames(u.node)) refs.add(r);
    moduleRefs.set(mod, refs);
    for (const r of refs) if (owner.has(r) && owner.get(r) !== mod) usedElsewhere.add(r);
}

const relSpec = (fromMod, toAbs) => {
    const fromDir = path.posix.dirname(`${OWN_URL_DIR}/${config.OUT_DIR}/${fromMod}.js`);
    let rel = path.posix.relative(fromDir, toAbs);
    if (!rel.startsWith('.')) rel = `./${rel}`;
    return rel;
};

const written = [];
for (const [mod, list] of modules) {
    const declaredHere = new Set(list.flatMap(u => u.names));
    const refs = moduleRefs.get(mod);
    const imports = new Map(); // spec -> Set of "imported as local" strings
    const add = (spec, entry) => { if (!imports.has(spec)) imports.set(spec, new Set()); imports.get(spec).add(entry); };
    for (const r of [...refs].sort()) {
        if (declaredHere.has(r)) continue;
        if (owner.has(r)) add(relSpec(mod, `${OWN_URL_DIR}/${config.OUT_DIR}/${owner.get(r)}.js`), r);
        else if (FORK_NAMES[r]) add(relSpec(mod, `${OWN_URL_DIR}/${config.OUT_DIR}/${FORK_NAMES[r]}.js`), r);
        else if (upstreamImports.has(r)) {
            const imp = upstreamImports.get(r);
            add(imp.absolute ? imp.abs : relSpec(mod, imp.abs), imp.imported === r ? r : `${imp.imported} as ${r}`);
        }
    }
    const importLines = [...imports.keys()]
        .sort((a, b) => (a.startsWith('./') - b.startsWith('./')) || a.localeCompare(b))
        .map(spec => {
            const names = [...imports.get(spec)].sort();
            return names.length > 3
                ? `import {\n${names.map(n => `    ${n},`).join('\n')}\n} from '${spec}';`
                : `import { ${names.join(', ')} } from '${spec}';`;
        });

    const body = list.map(u => {
        const isExported = u.node.type === 'ExportNamedDeclaration';
        const needsExport = !isExported && u.names.some(n => usedElsewhere.has(n));
        if (!needsExport) return u.text.trimEnd();
        const offset = u.text.length - (u.node.end - u.node.start);
        return (u.text.slice(0, offset) + 'export ' + u.text.slice(offset)).trimEnd();
    }).join('\n\n');

    const file = path.join(outRoot, config.OUT_DIR, `${mod}.js`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `${HEADER(mod)}\n${importLines.join('\n')}\n\n${body}\n`);
    written.push(`${config.OUT_DIR}/${mod}.js (${list.length} declarations)`);

    // Top-level initializers run at import time; a cross-module reference there can hit a TDZ in an import cycle.
    for (const u of list) {
        const d = u.node.type === 'ExportNamedDeclaration' ? u.node.declaration : u.node;
        if (d?.type !== 'VariableDeclaration') continue;
        for (const r of referencedNames(d, { skipFunctions: true })) {
            if (owner.has(r) && owner.get(r) !== mod) warnings.push(`${mod}: top-level ${u.names[0]} uses ${r} from ${owner.get(r)} at load time`);
        }
    }
}

// ── Templates and styles ────────────────────────────────────────────────────

for (const f of htmlFiles) {
    fs.writeFileSync(path.join(outRoot, f), renameDomHtml(fs.readFileSync(path.join(upstreamDir, f), 'utf8')));
    written.push(f);
}
fs.writeFileSync(path.join(outRoot, 'style.css'), renameDom(cssText));
written.push('style.css');

console.log(`Wrote:\n  ${written.join('\n  ')}`);
console.log(`Renamed ${domNames.size} DOM names ${P_FROM}* -> ${P_TO}*`);
if (warnings.length) console.log(`\nReview:\n  ${warnings.join('\n  ')}`);
