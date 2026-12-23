# Putting the animation into each kind of site

In every case:

* The composition folder sits in the folder the site serves as static files.
* The container reserves its size with `aspect-ratio` (match `data-width / data-height`).
* Start with `assets/site-motion.js` (copy it into the site's own source or static folder).
* Pin `@hyperframes/player` to an exact version. Check the latest:
  `npm view @hyperframes/player version` (0.10.64 on 23.12.2026).

## Plain HTML / static site

```
site/
  index.html
  js/site-motion.js            (copied from assets/site-motion.js)
  animations/hero/index.html   (the composition)
```

```html
<script src="https://cdn.jsdelivr.net/npm/@hyperframes/player@0.10.64/dist/hyperframes-player.global.js" defer></script>

<div class="hf-stage" style="aspect-ratio:16/9">
  <hyperframes-player id="hero-anim" src="/animations/hero/index.html"
    muted loop disable-click-to-play aria-hidden="true"
    style="display:block;width:100%;height:100%"></hyperframes-player>
</div>

<script type="module">
  import { attachSiteMotion } from "/js/site-motion.js";
  customElements.whenDefined("hyperframes-player").then(() => {
    attachSiteMotion(document.getElementById("hero-anim"));
  });
</script>
```

The working example in `examples/agent-swarm/` of this repo uses exactly this shape.

## Next.js (App Router)

1. Composition: `public/animations/hero/index.html` (served at `/animations/hero/index.html`).
2. `npm install @hyperframes/player`
3. Copy `site-motion.js` to `lib/site-motion.js` (or `src/lib/`).
4. A client component:

```jsx
// components/HeroAnimation.jsx
"use client";
import { useEffect, useRef } from "react";
import { attachSiteMotion } from "@/lib/site-motion"; // adjust to the project's alias

export default function HeroAnimation() {
  const ref = useRef(null);
  useEffect(() => {
    let motion;
    let cancelled = false;
    import("@hyperframes/player").then(() => {
      if (!cancelled && ref.current) motion = attachSiteMotion(ref.current);
    });
    return () => {
      cancelled = true;
      motion?.destroy();
    };
  }, []);
  return (
    <div style={{ aspectRatio: "16 / 9", width: "100%" }}>
      <hyperframes-player
        ref={ref}
        src="/animations/hero/index.html"
        muted
        loop
        disable-click-to-play=""
        aria-hidden="true"
        style={{ display: "block", width: "100%", height: "100%" }}
      />
    </div>
  );
}
```

5. Use `<HeroAnimation />` inside the server page (`app/page.jsx` or the route's `page`).
   The dynamic `import()` keeps the custom element out of server rendering.
6. TypeScript: if JSX complains about `hyperframes-player`, add a declaration file:

```ts
// types/hyperframes-player.d.ts
declare namespace JSX {
  interface IntrinsicElements {
    "hyperframes-player": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
      src?: string; muted?: boolean; loop?: boolean; poster?: string;
      "disable-click-to-play"?: string;
    };
  }
}
```

   (With React 19 types use `declare module "react" { namespace JSX { ... } }` instead.)
7. If the site sets a Content Security Policy in `next.config.*` or middleware, allow
   `https://cdn.jsdelivr.net` for scripts (the player can load the HyperFrames runtime and
   the composition loads GSAP from there), or self host both files and update the URLs.

Pages Router: same component, imported with `next/dynamic` and `{ ssr: false }`.

## React with Vite (or Create React App)

Same component as Next.js without `"use client"`. Composition goes in `public/animations/`.

## Astro

* Composition in `public/animations/hero/index.html`.
* In the `.astro` page, the plain HTML snippet above works as is; put the module script in
  a `<script>` tag (Astro bundles it) and import `site-motion.js` from `src/lib/`.

## Vue / Nuxt

* Composition in `public/animations/`.
* Tell Vue the tag is a custom element (`compilerOptions.isCustomElement: tag => tag === "hyperframes-player"`;
  Nuxt: `vue.compilerOptions.isCustomElement` in `nuxt.config`).
* `onMounted` → `await import("@hyperframes/player")` → `attachSiteMotion(el)`;
  `onBeforeUnmount` → `destroy()`.

## WordPress

* Upload the composition folder into the active (child) theme, for example
  `wp-content/themes/<child-theme>/animations/hero/index.html`, or into `wp-content/uploads/`.
* Add the HTML snippet in a Custom HTML block, with `src` set to the full path of the file.
* Enqueue `site-motion.js` from the child theme (`wp_enqueue_script_module` on WordPress 6.5+,
  or a `<script type="module">` in the block).
* Never edit a parent theme directly; use a child theme or a block.

## Mode B (native timeline, no iframe) in React

```jsx
"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { attachSiteMotion } from "@/lib/site-motion";

export default function CountUp({ to = 500 }) {
  const ref = useRef(null);
  useEffect(() => {
    const counter = { n: 0 };
    const tl = gsap.timeline({ paused: true }).to(counter, {
      n: to, duration: 2, ease: "power2.out",
      onUpdate: () => { if (ref.current) ref.current.textContent = String(Math.round(counter.n)); },
    });
    const motion = attachSiteMotion(ref.current, { timeline: tl, once: true });
    return () => { motion.destroy(); tl.kill(); };
  }, [to]);
  return <span ref={ref}>{to}</span>; // server HTML already shows the real number
}
```

## Mode C (rendered video)

```html
<video class="hf-video" muted playsinline loop preload="none"
  width="1280" height="720" poster="/animations/hero/poster.webp"
  data-src="/animations/hero/hero.mp4" data-src-small="/animations/hero/hero-mobile.mp4"
  aria-hidden="true"></video>
<script type="module">
  import { attachSiteMotion } from "/js/site-motion.js";
  attachSiteMotion(document.querySelector(".hf-video"));
</script>
```

No `src` before it is on screen, so the video costs nothing until the visitor scrolls to it.
