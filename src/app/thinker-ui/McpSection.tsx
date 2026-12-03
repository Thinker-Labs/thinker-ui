import Link from 'next/link';
import CopyCode from './CopyCode';
import s from './source.module.css';

const claude = 'claude mcp add thinker-ui -- npx -y thinker-ui-mcp';
const json = `{
  "mcpServers": {
    "thinker-ui": {
      "command": "npx",
      "args": ["-y", "thinker-ui-mcp"]
    }
  }
}`;
const tools = ['list_components', 'search_components', 'get_component', 'get_component_source', 'get_theme_tokens', 'get_install_guide'];

/** Docs for the Thinker UI MCP server: what it is, how to add it, what it exposes. */
export default function McpSection() {
  return (
    <section id="mcp" className={`${s.section} ${s.mcp}`} aria-labelledby="mcp-title">
      <div className={s.copy}>
        <p className={s.eyebrow}>MCP server</p>
        <h2 id="mcp-title">
          Let your editor
          <br />
          <span>read the library.</span>
        </h2>
        <p className={s.lede}>
          Add Thinker UI to Claude Code, Cursor, VS Code or any MCP client. Your assistant can search the components,
          read their props and copy the source and theme straight into your project. It is read-only and runs on your machine.
        </p>
        <Link className={s.link} href="/thinker-ui/mcp">
          Read the MCP docs <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className={s.right}>
        <p className={s.total}>Claude Code</p>
        <CopyCode code={claude} label="Claude Code command" />
        <p className={s.total}>Cursor, VS Code, Claude Desktop (JSON config)</p>
        <CopyCode code={json} label="MCP JSON config" />
        <ul className={s.breadth} aria-label="Tools the server exposes">
          {tools.map(t => <li key={t}><code>{t}</code></li>)}
        </ul>
      </div>
    </section>
  );
}
