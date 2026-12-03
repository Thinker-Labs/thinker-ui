'use client';
import { useState } from 'react';
import CopyCode from './CopyCode';
import s from './mcp.module.css';

const json = (key: string) => `{
  "${key}": {
    "thinker-ui": {
      "command": "npx",
      "args": ["-y", "thinker-ui-mcp"]
    }
  }
}`;

const clients = [
  {
    id: 'claude-code', name: 'Claude Code', code: 'claude mcp add thinker-ui -- npx -y thinker-ui-mcp', label: 'Claude Code command',
    steps: ['Run this in your terminal.', 'Inside Claude Code, run /mcp to check that thinker-ui is connected.'],
  },
  {
    id: 'cursor', name: 'Cursor', code: json('mcpServers'), label: 'Cursor mcp.json',
    steps: ['Save it as .cursor/mcp.json in your project, or ~/.cursor/mcp.json for every project.', 'Reopen Cursor and enable thinker-ui in its MCP settings.'],
  },
  {
    id: 'vscode', name: 'VS Code', code: json('servers'), label: 'VS Code mcp.json',
    steps: ['Save it as .vscode/mcp.json in your workspace. VS Code uses "servers", not "mcpServers".', 'Start the server from the lens above the entry, then use it in Copilot agent mode.'],
  },
  {
    id: 'desktop', name: 'Claude Desktop', code: json('mcpServers'), label: 'Claude Desktop config',
    steps: ['Merge it into claude_desktop_config.json. On macOS that is ~/Library/Application Support/Claude/. On Windows it is %APPDATA%\\Claude\\.', 'Restart Claude Desktop after saving.'],
  },
];

/** Client switcher: one install snippet at a time, each with a Copy button. */
export default function McpInstall() {
  const [id, setId] = useState(clients[0].id);
  const c = clients.find(x => x.id === id) ?? clients[0];
  return (
    <div className={s.install}>
      <div className={s.tabs} role="tablist" aria-label="Editor">
        {clients.map(x => (
          <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-selected={x.id === id} aria-controls="mcp-panel" className={s.tab} onClick={() => setId(x.id)}>
            {x.name}
          </button>
        ))}
      </div>
      <div id="mcp-panel" role="tabpanel" aria-labelledby={`tab-${c.id}`} className={s.panel}>
        <CopyCode key={c.id} code={c.code} label={c.label} />
        <ol className={s.steps}>
          {c.steps.map(t => <li key={t}>{t}</li>)}
        </ol>
      </div>
    </div>
  );
}
