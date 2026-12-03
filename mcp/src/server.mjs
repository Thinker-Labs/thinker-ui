#!/usr/bin/env node
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const here = path.dirname(fileURLToPath(import.meta.url));
const registry = JSON.parse(fs.readFileSync(path.join(here, '..', 'registry.json'), 'utf8'));
const pkg = JSON.parse(fs.readFileSync(path.join(here, '..', 'package.json'), 'utf8'));
const byId = new Map(registry.components.map((c) => [c.id, c]));

const text = (s) => ({ content: [{ type: 'text', text: s }] });
const fail = (s) => ({ isError: true, content: [{ type: 'text', text: s }] });
const brief = (c) => `${c.id} | ${c.name} | ${c.category} | ${c.description}`;
const find = (id) => {
  const k = String(id).trim().toLowerCase();
  return byId.get(k) ?? registry.components.find((c) => c.name.toLowerCase() === k || c.plain.toLowerCase() === k);
};
const unknown = (id) => {
  const near = registry.components.filter((c) => c.id.includes(String(id).toLowerCase().slice(0, 4))).slice(0, 5).map((c) => c.id);
  return fail(`No component "${id}". Use list_components or search_components.${near.length ? ' Similar ids: ' + near.join(', ') : ''}`);
};

const server = new McpServer({ name: 'thinker-ui', version: pkg.version });

server.tool('list_components', 'List Thinker UI components, optionally filtered by category. Returns id, name, category and a one-line description.',
  { category: z.string().optional().describe('Category name, e.g. Controls, Motion, Patterns. Omit for all.') },
  async ({ category }) => {
    const cats = [...new Set(registry.components.map((c) => c.category))];
    const list = registry.components.filter((c) => !category || c.category.toLowerCase() === category.toLowerCase());
    if (!list.length) return fail(`No category "${category}". Categories: ${cats.join(', ')}`);
    return text(`${list.length} components. Categories: ${cats.join(', ')}\n\n` + list.map(brief).join('\n'));
  });

server.tool('search_components', 'Search Thinker UI components by keyword across name, category and description.',
  { query: z.string().min(1).describe('Words to look for, e.g. "toggle", "agent status", "date picker".') },
  async ({ query }) => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const scored = registry.components.map((c) => {
      const hay = { id: c.id, name: c.name.toLowerCase(), plain: c.plain.toLowerCase(), cat: c.category.toLowerCase(), d: c.description.toLowerCase() };
      let s = 0;
      for (const w of words) {
        if (hay.id.includes(w) || hay.name.includes(w) || hay.plain.includes(w)) s += 3;
        if (hay.cat.includes(w)) s += 2;
        if (hay.d.includes(w)) s += 1;
      }
      return { c, s };
    }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 12);
    return text(scored.length ? scored.map((x) => brief(x.c)).join('\n') : `No match for "${query}". Try list_components.`);
  });

server.tool('get_component', 'Get one component: description, usage snippet, exported name, props with types, and the files it needs.',
  { id: z.string().describe('Component id from list_components, e.g. "switch".') },
  async ({ id }) => {
    const c = find(id);
    if (!c) return unknown(id);
    const props = c.props.length ? c.props.map((p) => `- ${p.name}${p.required ? '' : '?'}: ${p.type}`).join('\n') : '(no props)';
    return text([
      `${c.name} (${c.id}) | ${c.category}`, c.description, '',
      `Export: ${c.exportName}`, 'Usage:', c.usage, '', 'Props:', props, '',
      'Files to copy:', ...c.files.map((f) => `- ${f.path}`), '',
      'Next: get_component_source for the code, get_install_guide for steps.',
    ].join('\n'));
  });

server.tool('get_component_source', 'Get the full source text of a component and the local files it imports (TSX, CSS Modules, helpers). Pass "file" to fetch just one file.',
  { id: z.string(), file: z.string().optional().describe('Exact path from get_component to return only that file.') },
  async ({ id, file }) => {
    const c = find(id);
    if (!c) return unknown(id);
    const files = file ? c.files.filter((f) => f.path === file || f.path.endsWith('/' + file)) : c.files;
    if (!files.length) return fail(`No file "${file}" in ${c.id}. Files: ${c.files.map((f) => f.path).join(', ')}`);
    return text(files.map((f) => `// ===== ${f.path} =====\n${f.content}`).join('\n\n'));
  });

server.tool('get_theme_tokens', 'Get the Thinker UI theme CSS (design tokens: colors, radii, glass values, light and dark).', {},
  async () => text(`/* ${registry.theme.path} */\n${registry.theme.css}`));

server.tool('get_install_guide', 'Step-by-step copy-in instructions for a component: files, destination, dependencies, theme and import.',
  { id: z.string() },
  async ({ id }) => {
    const c = find(id);
    if (!c) return unknown(id);
    const deps = Object.keys(registry.dependencies);
    return text([
      `Add ${c.name} to a React 19 project (${registry.frameworks}).`, '',
      '1. Copy these files, keeping their relative paths between each other (CSS Modules sit next to the TSX):',
      ...c.files.map((f) => `   - ${f.path}`),
      `2. Add the theme once: copy ${registry.theme.path} and import it in your root layout. Use get_theme_tokens to read it.`,
      deps.length ? `3. Install: npm install ${deps.join(' ')}` : '3. No extra npm packages are needed beyond react and react-dom.',
      `4. Add the "@/" alias to tsconfig paths ("@/*": ["./src/*"]) if the files import from "@/...".`,
      `5. Import { ${c.exportName} } from the entry file ${c.entry.split('/').pop()} and use:`, `   ${c.usage}`,
      '', 'Components are client components; add "use client" at the call site if needed.', `License: ${registry.license}. Docs: ${registry.site}`,
    ].join('\n'));
  });

server.resource('thinker-ui-overview', 'thinker-ui://overview', { mimeType: 'text/plain' },
  async (uri) => ({ contents: [{ uri: uri.href, text: `Thinker UI: ${registry.components.length} copy-paste React components. ${registry.frameworks}. ${registry.site}` }] }));

await server.connect(new StdioServerTransport());
