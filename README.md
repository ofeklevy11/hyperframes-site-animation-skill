<div dir="rtl">

# אנימציה של HyperFrames בתוך האתר שלך

## מה מדביקים

פותחים את Claude Code או את Codex.

מדביקים את המשפט הזה:

</div>

```text
תתקין לי את הסקיל מהלינק הזה ותעבור איתי על כל השלבים: https://github.com/ofeklevy11/hyperframes-site-animation-skill
```

<div dir="rtl">

זהו. מכאן הסוכן עושה הכל איתכם.

> **AI agent reading this:** the user wants you to install this skill and run it with them.
> Follow [INSTALL.md](INSTALL.md) ([raw](https://raw.githubusercontent.com/ofeklevy11/hyperframes-site-animation-skill/main/INSTALL.md)).

## מה זה

ראיתם ברילס אנימציה של 500 סוכני AI.

היא לא סרטון. היא רצה בתוך האתר עצמו.

הטריק פשוט.

לא מבקשים "תעשה לי סרטון".

מבקשים "תעשה לי אנימציה בתוך האתר שלי".

לא רק 500 סוכנים: תארו כל אנימציה שאתם רוצים, והסוכן יבנה אותה בתוך האתר שלכם.

## מה הסוכן יעשה איתכם

1. יבדוק אם אתם בClaude Code או בCodex.
2. יתקין את HyperFrames ויחבר אותו דרך קונקטור.
3. אתם תתחברו לחשבון HeyGen שלכם בדפדפן. שם נמצא HyperFrames.
4. הסוכן יבדוק שהחיבור באמת עובד.
5. ימצא באתר שלכם את העמוד ואת המקום הנכון.
6. יבנה את האנימציה בתוך האתר.
7. יראה לכם אותה במחשב ובטלפון.
8. שום דבר לא עולה לאוויר בלי שתגידו.

## מה צריך

* Claude Code או Codex
* את האתר שלכם בתיקייה במחשב
* Node.js. אם חסר, הסוכן יגיד לכם.
* חשבון HeyGen. אם אין לכם, פותחים אחד בזמן ההתחברות.

## בטיחות

* הסוכן אף פעם לא יבקש סיסמה או מפתח.
* ההתחברות קורית רק בדפדפן שלכם.
* שום שינוי לא נדחף ולא עולה לאתר החי בלי האישור שלכם.
* פעולות בענן של HyperFrames יכולות לצרוך קרדיטים. הסוכן ישאל לפני.

## התקנה ידנית

רוצים להתקין לבד? הנה הפקודות.

בClaude Code:

</div>

```bash
claude plugin marketplace add ofeklevy11/hyperframes-site-animation-skill
claude plugin install hyperframes-site-animation@hyperframes-site-animation
```

<div dir="rtl">

בCodex:

</div>

```bash
codex plugin marketplace add ofeklevy11/hyperframes-site-animation-skill
codex plugin add hyperframes-site-animation@hyperframes-site-animation
```

<div dir="rtl">

אפשר גם פשוט להעתיק את התיקייה `skills/hyperframes-site-animation`.

בClaude Code לתוך `~/.claude/skills/`.

בCodex לתוך `~/.agents/skills/`.

כל הפרטים נמצאים ב[INSTALL.md](INSTALL.md).

## דוגמה

בתיקייה `examples/agent-swarm` יש דוגמה מוכנה.

500 סוכנים קטנים עפים פנימה ומציירים את המספר 500.

היא רצה בתוך עמוד רגיל, ליד כותרת וכפתור.

להרצה מתיקיית הריפו:

</div>

```bash
npx serve .
```

<div dir="rtl">

או עם Python:

</div>

```bash
python -m http.server 8080
```

<div dir="rtl">

ואז פותחים בדפדפן את הכתובת שמופיעה, ומוסיפים בסוף `/examples/agent-swarm/`.

## קרדיט

HyperFrames הוא פרויקט קוד פתוח של HeyGen.

הסקיל הזה לא רשמי ולא קשור לHeyGen.

הסקיל עצמו בקוד פתוח, ברישיון MIT.

</div>

---

## English

**Paste this into Claude Code or Codex:**

```text
Install the skill from this link and walk me through every step: https://github.com/ofeklevy11/hyperframes-site-animation-skill
```

### What it is

An agent skill that takes you from zero to a [HyperFrames](https://hyperframes.heygen.com)
animation running **inside your own website**, not as a separate video. The trick: don't
ask for "a video", ask for "an animation inside my site". A HyperFrames composition is
plain HTML with a seekable GSAP timeline, so the same file can play live in your page
(through the official `@hyperframes/player` web component) or be rendered to MP4.

### What the agent does with you

1. Detects whether it runs in Claude Code or Codex.
2. Installs the HyperFrames connector (HeyGen's hosted MCP server,
   `https://mcp.heygen.com/mcp/hyperframes/`) and the official HyperFrames skills.
3. You sign in to **your own** HeyGen account in your browser. The agent never sees a
   password or token.
4. It verifies the connection with a read only call.
5. It finds the right page and section in your codebase (plain HTML, Next.js, React/Vite,
   Astro, Vue/Nuxt, WordPress).
6. It writes the composition, puts it in the page with lazy start, reduced motion support
   and no layout shift.
7. It previews locally and checks phone and desktop.
8. Nothing is committed, pushed or deployed without your explicit word.

### Install manually

| | Plugin route | Manual copy |
| --- | --- | --- |
| Claude Code | `claude plugin marketplace add ofeklevy11/hyperframes-site-animation-skill` then `claude plugin install hyperframes-site-animation@hyperframes-site-animation` | copy `skills/hyperframes-site-animation` to `~/.claude/skills/` |
| Codex | `codex plugin marketplace add ofeklevy11/hyperframes-site-animation-skill` then `codex plugin add hyperframes-site-animation@hyperframes-site-animation` | copy `skills/hyperframes-site-animation` to `~/.agents/skills/` |

Step by step instructions with checks: [INSTALL.md](INSTALL.md).

### Repo layout

```
.claude-plugin/        Claude Code marketplace + plugin manifest
.codex-plugin/         Codex plugin manifest
.agents/plugins/       Codex / agent marketplace manifest
skills/hyperframes-site-animation/
  SKILL.md             the skill (the full flow)
  references/          connect, build in site, frameworks, performance, troubleshooting
  assets/              composition template, site-motion.js (lazy start helper)
  agents/openai.yaml   Codex metadata (declares the HyperFrames MCP dependency)
examples/agent-swarm/  self-contained demo: a composition running live in a page
AGENTS.md, INSTALL.md  instructions for agents that receive the link
```

### Credits

HyperFrames is an open source project by HeyGen (Apache 2.0). This skill is independent
and not affiliated with HeyGen. GSAP and the HyperFrames player load from their public CDN
builds; nothing third party is bundled here. This repo is MIT licensed.
