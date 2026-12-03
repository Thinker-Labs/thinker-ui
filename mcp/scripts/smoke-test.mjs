// Starts the server over stdio with the SDK client and exercises every tool.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const server = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'server.mjs');
const client = new Client({ name: 'smoke', version: '0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [server] }));
const call = async (name, args = {}) => (await client.callTool({ name, arguments: args }));
const txt = (r) => r.content.map((c) => c.text).join('\n');
const must = (ok, msg) => { if (!ok) { console.error('FAIL', msg); process.exit(1); } console.log('ok  ', msg); };

const tools = (await client.listTools()).tools.map((t) => t.name).sort();
must(tools.length === 6, `6 tools: ${tools.join(', ')}`);
const all = txt(await call('list_components'));
must(/^67 components/.test(all), 'list_components returns 67');
const first = all.split('\n').find((l) => l.includes(' | ')).split(' | ')[0];
must(txt(await call('search_components', { query: 'switch' })).includes('switch'), 'search finds switch');
must(txt(await call('get_component', { id: 'switch' })).includes('MaterialSwitch'), 'get_component switch');
must(txt(await call('get_component_source', { id: 'switch' })).includes('====='), 'get_component_source has files');
must(txt(await call('get_theme_tokens')).length > 500, 'theme tokens');
must(txt(await call('get_install_guide', { id: first })).includes('Copy these files'), 'install guide');
must((await call('get_component', { id: 'nope-nope' })).isError === true, 'unknown id is an error');
must((await call('list_components', { category: 'zzz' })).isError === true, 'unknown category is an error');
console.log('All smoke checks passed.');
await client.close();
