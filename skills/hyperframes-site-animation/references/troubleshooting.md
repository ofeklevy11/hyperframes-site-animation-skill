# Troubleshooting

## The HyperFrames connector does not show up

* **Claude Code**: a server added with `claude mcp add` loads when a session starts. Restart
  Claude Code (or open a new session), then `/mcp`. Run `claude mcp list` to confirm the entry.
  Wrong scope is common: `--scope local` only applies to the folder where it was added. Re-add
  with `--scope user` if the user works in many folders.
* **Codex**: `codex mcp list` must show `hyperframes`. Start a new Codex session after adding
  or logging in. The CLI, IDE extension and app share `~/.codex/config.toml`; if the app still
  does not show it, restart the app.
* **Duplicates**: if the user also connected "HyperFrames by HeyGen" on claude.ai, Claude Code
  can list both (`claude.ai HyperFrames` and `hyperframes`). Keep one. Remove the local copy
  with `claude mcp remove hyperframes` if the claude.ai one works.
* **Typos in the address**: it must be exactly `https://mcp.heygen.com/mcp/hyperframes/`.

## Sign in fails or loops

1. Confirm the exact address above.
2. Make sure the browser does not block the HeyGen pop up or tab.
3. Claude Code: `/mcp` → `hyperframes` → clear authentication (or remove and re-add the
   server), then Authenticate again.
4. Codex: `codex mcp logout hyperframes`, then `codex mcp login hyperframes`.
5. The HeyGen account, plan or workspace may not allow the connector. Have the user check
   their HeyGen account (HeyGen's docs say plans and limits can change; the connector is in beta).
6. Corporate network or VPN can block the OAuth callback on `localhost`. Try another network,
   or `codex mcp login hyperframes --no-browser` on Codex.

Never ask the user to paste a token, code or callback URL into the chat. Those go only
into their own browser or terminal.

## A tool call returns 401 or "Bearer token required"

The server is reachable but the user is not signed in (or the sign in expired). Repeat
Step 3 (sign in). A `401` from a plain `curl` to the address is normal and proves the
server is up.

## Compose or render stalls

* `compose` returns right away and works in the background for a few minutes. Check with
  `get_project_status`. Do not call `render_video` while a compose run is still going.
* Keep the project id and video id. `get_render_status` gives the MP4 link when done
  (the link is signed and expires: download the file into the site, do not hotlink it).
* Cloud actions can use credits. If the account has none left, tell the user; do not retry
  in a loop.

## Windows: "Filename too long" or "plugin hyperframes was not found in marketplace hyperframes"

The HyperFrames repo has very long paths and the clone's checkout failed. Remove the broken
marketplace (`claude plugin marketplace remove hyperframes` / `codex plugin marketplace remove hyperframes`),
then add it again with Git long paths on. See "Windows: turn on Git long paths" in
`connect-hyperframes.md`.

## The plugin or skills are missing

* Claude Code: `claude plugin list`. If `hyperframes@hyperframes` is missing, run the two
  install commands again, then `/reload-plugins` or restart. If an old `core-skills@hyperframes`
  is installed next to it, the HyperFrames docs recommend uninstalling `core-skills@hyperframes`.
* Codex: `codex plugin list`. Re-run `codex plugin marketplace add heygen-com/hyperframes`
  and `codex plugin add hyperframes@hyperframes`, then a new session.
* Anywhere: `npx skills add heygen-com/hyperframes` installs standalone skills.

## The animation is blank inside the page

* Open the composition directly with `?preview` (if it has the preview hook) to see if the
  composition itself works.
* The `src` path must be what the browser can fetch (for Next.js `public/x` is served at `/x`).
* `file://` pages cannot load the player iframe: always use a local http server.
* Console: a CSP error means `cdn.jsdelivr.net` is blocked; allow it or self host.
* `window.__timelines["id"]` must match `data-composition-id` exactly.
* The container needs a real height (use `aspect-ratio`), or the player has nothing to fill.

## It plays slowly or stutters

* Background tabs and hidden preview panes throttle animation; test in a visible window.
* Reduce particle count or canvas size, cap device pixel ratio, avoid huge `shadowBlur`.
* Heavy scenes: switch to mode C (rendered video).

## Claude Code vs Codex at a glance

| Task | Claude Code | Codex |
| --- | --- | --- |
| Add connector | `claude mcp add --transport http --scope user hyperframes <url>` | `codex mcp add hyperframes --url <url>` |
| Sign in | `/mcp` → hyperframes → Authenticate | `codex mcp login hyperframes` |
| List servers | `claude mcp list` | `codex mcp list` |
| Add HyperFrames skills | `claude plugin marketplace add heygen-com/hyperframes` + `claude plugin install hyperframes@hyperframes` | `codex plugin marketplace add heygen-com/hyperframes` + `codex plugin add hyperframes@hyperframes` |
| Reload | `/reload-plugins` or restart | new session |
| Personal skills folder | `~/.claude/skills/<name>/SKILL.md` | `~/.agents/skills/<name>/SKILL.md` |
| Config file | `~/.claude.json` (managed by the CLI) | `~/.codex/config.toml` |
