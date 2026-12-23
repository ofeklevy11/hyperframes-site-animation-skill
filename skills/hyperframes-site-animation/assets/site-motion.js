/*
 * site-motion.js (MIT, part of hyperframes-site-animation-skill)
 *
 * Starts an in-page animation only when it is actually on screen, pauses it when it
 * leaves the screen or the tab is hidden, and never autoplays for visitors who asked
 * for reduced motion. Works with three kinds of targets:
 *
 *   1. <hyperframes-player>  (mode A, live composition)
 *   2. a GSAP timeline        (mode B, native timeline)  pass { timeline }
 *   3. <video data-src="...">  (mode C, rendered video)   the src is attached on first view
 *
 * Usage (ES module):
 *   import { attachSiteMotion } from "./site-motion.js";
 *   const motion = attachSiteMotion(document.querySelector("hyperframes-player"));
 *   // later, on unmount:
 *   motion.destroy();
 *
 * Options:
 *   threshold   share of the element that must be visible to play (default 0.35)
 *   once        play once, then rest on the end frame (default false)
 *   timeline    a paused GSAP timeline to drive instead of the element
 *   allowReducedMotion  play even when the visitor prefers reduced motion (default false)
 *   onState     callback({ playing, reduced }) for your own play/pause button
 */
export function attachSiteMotion(el, options = {}) {
  const {
    threshold = 0.35,
    once = false,
    timeline = null,
    allowReducedMotion = false,
    onState = () => {},
  } = options;

  if (!el) throw new Error("attachSiteMotion: element not found");

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isPlayer = el.tagName && el.tagName.toLowerCase() === "hyperframes-player";
  const isVideo = el instanceof HTMLVideoElement;

  let visible = false;
  let finished = false;
  let destroyed = false;
  let userPaused = false;

  const reduced = () => motionQuery.matches && !allowReducedMotion;

  function attachVideoSource() {
    if (!isVideo || el.getAttribute("src")) return;
    const small = el.dataset.srcSmall;
    const useSmall = small && window.matchMedia("(max-width: 640px)").matches;
    const src = useSmall ? small : el.dataset.src;
    if (src) el.setAttribute("src", src);
  }

  function play() {
    if (destroyed || finished || userPaused || reduced()) return;
    if (timeline) {
      timeline.play();
    } else if (isVideo) {
      attachVideoSource();
      const p = el.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else if (isPlayer) {
      // The player may still be loading the composition; play once it is ready.
      if (el.ready) el.play();
      else el.addEventListener("ready", () => visible && !document.hidden && play(), { once: true });
    }
    onState({ playing: true, reduced: false });
  }

  function pause() {
    if (timeline) timeline.pause();
    else if (typeof el.pause === "function") el.pause();
    onState({ playing: false, reduced: reduced() });
  }

  function update() {
    if (visible && !document.hidden) play();
    else pause();
  }

  // Rest on the end frame after one pass when once = true.
  function onEnded() {
    if (once) finished = true;
  }
  if (timeline) timeline.eventCallback("onComplete", onEnded);
  else el.addEventListener("ended", onEnded);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) visible = entry.intersectionRatio >= threshold;
      update();
    },
    { threshold: [0, threshold, 1] },
  );
  observer.observe(el);

  const onVisibility = () => update();
  const onMotionChange = () => {
    if (reduced()) {
      pause();
      restOnEndFrame();
    } else update();
  };
  document.addEventListener("visibilitychange", onVisibility);
  motionQuery.addEventListener("change", onMotionChange);

  // Reduced motion: show the meaningful end frame as a still instead of an empty first frame.
  function restOnEndFrame() {
    if (timeline) timeline.progress(1).pause();
    else if (isPlayer) {
      const seekEnd = () => el.seek(Math.max(0, el.duration - 0.05));
      if (el.ready) seekEnd();
      else el.addEventListener("ready", seekEnd, { once: true });
    }
  }

  if (reduced()) {
    restOnEndFrame();
    onState({ playing: false, reduced: true });
  }

  return {
    /** Manual play from your own button. Works under reduced motion too (explicit choice). */
    play() {
      userPaused = false;
      finished = false;
      if (timeline) timeline.play();
      else if (isVideo) {
        attachVideoSource();
        el.play().catch(() => {});
      } else el.play();
      onState({ playing: true, reduced: reduced() });
    },
    /** Manual pause from your own button. Stays paused until play() is called. */
    pause() {
      userPaused = true;
      pause();
    },
    /** Call before removing the element (React unmount, page change). */
    destroy() {
      destroyed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
      if (timeline) timeline.eventCallback("onComplete", null);
      else el.removeEventListener("ended", onEnded);
      pause();
    },
  };
}
