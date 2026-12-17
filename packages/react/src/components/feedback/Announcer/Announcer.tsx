/**
 * @module Announcer
 *
 * The design-system Announcer (#175, D-073): the page's one live region.
 * Filter changes, refreshed headline numbers and status changes are read
 * through it, once, as whole sentences; no widget has a live region of its
 * own. Renders the `.apui-announcer` markup contract styled by
 * `@artisanpack-ui/css` (visually hidden); parts are scoped `announcer`.
 *
 * Both regions render empty with the page, so the first message is read.
 * React never writes into them: `useAnnouncer` from
 * `@artisanpack-ui/behavior/react` attaches the controller, which does, so a
 * re-render never empties a region mid-sentence.
 *
 * Anything on the page asks it to speak with a bubbling `announce` event,
 * `detail: { message, politeness? }`: `announceFrom( element, message )`
 * from `@artisanpack-ui/behavior` dispatches one. ReportShell has one built
 * in; elsewhere render it once per page.
 *
 * @packageDocumentation
 */

import { forwardRef, useImperativeHandle, useRef, type HTMLAttributes, type Ref } from 'react';
import { useAnnouncer, type AnnounceFunction } from '@artisanpack-ui/behavior/react';

import { cx, type PartClasses } from '../../../internal/parts';

export type { AnnounceFunction } from '@artisanpack-ui/behavior/react';

/** The parts an {@link Announcer} accepts extra classes for. */
export type AnnouncerPart = 'root' | 'polite' | 'assertive';

/** Where an {@link Announcer} hears `announce` events. */
export type AnnouncerListen = 'window' | 'none';

/** Props for the {@link Announcer} component. Native `<div>` attributes go to the root. */
export interface AnnouncerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * Messages arriving within this many ms of each other are read as one
   * utterance, in order; a message repeated in that window is read once.
   * @defaultValue `150`
   */
  delay?: number;
  /**
   * The least time between two utterances of the same politeness, in ms.
   * What arrives meanwhile is read together afterwards. @defaultValue `0`
   */
  throttle?: number;
  /**
   * Empties the region this many ms after speaking, so reading the page later
   * doesn't find a stale sentence. `0` keeps the text. @defaultValue `7000`
   */
  clearAfter?: number;
  /**
   * `window` hears `announce` events from anywhere on the page, including
   * portalled popovers and drawers; `none` speaks only through
   * {@link AnnouncerProps.announceRef}. Read when it mounts. @defaultValue `'window'`
   */
  listen?: AnnouncerListen;
  /**
   * Receives the `announce( message, politeness? )` function, React's
   * counterpart of `announce()` on the Livewire and Vue components; the way
   * to speak when `listen` is `none`.
   */
  announceRef?: Ref<AnnounceFunction>;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<AnnouncerPart>;
}

/**
 * The page's one live region.
 *
 * @example
 * ```tsx
 * import { announceFrom } from '@artisanpack-ui/behavior';
 *
 * <Announcer />
 * <Button onClick={(event) => announceFrom(event.currentTarget, 'Link to this view copied.')}>
 *   Copy link
 * </Button>
 * ```
 */
export const Announcer = forwardRef<HTMLDivElement, AnnouncerProps>(
  (
    {
      delay,
      throttle,
      clearAfter,
      listen = 'window',
      announceRef,
      classes = {},
      className,
      ...rest
    },
    ref,
  ) => {
    const rootRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const announce = useAnnouncer(rootRef, { delay, throttle, clearAfter, listen });
    useImperativeHandle(announceRef, () => announce, [announce]);

    // The regions have no children: React never reconciles their text, the controller owns it.
    return (
      <div
        {...rest}
        ref={rootRef}
        className={cx('apui-announcer', classes.root, className)}
        data-scope="announcer"
        data-part="root"
      >
        <div
          className={classes.polite}
          data-scope="announcer"
          data-part="polite"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        />
        <div
          className={classes.assertive}
          data-scope="announcer"
          data-part="assertive"
          aria-live="assertive"
          aria-atomic="true"
        />
      </div>
    );
  },
);

Announcer.displayName = 'Announcer';
