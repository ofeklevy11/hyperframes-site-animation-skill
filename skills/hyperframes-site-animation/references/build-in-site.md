# The method: a HyperFrames animation inside a real page

## Why "inside the site" and not "a video"

A HyperFrames composition is a normal HTML file: DOM + CSS + one paused, seekable GSAP
timeline. HyperFrames renders that file to MP4 by seeking the timeline frame by frame. The
same file can also play **live** in a browser. So instead of exporting a video and
uploading it, you ship the composition with the site and play it in place:

* sharp at every screen size (vector and DOM, not compressed pixels),
* usually far lighter than a video file,
* uses the site's real fonts and colors,
* easy to change later: edit text or a color, no re-render.

When the scene is heavy (3D, many layers, shaders) or must look identical on weak phones,
render it to a muted MP4 instead (mode C below). Both come from the same composition.

## 1. Read the site first

Find, and write down for yourself:

* Stack and router: `package.json` dependencies (`next`, `react`, `vite`, `astro`, `vue`,
  `nuxt`, `svelte`), folders like `app/`, `pages/`, `src/pages/`, or plain `.html` files.
  WordPress: `wp-content/themes/<theme>/`.
* The static folder that is served as is: `public/` (Next.js, Vite, Astro, Nuxt `public/`),
  `static/` (SvelteKit), the site root for plain HTML, the theme folder for WordPress.
* How the site runs locally (`npm run dev`, `pnpm dev`, a static server) and on what port.
* Design tokens: CSS variables, Tailwind config, fonts in use, brand colors. Reuse them.
* Content Security Policy headers (`next.config.*`, `vercel.json`, `netlify.toml`,
  `_headers`, meta tags). The live player loads the HyperFrames runtime and GSAP from
  `cdn.jsdelivr.net` unless you self host them; a strict CSP must allow it, or self host.
* Where the target section lives: the component or template file and the exact element.

Tell the user the file path and section you plan to touch before you edit anything.

## 2. Agree on the animation (storyboard in three lines)

* **First frame**: what the visitor sees before anything moves (this is also the poster).
* **Action**: the one thing that happens.
* **End state**: the frame it rests on. It must make sense as a still.

Keep it short: 4 to 10 seconds, one idea. Use the site's real numbers and words only if
the user confirms they are true. Never invent claims, prices or stats.

Example (generic): "Dark navy panel. Hundreds of small agent dots stream in from the
edges, snap into a grid that draws the number 500, the counter under it counts 0 to 500,
and the caption 'AI agents' fades in. Rests on the full number."

## 3. Write the composition

Folder: `public/animations/<name>/index.html` (or the static folder you found). One folder
per animation. Start from `../assets/composition-template.html`.

The contract (from the official `hyperframes-core` skill; load it when installed):

* Root `<div>` with `data-composition-id="<name>"`, `data-width`, `data-height`,
  `data-duration` (seconds). Sized `width:100%; height:100%`, no hardcoded px on the root.
* No `<template>` around a standalone root.
* Exactly one `gsap.timeline({ paused: true })`, registered as
  `window.__timelines["<name>"]` (same id as `data-composition-id`).
* Deterministic: compute every frame from the timeline time. Seed random numbers. No
  `Date.now()`, no unseeded `Math.random()`, no `fetch` during playback, no
  `requestAnimationFrame` loop as the clock, no `repeat: -1`.
* For a `<canvas>` layer, drive drawing from a proxy tween so seeking redraws the exact
  frame: `tl.to(state, { t: D, duration: D, ease: "none", onUpdate: () => draw(state.t) }, 0)`.
* Do not combine a CSS `transform` and a GSAP tween on the same property. Use `fromTo`.
* Fonts: use the site's font. Inside the composition, a named `font-family` needs an
  `@font-face` to a local file (the linter checks this). System fonts need nothing.
* Right to left pages (Hebrew, Arabic): set `dir="rtl"` on the text elements, wrap Latin
  words in `<bdi>`, and check numbers are not reversed.

If the CLI is available: `npx hyperframes lint public/animations/<name>` and fix every
error. `npx hyperframes preview` opens HyperFrames Studio to scrub it.

A tip that makes the "one prompt" result good: describe the scene to yourself with the
user's brand words, then write the whole composition in one pass, then lint, preview,
and adjust timing. Do not stack many effects. One strong motion beats five weak ones.

## 4. Deliver it in the page

### Mode A: live player (default)

The official web component `@hyperframes/player` loads the composition in a sandboxed
iframe, reads its size and duration, scales it to the container and plays it. It injects
the HyperFrames runtime when the composition needs it.

```html
<!-- classic script build: registers <hyperframes-player> globally -->
<script src="https://cdn.jsdelivr.net/npm/@hyperframes/player@0.10.64/dist/hyperframes-player.global.js" defer></script>

<div class="hf-stage" style="aspect-ratio: 16 / 9">
  <hyperframes-player
    src="/animations/agents/index.html"
    poster="/animations/agents/poster.webp"
    muted loop
    disable-click-to-play
    aria-hidden="true">
  </hyperframes-player>
</div>
```

Pin the version (check the current one with `npm view @hyperframes/player version`). In a
bundled app prefer `npm install @hyperframes/player` and `import "@hyperframes/player"`
inside a client only component. Start playback with `../assets/site-motion.js` instead of
`autoplay`, so it plays only when visible and never under reduced motion.

### Mode B: native timeline (no iframe)

For a small effect that must live in the page DOM (a counter inside the real `<h2>`, a
line drawing under a heading): import GSAP from the site's own dependencies, build the same
timeline against the page elements, keep it paused, and call `play()` from the visibility
helper. The composition file stays as the source of truth and the render path.

### Mode C: rendered video

* Local: `npx hyperframes render` (needs FFmpeg) in the composition folder, then encode a
  small muted H.264 MP4 (and optionally a smaller phone version) and a WebP poster.
* Cloud through the connector: `compose` with a clear prompt, then the MP4 link from
  `get_render_status`. Ask first: this uses the user's HeyGen credits. Download the MP4 into
  the site's static folder; do not hotlink the signed URL (it expires).
* Embed as `<video muted playsinline preload="none" poster="...">` and attach the source
  only when it scrolls into view (`site-motion.js` does this for `data-src`).

## 5. Keep the page honest and usable

* Real headline, numbers and calls to action stay in the HTML of the page. The animation
  illustrates; it never carries the only copy of important text.
* `aria-hidden="true"` on the animation when its meaning is already in the page text.
  Otherwise give it a short `aria-label` or a visible caption.
* Never animate form fields, never trigger a form, never move focus.
* One animation playing at a time per viewport on long pages.
