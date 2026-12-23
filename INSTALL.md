# INSTALL (for AI agents)

**If a user sent you this repo link, do these steps.** You are Claude Code, Codex or
another coding agent. Goal: install the `hyperframes-site-animation` skill for yourself,
then run it with the user from start to finish (connect HyperFrames, sign in to their own
HeyGen account, build an animation inside their website).

Repo: https://github.com/ofeklevy11/hyperframes-site-animation-skill
Skill folder in the repo: `skills/hyperframes-site-animation/`

Tested on 23.12.2026 with Claude Code 2.1.77 and Codex CLI 0.159.2 in clean config
folders: the plugin routes in A1 and B1 install this skill straight from GitHub and the
plugin shows as enabled.

Rules while installing:

* Explain each step to the user in one short sentence, in their language.
* Never ask for passwords, tokens or API keys. Nothing here needs one.
* If your sandbox blocks a command that writes your own config, give the user the exact
  line to run in their own terminal and wait. Do not bypass the sandbox.
* Do not commit, push or deploy anything in the user's projects during installation.

## Step 0: Which agent are you?

* Claude Code → section A.
* Codex (CLI, IDE extension or app) → section B.
* Anything else → section C.

Check first whether the skill is already installed (section A or B "Verify"). If it is,
skip to "After installing".

## A. Claude Code

### A1. Plugin route (preferred, gets updates)

Run in a shell:

```bash
claude plugin marketplace add ofeklevy11/hyperframes-site-animation-skill
claude plugin install hyperframes-site-animation@hyperframes-site-animation
```

Or, if the user prefers to type it in the Claude Code chat:

```text
/plugin marketplace add ofeklevy11/hyperframes-site-animation-skill
/plugin install hyperframes-site-animation@hyperframes-site-animation
```

Then `/reload-plugins` (or restart Claude Code).

**Verify:** `claude plugin list` shows `hyperframes-site-animation@hyperframes-site-animation`.
The skill is then available as `/hyperframes-site-animation:hyperframes-site-animation`.

### A2. Manual route (simple copy)

macOS / Linux / Git Bash:

```bash
tmp="$(mktemp -d)"
git clone --depth 1 https://github.com/ofeklevy11/hyperframes-site-animation-skill.git "$tmp/repo"
mkdir -p ~/.claude/skills
cp -R "$tmp/repo/skills/hyperframes-site-animation" ~/.claude/skills/
```

Windows PowerShell:

```powershell
$tmp = Join-Path $env:TEMP ("hf-site-skill-" + [guid]::NewGuid())
git clone --depth 1 https://github.com/ofeklevy11/hyperframes-site-animation-skill.git $tmp
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse -Force "$tmp\skills\hyperframes-site-animation" "$HOME\.claude\skills\"
```

**Verify:** the file `~/.claude/skills/hyperframes-site-animation/SKILL.md` exists. Start a
new session (or the skill list refreshes on its own in recent versions); the skill is
`/hyperframes-site-animation`.

Use only one route. If both are installed, remove the manual copy.

## B. Codex

### B1. Plugin route (preferred)

```bash
codex plugin marketplace add ofeklevy11/hyperframes-site-animation-skill
codex plugin add hyperframes-site-animation@hyperframes-site-animation
```

**Verify:** `codex plugin list` shows `hyperframes-site-animation@hyperframes-site-animation`
as installed. Start a new Codex session so the skill loads.

### B2. Manual route (simple copy)

Codex reads personal skills from `~/.agents/skills/` (see
https://developers.openai.com/codex/skills). Some older Codex builds also read
`~/.codex/skills/`; if the skill does not show up after a restart, copy it there too.

macOS / Linux / Git Bash:

```bash
tmp="$(mktemp -d)"
git clone --depth 1 https://github.com/ofeklevy11/hyperframes-site-animation-skill.git "$tmp/repo"
mkdir -p ~/.agents/skills
cp -R "$tmp/repo/skills/hyperframes-site-animation" ~/.agents/skills/
```

Windows PowerShell:

```powershell
$tmp = Join-Path $env:TEMP ("hf-site-skill-" + [guid]::NewGuid())
git clone --depth 1 https://github.com/ofeklevy11/hyperframes-site-animation-skill.git $tmp
New-Item -ItemType Directory -Force "$HOME\.agents\skills" | Out-Null
Copy-Item -Recurse -Force "$tmp\skills\hyperframes-site-animation" "$HOME\.agents\skills\"
```

**Verify:** `~/.agents/skills/hyperframes-site-animation/SKILL.md` exists. Start a new Codex
session; the skill can be called as `$hyperframes-site-animation`.

## C. Other agents

Copy `skills/hyperframes-site-animation/` into your agent's skills folder (for many agents
`~/.agents/skills/`), or read `skills/hyperframes-site-animation/SKILL.md` directly and
follow it. Its HyperFrames setup has a section for other agents.

## After installing: run it with the user

1. Tell the user in one line that the skill is installed.
2. Load the skill and start at its **Step 1** (detect the environment). Go through all the
   steps with the user: connect HyperFrames, have them sign in to their own HeyGen account in
   the browser, verify the connection, then build the animation inside their website.
3. If you could not load the skill in this session (it needs a restart), read
   `skills/hyperframes-site-animation/SKILL.md` from the repo and follow it now, and tell
   the user that after a restart it will also be available by name.

## Uninstall

* Claude Code plugin: `claude plugin uninstall hyperframes-site-animation@hyperframes-site-animation`
* Codex plugin: `codex plugin remove hyperframes-site-animation@hyperframes-site-animation`
* Manual copy: delete the `hyperframes-site-animation` folder from the skills folder.
