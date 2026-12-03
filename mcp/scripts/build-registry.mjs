// Bakes the Thinker UI catalog, props, source files and theme tokens into registry.json.
// Run from anywhere: node mcp/scripts/build-registry.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..');
const base = path.join(repo, 'src/app/thinker-ui');
const compDir = path.join(base, 'components');
const out = path.join(here, '..', 'registry.json');

const catalogText = fs.readFileSync(path.join(compDir, 'catalog.ts'), 'utf8');
const body = catalogText.match(/export const catalog=(\[[\s\S]*?\n\]);/)?.[1];
if (!body) throw new Error('Could not read catalog.ts');
const catalog = new Function(`return ${body}`)();
const props = JSON.parse(fs.readFileSync(path.join(compDir, 'props-reference.json'), 'utf8'));

const rel = (p) => path.relative(repo, p).split(path.sep).join('/');
const srcRoot = path.join(repo, 'src');
const resolveImport = (from, spec) => {
  const b = spec.startsWith('@/') ? path.join(srcRoot, spec.slice(2)) : path.resolve(path.dirname(from), spec);
  for (const c of [b, b + '.tsx', b + '.ts', b + '.json', b + '.css', path.join(b, 'index.tsx'), path.join(b, 'index.ts')]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
};
const SKIP = /\.(png|jpe?g|svg|webp|woff2?)$/i;

function closure(entries) {
  const seen = new Map();
  const walk = (file) => {
    if (seen.has(file)) return;
    const text = fs.readFileSync(file, 'utf8');
    seen.set(file, text);
    if (!/\.(tsx?|css)$/.test(file)) return;
    const re = /(?:import|export)[^'"]*?from\s*['"]((?:\.|@\/)[^'"]+)['"]|import\s*['"](\.[^'"]+)['"]|@import\s*['"](\.[^'"]+)['"]/g;
    let m;
    while ((m = re.exec(text))) {
      const spec = m[1] || m[2] || m[3];
      if (SKIP.test(spec)) continue;
      const r = resolveImport(file, spec);
      if (r && r.startsWith(srcRoot)) walk(r);
    }
  };
  entries.forEach(walk);
  return [...seen.entries()].map(([f, content]) => ({ path: rel(f), content }));
}

const pkgDeps = new Set();
const components = catalog.map((c) => {
  const files = closure([path.join(compDir, c.file), path.join(compDir, c.css)].filter(fs.existsSync));
  for (const f of files) {
    for (const m of f.content.matchAll(/from\s*['"]([^.@'"][^'"]*)['"]/g)) pkgDeps.add(m[1]);
  }
  const p = props[c.id];
  return {
    id: c.id, name: c.name, plain: c.plain, category: c.category, description: c.description,
    usage: c.usage, exportName: p?.exportName ?? null, props: p?.props ?? [],
    entry: rel(path.join(compDir, c.file)), files,
  };
});

const themePath = path.join(base, 'theme.css');
const theme = fs.existsSync(themePath) ? fs.readFileSync(themePath, 'utf8') : '';
const pkg = JSON.parse(fs.readFileSync(path.join(repo, 'package.json'), 'utf8'));
const peer = {};
for (const d of pkgDeps) {
  const name = d.startsWith('@') ? d.split('/').slice(0, 2).join('/') : d.split('/')[0];
  if (['react', 'react-dom', 'next'].includes(name)) continue;
  peer[name] = pkg.dependencies?.[name] ?? 'latest';
}
const registry = {
  name: 'Thinker UI', license: 'MIT', site: 'https://www.thinkerlab.tech/thinker-ui',
  frameworks: 'React 19 + CSS Modules (Next.js App Router layout)',
  dependencies: peer, theme: { path: rel(themePath), css: theme }, components,
};
const value = JSON.stringify(registry) + '\n';
if (process.argv.includes('--check')) {
  if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== value) throw new Error('registry.json is stale. Run npm run build in mcp/');
  console.log(`registry.json matches source (${components.length} components).`);
} else {
  fs.writeFileSync(out, value);
  console.log(`Wrote registry.json: ${components.length} components, ${(value.length / 1024).toFixed(0)} KB.`);
}
