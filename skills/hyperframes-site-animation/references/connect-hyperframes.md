# Connect HyperFrames: install, sign in, verify

Official sources (checked on 23.12.2026, all answered HTTP 200):

| What | Where |
| --- | --- |
| HyperFrames docs | https://hyperframes.heygen.com |
| Hosted connector guide | https://hyperframes.heygen.com/guides/mcp |
| Agent plugin guide | https://hyperframes.heygen.com/guides/plugins |
| Source repo and plugin marketplace | https://github.com/heygen-com/hyperframes |
| Claude connector directory listing | https://claude.com/connectors/hyperframes-heygen |
| Connector (MCP) address | `https://mcp.heygen.com/mcp/hyperframes/` |
| CLI on npm | `hyperframes` (run with `npx hyperframes ...`) |
| Web player on npm | `@hyperframes/player` |

The connector address answers `401` with a `WWW-Authenticate: Bearer ... resource_metadata=...`
header when called without a token. That is expected: it means "sign in first". Its OAuth
server (`https://api2.heygen.com`) supports dynamic client registration and PKCE, which is
what Claude Code and Codex use for the browser sign in.

The hosted connector is in beta per HeyGen's docs. Menus, plans and credits can change.
If a step below no longer matches what the user sees, read the hosted connector guide above
and follow it.

What was tested on 23.12.2026 (Claude Code 2.1.77, Codex CLI 0.159.2, Windows, clean
isolated config folders): `claude mcp add ...` saved the server and reported "Needs
authentication"; `codex mcp add ...` saved it and opened HeyGen's OAuth authorize page.
The sign in itself was not completed in testing (it needs the user's own account), so
always finish with the `list_projects` check below.

## Windows: turn on Git long paths for the HyperFrames marketplace

The `heygen-com/hyperframes` repo contains paths longer than the classic Windows limit.
Tested on 23.12.2026: without long paths, `codex plugin marketplace add heygen-com/hyperframes`
failed with `Filename too long` / "Clone succeeded, but checkout failed", then
`plugin hyperframes was not found`. Claude Code hit the same error when its config folder
had a long path. With long paths on, both installed `hyperframes@hyperframes` 0.10.65.

Check: `git config --get core.longpaths` (prints `true` when already on).

Option 1, nothing permanent (preferred). Turn it on only for the install commands:

```bash
# Git Bash: prefix each marketplace / plugin command
GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.longpaths GIT_CONFIG_VALUE_0=true GIT_LFS_SKIP_SMUDGE=1 claude plugin marketplace add heygen-com/hyperframes
```

```powershell
# PowerShell: set for this shell window only, then run the install commands in the same window
$env:GIT_CONFIG_COUNT = "1"; $env:GIT_CONFIG_KEY_0 = "core.longpaths"; $env:GIT_CONFIG_VALUE_0 = "true"; $env:GIT_LFS_SKIP_SMUDGE = "1"
codex plugin marketplace add heygen-com/hyperframes
codex plugin add hyperframes@hyperframes
```

(`GIT_LFS_SKIP_SMUDGE=1` only skips large test videos the plugin does not need.)

Option 2, permanent, only after the user says yes (it changes their global Git settings):
`git config --global core.longpaths true`.

If a failed attempt left a broken marketplace behind, remove it first
(`claude plugin marketplace remove hyperframes` or `codex plugin marketplace remove hyperframes`)
and add it again.

## What each piece gives you

* **Connector (MCP)**: tools on the user's own HeyGen account. Typical tools: `compose`
  (create or edit a HyperFrames project from a prompt, renders an MP4 when the run
  finishes), `render_video`, `get_render_status` (MP4 download link), `list_projects`,
  `get_project`, `get_project_status`. The exact list depends on the server version: read
  what your host exposes. The connector returns previews and MP4 files, not an editable
  local project folder.
* **Official skills (plugin)**: the composition contract, animation adapters, lint,
  preview, local render. This is what you need to write a composition that runs inside the
  site.

## Claude Code

### 0. Check what exists

```bash
claude --version
claude mcp list
claude plugin list
```

Inside a session, `/mcp` also lists connectors that come from the user's claude.ai account
(they show as `claude.ai <name>`). If the user already added "HyperFrames by HeyGen" on
claude.ai with the same account, it can already be here. Do not add a second copy.

### 1. Add the connector

```bash
claude mcp add --transport http --scope user hyperframes https://mcp.heygen.com/mcp/hyperframes/
```

`--scope user` makes it available in every project of this user. Use `--scope project`
only if the user wants it saved in this repo's `.mcp.json` (it is then shared with anyone
who clones the repo, and Claude Code asks to approve project servers).

Check: `claude mcp get hyperframes` shows `Type: http`, the URL, and
`Status: ! Needs authentication` until the user signs in (Step 3). That status is expected.

Alternative without a terminal: on claude.ai open **Customize → Connectors → Discover**,
search **HyperFrames**, choose **Connect** on "HyperFrames by HeyGen", then sign in. When
Claude Code uses the same claude.ai account, the connector can show up in `/mcp` too.

### 2. Install the official skills

```bash
claude plugin marketplace add heygen-com/hyperframes
claude plugin install hyperframes@hyperframes
```

Inside a session the same steps are slash commands:

```text
/plugin marketplace add heygen-com/hyperframes
/plugin install hyperframes@hyperframes
```

Then `/reload-plugins` or restart Claude Code. Check: `claude plugin list` shows
`hyperframes@hyperframes`. The main skill is then `/hyperframes:hyperframes`.

### 3. Sign in (the user does this)

Tell the user: "Type `/mcp`, pick `hyperframes`, choose **Authenticate**. A HeyGen page
opens in your browser. Sign in or create an account, approve, and come back." If no browser
opens, `/mcp` shows a link to open manually. A new server may need a Claude Code restart
before it appears in `/mcp`.

### 4. Verify

* Call the `list_projects` tool of the HyperFrames server. An empty list is a pass.
* `claude mcp list` should show the server as connected.

## Codex (CLI, IDE extension, app)

The Codex CLI, IDE extension and app share `~/.codex/config.toml`, so a server added in
one is available in the others after a restart.

### 0. Check what exists

```bash
codex --version
codex mcp list
codex plugin list
```

### 1. Add the connector

```bash
codex mcp add hyperframes --url https://mcp.heygen.com/mcp/hyperframes/
```

This writes a `[mcp_servers.hyperframes]` entry with the `url` into
`~/.codex/config.toml`. Because the server uses OAuth, Codex (0.159) then starts the sign
in right away: it prints "Authorize `hyperframes` by opening this URL in your browser" and
waits. If the user is at the keyboard, let them finish it there (that is Step 3). If it
times out or you ran it without them, the server stays saved and `codex mcp login
hyperframes` starts the sign in again later. Check: `codex mcp get hyperframes` shows the
url; `codex mcp list` shows `Auth: Not logged in` until the user signs in.

If the Codex sandbox does not let you run it (it writes outside the workspace), give the
user the exact line to paste in their own terminal.

### 2. Install the official skills

```bash
codex plugin marketplace add heygen-com/hyperframes
codex plugin add hyperframes@hyperframes
```

Check: `codex plugin list` shows `hyperframes@hyperframes` as installed. Start a new Codex
session so the skills load.

### 3. Sign in (the user does this)

```bash
codex mcp login hyperframes
```

A HeyGen page opens in the browser. The user signs in and approves. On a machine without a
browser, `codex mcp login hyperframes --no-browser` prints a link; the user opens it on any
device and pastes the final callback address back into **their own terminal** (never into
the chat with you). Then start a new Codex session.

### 4. Verify

* `codex mcp list` shows `hyperframes`.
* In the new session, call the read only `list_projects` tool. An empty list is a pass.

## Other agents (Cursor, Gemini CLI, Copilot, OpenCode)

* Skills: `npx skills add heygen-com/hyperframes` (interactive picker; choose the Core
  Skills group), or `npx hyperframes skills update` for a non interactive core install.
  See https://hyperframes.heygen.com/guides/plugins for each agent's plugin route.
* Connector: add `https://mcp.heygen.com/mcp/hyperframes/` as a remote (streamable HTTP)
  MCP server in that host's settings and complete the HeyGen sign in.

## Local CLI (needed for lint, preview and local render)

The plugin runs the CLI through its own launcher. Outside the plugin:

```bash
npx hyperframes --help
npx hyperframes lint <composition-folder>
npx hyperframes preview          # opens HyperFrames Studio in the browser
npx hyperframes render           # local MP4, needs FFmpeg
```

Always run `--help` on the installed version before using a flag you have not seen work.
