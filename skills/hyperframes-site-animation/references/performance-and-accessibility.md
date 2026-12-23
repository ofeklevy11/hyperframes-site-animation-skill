# Performance, accessibility, mobile: rules and the verification checklist

## Rules while building

* **Lazy start.** Nothing plays (and no video downloads) until the animation is at least a
  third on screen. `site-motion.js` handles this. Pause when it leaves the screen or the tab
  is hidden.
* **Reduced motion.** When the visitor's system asks for reduced motion, do not autoplay.
  Show the end frame (or a poster) as a still. A visible play button is optional; if you
  add one, it must work with the keyboard.
* **No layout shift.** The container has a fixed `aspect-ratio` before anything loads.
* **Real content stays in the page.** Headline, numbers, buttons and forms are HTML in the
  page. The animation is `aria-hidden="true"` when it repeats what the text says.
* **One player per viewport.** On long pages, do not run several animations at once.
* **Phone first.** Check that small text inside the animation is still readable at 390 px
  width. If not, enlarge it inside the composition or move the text out to the page.
* **Light on the main thread.** Canvas: draw only what moves, keep particle counts
  reasonable (hundreds, not tens of thousands), cap device pixel ratio for big canvases.
  Prefer transforms and opacity for DOM motion.
* **No flashing.** Nothing should flash more than three times per second.
* **Budgets (starting points).** Live composition: the HTML itself is usually a few KB to a
  few tens of KB, plus GSAP and the player script. Rendered video: aim for a phone clip
  around 0.5 MB and a poster under about 50 KB, adjusted to the page's needs.
* **Self hosting.** If the site cannot load scripts from `cdn.jsdelivr.net` (strict CSP,
  privacy policy), copy `gsap.min.js` and the player build into the site and change the URLs.

## Verification checklist (report each line as passed, failed or not checked)

Run the site's own dev server in the background, then in a browser:

1. The page loads with no console errors.
2. Desktop 1440 px: the animation sits in the agreed spot, sized right, no overlap with text.
3. Phone 390 px: same, no horizontal scroll (`document.documentElement.scrollWidth` equals
   the viewport width), text inside the animation readable.
4. Scrolled out of view at load: it does not play until scrolled to. Scroll away: it pauses.
5. It ends or loops exactly as agreed, on a clean frame.
6. Seek check (live player): `player.seek(t)` at the start, middle and end shows the right
   frame each time (proves the composition is deterministic, so it can also be rendered).
7. Reduced motion on (DevTools → Rendering → "prefers-reduced-motion: reduce", or the OS
   setting): nothing moves; a meaningful still shows.
8. Buttons, links and forms near the animation still work; focus is never stolen.
9. `npx hyperframes lint <composition-folder>` (and `npx hyperframes check` when available)
   pass with 0 errors.
10. Optional: a Lighthouse run before and after, on the same machine, reported honestly
    (LCP, CLS, total blocking time). Never claim a speed or conversion gain you did not measure.

If a check cannot run in this environment (for example no browser tool), say so and give
the user the exact steps to check it themselves.
