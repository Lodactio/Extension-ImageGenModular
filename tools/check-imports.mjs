#!/usr/bin/env node
// Checks that every named import of this extension resolves to an export,
// as SillyTavern would serve the files from /scripts/extensions/third-party/<folder>/.
// A single missing export stops the whole extension from loading.
//
// Usage: node tools/check-imports.mjs <path-to-SillyTavern/public>

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const publicDir = process.argv[2];
if (!publicDir || !fs.existsSync(path.join(publicDir, 'script.js'))) {
    console.error('Usage: node tools/check-imports.mjs <path-to-SillyTavern/public>');
    process.exit(2);
}

const extRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOUNT = path.join(publicDir, 'scripts/extensions/third-party/EXTENSION');

function listJs(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) return listJs(p);
        return e.name.endsWith('.js') ? [p] : [];
    });
}

const cache = new Map();
function exportsOf(file) {
    if (cache.has(file)) return cache.get(file);
    let result = null;
    if (fs.existsSync(file)) {
        const src = fs.readFileSync(file, 'utf8');
        result = new Set();
        for (const m of src.matchAll(/export\s+(?:async\s+)?(?:function\s*\*?|const|let|var|class)\s+([\w$]+)/g)) result.add(m[1]);
        for (const m of src.matchAll(/export\s*\{([^}]*)\}/g)) {
            for (const part of m[1].split(',')) {
                const name = part.trim().split(/\s+as\s+/).pop().trim();
                if (name) result.add(name);
            }
        }
    }
    cache.set(file, result);
    return result;
}

const files = [path.join(extRoot, 'index.js'), ...listJs(path.join(extRoot, 'src'))];
let problems = 0;
for (const file of files) {
    const rel = path.relative(extRoot, file);
    const servedAt = path.join(MOUNT, rel);
    const src = fs.readFileSync(file, 'utf8');
    for (const m of src.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)) {
        const names = m[1].split(',').map(x => x.trim().split(/\s+as\s+/)[0].trim()).filter(Boolean);
        const spec = m[2];
        const target = spec.startsWith('/') ? path.join(publicDir, spec)
            : path.resolve(path.dirname(servedAt), spec).replace(MOUNT, extRoot);
        const found = exportsOf(target);
        if (!found) {
            console.log(`${rel}: '${spec}' does not exist`);
            problems++;
            continue;
        }
        const missing = names.filter(n => !found.has(n));
        if (missing.length) {
            console.log(`${rel}: '${spec}' has no export ${missing.join(', ')}`);
            problems++;
        }
    }
}
console.log(`${files.length} files checked, ${problems} problem(s).`);
process.exit(problems ? 1 : 0);
