import { cn } from '@/lib/utils';

/**
 * Aura motion: expressive entrance (~400 ms, entrance easing), 33 ms stagger
 * between items, no stagger on exit, and nothing at all when the user prefers
 * reduced motion (every class is behind `motion-safe:`).
 * Class names are spelled out in full so Tailwind can find them.
 */
const ENTER =
  'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-400 motion-safe:ease-[cubic-bezier(0,0,0.15,1)] motion-safe:fill-mode-both';

const STAGGER = [
  'motion-safe:delay-0',
  'motion-safe:delay-33',
  'motion-safe:delay-66',
  'motion-safe:delay-99',
  'motion-safe:delay-132',
  'motion-safe:delay-165',
  'motion-safe:delay-198',
  'motion-safe:delay-231',
] as const;

/** Entrance animation for the `index`-th item in a group. */
export function enterMotion(index: number = 0): string {
  return cn(ENTER, STAGGER[Math.min(Math.max(index, 0), STAGGER.length - 1)]);
}

/** Productive feedback for hover/focus colour changes: under 200 ms, standard easing. */
export const HOVER_TRANSITION =
  'motion-safe:transition-[color,background-color,border-color,box-shadow] motion-safe:duration-150 motion-safe:ease-[cubic-bezier(0.4,0,0.15,1)]';
