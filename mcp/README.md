# thinker-ui-mcp

MCP server for [Thinker UI](https://www.thinkerlab.tech/thinker-ui). It lets AI coding tools browse, search and copy the 67 components, their props, source and theme tokens.

Read-only. It makes no network calls: everything is baked into the package.

## Use

Claude Code:

```bash
claude mcp add thinker-ui -- npx -y thinker-ui-mcp
```

Cursor, VS Code, Claude Desktop and other clients (JSON config):

```json
{
  "mcpServers": {
    "thinker-ui": { "command": "npx", "args": ["-y", "thinker-ui-mcp"] }
  }
}
```

## Tools

| Tool | What it returns |
| --- | --- |
| `list_components` | All components, or one category: id, name, category, description |
| `search_components` | Ranked keyword matches |
| `get_component` | Description, usage, export name, typed props, files needed |
| `get_component_source` | Full source of the component and its local imports (or one file) |
| `get_theme_tokens` | The theme CSS with design tokens |
| `get_install_guide` | Copy-in steps: files, dependencies, theme, alias, import |

## Develop

```bash
cd mcp
npm install
npm run build   # regenerate registry.json from src/app/thinker-ui
npm run check   # fail if registry.json is stale
npm test        # starts the server over stdio and calls every tool
```

Run `npm run build` after changing a component, `catalog.ts` or `props-reference.json`, and commit `registry.json`.

MIT licensed.

## Run straight from GitHub (no npm needed)

```json
{
  "mcpServers": {
    "thinker-ui": {
      "command": "npx",
      "args": ["-y", "--package=https://github.com/Thinker-Labs/thinker-ui/raw/main/mcp/dist/thinker-ui-mcp.tgz", "thinker-ui-mcp"]
    }
  }
}
```

After changing components, run `npm run pack:release` in `mcp/` and commit `dist/thinker-ui-mcp.tgz`.
