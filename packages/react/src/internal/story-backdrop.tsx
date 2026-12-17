/**
 * @module internal/story-backdrop
 *
 * A stand-in photo under `--apui-backdrop-scrim`, for the stories that show
 * the glass levels (D-089). Stories only; nothing in the package imports it.
 *
 * @internal
 */

import type { ReactNode } from 'react';

/** The glass levels, from chrome to overlays. */
export const GLASS_LEVELS = ['glass-subtle', 'glass', 'glass-strong'] as const;

/** Lays `children` over a busy, photo-like backdrop and the scrim that keeps glass at WCAG AA. */
export function GlassBackdrop({
  children,
  minHeight,
}: {
  children: ReactNode;
  minHeight?: number;
}) {
  return (
    <div
      style={{
        position: 'relative',
        isolation: 'isolate',
        padding: 24,
        minHeight,
        backgroundImage: [
          'radial-gradient(circle at 20% 30%, oklch(0.85 0.12 90) 0 12%, transparent 30%)',
          'radial-gradient(circle at 75% 20%, oklch(0.55 0.18 25) 0 10%, transparent 28%)',
          'radial-gradient(circle at 60% 80%, oklch(0.35 0.08 250) 0 18%, transparent 40%)',
          'linear-gradient(135deg, oklch(0.62 0.15 230), oklch(0.72 0.14 150) 45%, oklch(0.8 0.15 70))',
        ].join(', '),
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: -1,
          background: 'var(--apui-backdrop-scrim)',
        }}
      />
      {children}
    </div>
  );
}
