---
name: hyperframes-site-animation
description: "End to end: connect HyperFrames (by HeyGen) to Claude Code or Codex, have the user sign in to their OWN HeyGen account, then build a HyperFrames animation that runs INSIDE the user's own website (a hero, a section, a stats block), not a separate video file. Detects the environment, installs the HyperFrames connector (hosted MCP) and the official HyperFrames skills, verifies the connection, finds the right page in the codebase, implements, previews locally and checks it visually on phone and desktop. Use when the user says: install HyperFrames, connect HyperFrames, set up the HyperFrames connector, make an animation in my site, animate my hero with HyperFrames, put a HyperFrames animation on my landing page, or pastes the hyperframes-site-animation-skill repo link. Hebrew triggers: תתקין לי HyperFrames, תחבר את HyperFrames, תחבר לי את הקונקטור, אנימציה באתר שלי, תעשה לי אנימציה בתוך האתר, אנימציה של HyperFrames לאתר, כמו האנימציה של 500 הסוכנים, הסקיל של אופק לאנימציות. Not for editing recorded videos or making a standalone social video (use the official HyperFrames skills for that)."
---

# HyperFrames animation inside your website

The idea: do not ask for "a video". Ask for **an animation inside my site**. HyperFrames
compositions are plain HTML + CSS + a seekable GSAP timeline, so the same file that
HyperFrames can render to MP4 can also **run live inside a page** of the user's site.

You (the agent) take the user from zero to a working animation on their own page:

1. Detect the environment.
2. Connect HyperFrames (the connector) and install the official HyperFrames skills.
3. The user signs in to their own HeyGen account in the browser. You verify it works.
4. Understand the site and agree on the animation.
5. Write the HyperFrames composition.
6. Put it inside the page.
7. Preview locally and verify visually.
8. Hand over: show the diff, wait for the user's word before any commit, push or deploy.

Speak the user's language. If they write Hebrew, answer in Hebrew. Explain each step in one
or two plain sentences before you do it. Never dump a wall of commands on a beginner.

## Ground rules (always)

* **Never ask for, accept, read aloud or print a password, API key, token, OAuth code or
  callback URL.** Sign-in always happens in the user's own browser on HeyGen's page. If the
  user pastes a secret into the chat, tell them to revoke it and do not use it.
* **Never commit, push, open a PR, deploy or publish the user's site without their explicit
  word for that action.** Work on a new git branch (or show a diff first if there is no git).
* HyperFrames cloud actions (`compose`, `render_video`) can use the user's HeyGen credits.
  Ask before every call that creates or renders, and say it may use credits. Read only
  tools (`list_projects`, `get_project`, `get_project_status`, `get_render_status`) are fine
  to call for verification.
* Only use the official HyperFrames sources listed in this skill. Do not invent URLs,
  package names or commands. If a command fails, read its `--help` instead of guessing.
* Do not start a long running server in a way that opens a visible terminal window on
  Windows. Run dev servers through your own background shell tool.
* Keep the user's existing copy, prices, forms, analytics and legal text exactly as they are
  unless they ask you to change them.

## Step 1: Detect the environment

Work out where you are running, and say it to the user in one line:

| Signal | Environment |
| --- | --- |
| You have Claude Code tools, `claude --version` works, `~/.claude/` exists | **Claude Code** |
| You are Codex, `codex --version` works, `~/.codex/config.toml` exists | **Codex** (CLI, IDE extension or app) |
| Neither | Another agent: use the standalone skills route in [references/connect-hyperframes.md](references/connect-hyperframes.md) and the manual MCP route of your host |

Also check the basics the local HyperFrames CLI needs, and report what is missing:

* `node --version` (HyperFrames docs ask for Node.js 22 or newer; the current plugin guide says 22.19+)
* `git --version`
* `ffmpeg -version` (only needed to render MP4 locally; live in-site animation does not need it)

## Step 2: Connect HyperFrames

There are two official pieces. Set up both, in this order:

1. **The HyperFrames connector** (HeyGen's hosted MCP server, production address
   `https://mcp.heygen.com/mcp/hyperframes/`). This links the agent to the user's own HeyGen
   account: create and render in the cloud, list their projects, get MP4 links.
2. **The official HyperFrames skills** (plugin `hyperframes@hyperframes` from the GitHub
   marketplace `heygen-com/hyperframes`). These teach you the full composition contract,
   lint, preview and local render.

First check what is already there, so you never add a duplicate:

* Claude Code: run `claude mcp list` and `claude plugin list`. Also look in the session's
  `/mcp` list: a HyperFrames connector the user added on claude.ai can appear there as a
  `claude.ai` server. If any HyperFrames server or `hyperframes@hyperframes` plugin exists,
  skip adding it and go to verification.
* Codex: run `codex mcp list` and `codex plugin list`.

Then follow the exact commands for the environment in
[references/connect-hyperframes.md](references/connect-hyperframes.md). Short version:

**Claude Code**

```bash
claude mcp add --transport http --scope user hyperframes https://mcp.heygen.com/mcp/hyperframes/
claude plugin marketplace add heygen-com/hyperframes
claude plugin install hyperframes@hyperframes
```

**Codex**

```bash
codex mcp add hyperframes --url https://mcp.heygen.com/mcp/hyperframes/
codex plugin marketplace add heygen-com/hyperframes
codex plugin add hyperframes@hyperframes
```

**Windows:** the HyperFrames repo has very long file paths. Without Git long paths the
marketplace clone fails with `Filename too long` and then "plugin `hyperframes` was not
found". Run the two marketplace/plugin commands with long paths turned on for that command
only (no permanent change), for example in Git Bash:

```bash
GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.longpaths GIT_CONFIG_VALUE_0=true GIT_LFS_SKIP_SMUDGE=1 codex plugin marketplace add heygen-com/hyperframes
```

PowerShell and the permanent fix (`git config --global core.longpaths true`, only with the
user's OK) are in [references/connect-hyperframes.md](references/connect-hyperframes.md).

If your sandbox blocks a command that writes the agent's config, do not work around it:
give the user the exact line to paste into their own terminal and wait.

## Step 3: The user signs in to their own HeyGen account

You never handle credentials. You tell the user exactly what to click:

**Claude Code**: "Type `/mcp` in this chat, choose `hyperframes`, choose **Authenticate**.
A browser tab opens on HeyGen. Sign in (or create a free HeyGen account), approve access,
and come back here." A newly added server or plugin may need a restart of Claude Code or
`/reload-plugins` before it shows.

**Codex**: `codex mcp add` usually starts the sign in by itself and prints a HeyGen link.
If that did not finish, say: "Run `codex mcp login hyperframes` in your terminal. A browser
tab opens on HeyGen. Sign in, approve access, then start a new Codex session." In the Codex app, the
same server shows in its MCP settings, because the app and the CLI share
`~/.codex/config.toml`.

**Verify** (do not skip): call the read only HyperFrames tool `list_projects`. Any answer,
including an empty list, means the connection works. If the tool is missing or returns an
auth error, go to [references/troubleshooting.md](references/troubleshooting.md).
Then confirm the skills: in Claude Code `claude plugin list` must show
`hyperframes@hyperframes` (newer Claude Code versions also have `claude plugin details
hyperframes`, whose inventory includes `hyperframes`, `hyperframes-cli` and `media-use`);
in Codex `codex plugin list` must show `hyperframes@hyperframes` as installed.

Tell the user in one line what now works: "HyperFrames is connected to your HeyGen account,
and I have the HyperFrames skills. Now let's build the animation in your site."

## Step 4: Understand the site and agree on the animation

Read before you write. Follow [references/build-in-site.md](references/build-in-site.md):

1. Find the project root and the stack (plain HTML, Next.js App Router or Pages Router,
   React with Vite, Astro, Vue/Nuxt, WordPress theme, other). Read `package.json` and the
   routing folder. Find how the site already starts locally (`npm run dev`, etc.).
2. Ask which page and which spot (hero, a section under the hero, a stats block, a
   pricing teaser). If the user does not know, suggest one spot with a reason.
3. Find that exact file and section in the code and tell the user its path.
4. Agree on the animation in three short lines: what the visitor sees first, what
   happens, how it ends. Use the site's own colors, fonts and words. One idea, a few
   seconds, a clear end state. Wait for an OK before building (a single "yes" is enough).

Good example of an idea, in the spirit of the "500 AI agents" demo: hundreds of tiny
agent dots fly in from the edges, snap into a grid that forms a big number, the counter
ticks up, and the headline settles next to it. Make it the user's own: their number, their
subject, their colors.

## Step 5: Write the HyperFrames composition

If the official skills are installed, load `/hyperframes:hyperframes` (Claude Code) or the
`hyperframes` skill (Codex) and follow its composition contract. Minimum contract you must
always keep (details in [references/build-in-site.md](references/build-in-site.md)):

* A standalone `index.html` whose root `<div>` has `data-composition-id`, `data-width`,
  `data-height` and `data-duration`.
* Exactly one paused GSAP timeline registered as
  `window.__timelines["<same id as data-composition-id>"]`.
* Deterministic: draw from timeline time, seed any randomness, no wall clock, no network
  calls during playback, no `repeat: -1` (looping is the player's job).
* Text that matters for SEO or accessibility stays in the real page, not only inside the
  animation.

Start from [assets/composition-template.html](assets/composition-template.html). Put the
composition in a folder the site serves as static files, for example
`public/animations/<name>/index.html` (Next.js, Vite, Astro) or `animations/<name>/` next to
the HTML files of a static site. If the HyperFrames CLI is available, run
`npx hyperframes lint <folder>` and fix every error.

## Step 6: Put it inside the page

Pick one delivery mode and say why in one line:

| Mode | When | How |
| --- | --- | --- |
| **A. Live player (default)** | Most cases. This is the "inside the site, not a video" trick. | Official web component `@hyperframes/player`: `<hyperframes-player src="/animations/<name>/index.html" autoplay loop muted>` |
| **B. Native timeline** | Very small effect that must share the page DOM (for example a counter inside the real heading). | Copy the timeline code into the page component and play it on visibility. |
| **C. Rendered video** | Heavy 3D or many layers, slow phones, or the user prefers a file. | Render MP4 locally (`npx hyperframes render`) or through the connector (`compose` / `render_video`, uses credits, ask first), then a lazy muted `<video>` with a poster. |

Framework specific code (plain HTML, Next.js, React, Astro, WordPress) is in
[references/frameworks.md](references/frameworks.md). Use
[assets/site-motion.js](assets/site-motion.js) to start the animation only when it is on
screen, pause it when it leaves, and respect reduced motion.

Always: reserve the space (aspect ratio) so the page does not jump, show a still poster
until it plays, keep it `aria-hidden` when the same meaning is in the page text, and keep
all buttons, links and forms working while it plays.

## Step 7: Preview locally and verify visually

1. Start the site's own dev server in the background (never in a visible popup window).
2. Open the page in your browser tool. If you do not have one, give the user the local URL
   and ask them to look.
3. Check and report each item: the animation starts when scrolled into view, plays once or
   loops as agreed, ends on a clean frame; no layout jump; no console errors; phone width
   390 px and desktop width 1440 px both look right; no horizontal scroll; with reduced
   motion turned on, a still poster shows and nothing moves; text stays readable over it.
4. Take a screenshot at both widths if your tools can, and show them.

The full checklist is in [references/performance-and-accessibility.md](references/performance-and-accessibility.md).

## Step 8: Hand over

* Show the list of changed and added files and a short diff summary.
* Say what you checked and what you could not check.
* Ask before committing. Ask again, separately, before any push, PR or deploy. Use the
  site's normal deployment path only when the user says so.
* Offer next steps: tune timing, change colors, a second animation, or a rendered MP4
  version for social media through the connector.

## References

* [references/connect-hyperframes.md](references/connect-hyperframes.md): install and connect, per environment, with checks.
* [references/build-in-site.md](references/build-in-site.md): the method, the composition contract, the three delivery modes.
* [references/frameworks.md](references/frameworks.md): code for plain HTML, Next.js, React/Vite, Astro, WordPress.
* [references/performance-and-accessibility.md](references/performance-and-accessibility.md): budgets, reduced motion, mobile, the verification checklist.
* [references/troubleshooting.md](references/troubleshooting.md): connector not showing, sign in fails, Codex vs Claude Code differences.
* [assets/composition-template.html](assets/composition-template.html): a starting composition.
* [assets/site-motion.js](assets/site-motion.js): lazy start, pause off screen, reduced motion.
