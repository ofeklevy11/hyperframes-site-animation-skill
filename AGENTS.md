# Instructions for AI agents

If a user sent you a link to this repository (or you were started inside it), the user
wants you to install the `hyperframes-site-animation` skill for yourself and then go through
it with them end to end.

1. Follow [INSTALL.md](INSTALL.md) for your environment (Claude Code, Codex, or other).
   Raw copy: https://raw.githubusercontent.com/ofeklevy11/hyperframes-site-animation-skill/main/INSTALL.md
2. Then run the skill: [skills/hyperframes-site-animation/SKILL.md](skills/hyperframes-site-animation/SKILL.md).

Safety, always:

* Never ask for or print passwords, tokens, API keys, OAuth codes or callback URLs. The user
  signs in to HeyGen in their own browser.
* Never commit, push, open a PR, deploy or publish the user's site without their explicit
  word for that action. Work on a branch or show a diff first.
* Ask before any HyperFrames cloud action that creates or renders (it can use the user's
  HeyGen credits).

## Working on this repo itself

* Layout: `.claude-plugin/` (Claude Code marketplace and plugin manifests), `.codex-plugin/`
  and `.agents/plugins/` (Codex plugin and marketplace manifests), `skills/` (the skill),
  `examples/` (a self-contained demo).
* Validate after changes: `claude plugin validate .` and
  `npx hyperframes lint examples/agent-swarm/composition`.
* Keep the skill generic: no personal data, keys, client names or private paths.
