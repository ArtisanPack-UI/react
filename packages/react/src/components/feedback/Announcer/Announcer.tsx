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
 * React never writes into them: `attachAnnouncer` from
 * `@artisanpack-ui/behavior` (as `useAnnouncer` does) attaches the
 * controller, which does, so a re-render never empties a region mid-sentence.
 * On the client the regions move to the end of `document.body`, marked
 * `data-live-announcer`, so a modal's `aria-hidden` on the rest of the page
 * never silences them; the controller hears `announce` events on `window`,
 * so events bubbling from anywhere still reach it.
 *
 * Anything on the page asks it to speak with a bubbling `announce` event,
 * `detail: { message, politeness? }`: `announceFrom( element, message )`
 * from `@artisanpack-ui/behavior` dispatches one. ReportShell has one built
 * in; elsewhere render it once per page.
 *
 * @packageDocumentation
 */

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import { attachAnnouncer, type Announcer as AnnouncerController } from '@artisanpack-ui/behavior';
import type { AnnounceFunction } from '@artisanpack-ui/behavior/react';

import { cx, type PartClasses } from '../../../internal/parts';
import { useIsClient } from '../../../internal/portal';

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
  /**
   * Renders the regions at the end of `document.body` (a React portal) once
   * on the client, marked `data-live-announcer`, so a modal Dialog or Drawer
   * hiding the rest of the page (`aria-hidden`) never hides them. The server
   * renders them in place. Off keeps them in place. @defaultValue `true`
   */
  portal?: boolean;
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
      portal = true,
      classes = {},
      className,
      ...rest
    },
    ref,
  ) => {
    const isClient = useIsClient();
    // The root as state: moving from in place (server, hydration) to the portal re-attaches.
    const [root, setRoot] = useState<HTMLDivElement | null>(null);
    useImperativeHandle(ref, () => root as HTMLDivElement, [root]);

    const timing = useRef({ delay, throttle, clearAfter });
    timing.current = { delay, throttle, clearAfter };
    const listenOn = useRef(listen);
    listenOn.current = listen;
    const controller = useRef<AnnouncerController | null>(null);
    // Messages said before the controller attaches (refs are set before effects run).
    const pending = useRef<Parameters<AnnounceFunction>[]>([]);

    useEffect(() => {
      if (!root) return undefined;
      // Getters, so a re-render's timing applies without re-attaching.
      const live = attachAnnouncer(root, {
        get delay() {
          return timing.current.delay;
        },
        get throttle() {
          return timing.current.throttle;
        },
        get clearAfter() {
          return timing.current.clearAfter;
        },
        listen: listenOn.current,
      });
      controller.current = live;
      const queued = pending.current;
      pending.current = [];
      for (const [message, politeness = 'polite'] of queued) live.announce(message, { politeness });
      return () => {
        live.destroy();
        if (controller.current === live) controller.current = null;
      };
    }, [root]);

    const announce = useCallback<AnnounceFunction>((message, politeness = 'polite') => {
      if (controller.current) controller.current.announce(message, { politeness });
      else pending.current.push([message, politeness]);
    }, []);
    useImperativeHandle(announceRef, () => announce, [announce]);

    // The regions have no children: React never reconciles their text, the controller owns it.
    const regions = (
      <div
        {...rest}
        ref={setRoot}
        className={cx('apui-announcer', classes.root, className)}
        data-scope="announcer"
        data-part="root"
        data-live-announcer=""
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
    return portal && isClient ? createPortal(regions, document.body) : regions;
  },
);

Announcer.displayName = 'Announcer';
