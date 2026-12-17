/**
 * @module LiveIndicator
 *
 * The design-system LiveIndicator (#179, G22, D-078): a dot and one line for
 * a view that updates on its own, such as "Live · updated 3s ago". Renders
 * the `.apui-live-indicator` markup contract styled by `@artisanpack-ui/css`;
 * parts are scoped `live-indicator`.
 *
 * Built on `useLiveIndicator` from `@artisanpack-ui/behavior/react`, which
 * writes the text, keeps the relative time current (every second under a
 * minute, then every 30 seconds) and sends each pause, failure and resume
 * once to the page's Announcer through the bubbling `announce` event. It
 * owns no live region (D-073): render an {@link Announcer} once per page.
 * The state it mounts with, `hidden`, `updating` and the ticking time are
 * never announced.
 *
 * The first render, on the server too, shows the state without the time; the
 * time shows after mount, so hydration never mismatches.
 *
 * @packageDocumentation
 */

import { forwardRef, useImperativeHandle, useMemo, useRef, type HTMLAttributes } from 'react';
import {
  liveIndicatorRetryIn,
  liveIndicatorTimestamp,
  type LiveIndicatorState,
  type LiveIndicatorStrings,
} from '@artisanpack-ui/behavior';
import { useLiveIndicator } from '@artisanpack-ui/behavior/react';

import { selectPluralForm, useTranslator } from '../../../i18n/translator';
import { cx, type PartClasses } from '../../../internal/parts';

export type { LiveIndicatorState, LiveIndicatorStrings } from '@artisanpack-ui/behavior';

/** A LiveIndicator's size: `md` in page and card headers, `sm` in dense rows. */
export type LiveIndicatorSize = 'sm' | 'md';

/** The parts a {@link LiveIndicator} accepts extra classes for. */
export type LiveIndicatorPart = 'root' | 'dot' | 'label';

/** Props for the {@link LiveIndicator} component. Native `<span>` attributes go to the root. */
export interface LiveIndicatorProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * `live` updates on its own (the dot pulses); `paused` was paused by the
   * reader or after a long idle; `hidden` is paused because the tab is
   * hidden; `updating` has an update on its way; `error` means the last update
   * failed and the numbers shown are the last good ones. @defaultValue `'live'`
   */
  state?: LiveIndicatorState;
  /**
   * When the data on screen was last updated: a `Date`, epoch milliseconds or
   * an ISO 8601 string. `live`, `paused` and `error` then read how long ago.
   */
  updatedAt?: Date | number | string | null;
  /** With `error`, the seconds until the next try, for the announcement. */
  retryIn?: number | null;
  /** `md` in page and card headers, `sm` in dense rows and small widgets. @defaultValue `'md'` */
  size?: LiveIndicatorSize;
  /**
   * BCP 47 locale for the relative time and the retry count. Defaults to the
   * {@link TranslationProvider}'s locale, else the browser's.
   */
  locale?: string;
  /**
   * Sends each pause, failure and resume to the page's Announcer. Turn it
   * off when the page announces these itself, or for a second indicator of
   * the same feed. @defaultValue `true`
   */
  announce?: boolean;
  /**
   * Built-in text, by name (`live`, `liveAt`, `paused`, `pausedAt`, `hidden`,
   * `updating`, `error`, `errorAt`, `justNow`, `announcePaused`,
   * `announceResumed`, `announceError`, `announceErrorOne`,
   * `announceErrorNow`). `{time}` is the relative time and `{seconds}` the
   * retry wait. `announceError` may hold more plural forms separated by `|`
   * (D-093), and `announceErrorOne` is its form for one second. Keys you
   * leave out keep their translated defaults.
   */
  strings?: LiveIndicatorStrings;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<LiveIndicatorPart>;
}

/** An ISO string for `data-updated-at`, or `undefined` without a valid time. */
function updatedAtAttribute(value: LiveIndicatorProps['updatedAt']): string | undefined {
  const time = liveIndicatorTimestamp(value);
  return time === null ? undefined : new Date(time).toISOString();
}

/**
 * The status of a view that updates on its own.
 *
 * @example
 * ```tsx
 * <Announcer />
 * <LiveIndicator state={state} updatedAt={updatedAt} retryIn={retryIn} />
 * ```
 */
export const LiveIndicator = forwardRef<HTMLSpanElement, LiveIndicatorProps>(
  (
    {
      state: stateProp = 'live',
      updatedAt,
      retryIn,
      size = 'md',
      locale,
      announce = true,
      strings,
      classes = {},
      className,
      ...rest
    },
    ref,
  ) => {
    const root = useRef<HTMLSpanElement>(null);
    useImperativeHandle(ref, () => root.current as HTMLSpanElement, []);

    const { t, locale: providerLocale } = useTranslator();
    const retry = liveIndicatorRetryIn(retryIn);
    const text = useMemo<LiveIndicatorStrings>(() => {
      // The retry form is picked here, by the catalogue's own plural rules
      // (English ones when the string isn't translated), not by `locale`; the
      // engine still fills {seconds}, formatted for `locale`.
      const many = t('Live updates failed. Retrying in {seconds} seconds.');
      const one = t('Live updates failed. Retrying in {seconds} second.');
      const retryText =
        retry === null
          ? undefined
          : selectPluralForm(
              many.includes('|') ? many : `${one}|${many}`,
              retry,
              many === 'Live updates failed. Retrying in {seconds} seconds.'
                ? 'en'
                : providerLocale,
            );
      return {
        live: t('Live'),
        liveAt: t('Live · updated {time}'),
        paused: t('Paused'),
        pausedAt: t('Paused · updated {time}'),
        hidden: t('Live · paused while this tab is hidden'),
        updating: t('Live · updating…'),
        error: t("Couldn't update"),
        errorAt: t('Live · last updated {time}'),
        justNow: t('just now'),
        announcePaused: t('Live updates paused.'),
        announceResumed: t('Live updates resumed.'),
        announceError: retryText ?? many,
        announceErrorOne: retryText ?? one,
        announceErrorNow: t('Live updates failed.'),
        ...strings,
      };
    }, [t, providerLocale, retry, strings]);

    const live = useLiveIndicator(root, {
      state: stateProp,
      updatedAt,
      retryIn: retry,
      locale: locale ?? providerLocale,
      strings: text,
      announce,
    });

    return (
      <span
        {...rest}
        ref={root}
        className={cx('apui-live-indicator', classes.root, className)}
        data-scope="live-indicator"
        data-part="root"
        data-state={live.state}
        data-size={size}
        data-updated-at={updatedAtAttribute(updatedAt)}
        data-retry-in={retry ?? undefined}
      >
        <span
          className={classes.dot}
          data-scope="live-indicator"
          data-part="dot"
          aria-hidden="true"
        />
        <span className={classes.label} data-scope="live-indicator" data-part="label">
          {live.label}
        </span>
      </span>
    );
  },
);

LiveIndicator.displayName = 'LiveIndicator';
