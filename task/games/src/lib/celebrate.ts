import { prefersReducedMotion } from "./utils";

const PALETTE = ["#5b3df5", "#ff7a66", "#ffcb47", "#34cfa6", "#49aef5", "#f772b8"];

/**
 * Short confetti burst from both sides of the screen.
 * Skipped entirely when the visitor prefers reduced motion.
 * canvas-confetti is loaded lazily so it never weighs down the first paint.
 */
export async function celebrate(durationMs = 1800) {
  if (prefersReducedMotion()) return;
  const { default: confetti } = await import("canvas-confetti");
  const end = Date.now() + durationMs;
  const frame = () => {
    confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: PALETTE, disableForReducedMotion: true });
    confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: PALETTE, disableForReducedMotion: true });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}
