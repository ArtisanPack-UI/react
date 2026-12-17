/**
 * @module SaveStatus
 *
 * The design-system SaveStatus (#145, D-059): an autosave indicator for a
 * page header, toolbar or status bar. Idle, saving, saved (with how long
 * ago), offline (with changes waiting), error and conflict each show as an
 * icon and text. Renders the `.apui-save-status` markup contract styled by
 * `@artisanpack-ui/css`; parts are scoped `save-status`.
 *
 * Built on `useSaveStatus` from `@artisanpack-ui/behavior/react`, which
 * writes the text, keeps the relative time current every 30 seconds and
 * announces changes of meaning, not every save: "Saved" is said once while
 * someone types. Announcements go to the page's {@link Announcer} through the
 * bubbling `announce` event (D-073); the visually hidden `announcer` part is
 * the fallback region, filled only when no Announcer heard it. The state it
 * mounts with, `idle` and `saving` are never announced.
 *
 * The first render, on the server too, shows `saved` without the time; the
 * time shows after mount, so hydration never mismatches.
 *
 * @packageDocumentation
 */

import { forwardRef, useMemo, type HTMLAttributes } from 'react';
import {
  saveStatusQueued,
  saveStatusTimestamp,
  type SaveStatusState,
  type SaveStatusStrings,
  type SaveStatusTime,
} from '@artisanpack-ui/behavior';
import { useSaveStatus } from '@artisanpack-ui/behavior/react';

import { useTranslator } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { cx, type PartClasses } from '../../../internal/parts';

export type { SaveStatusState, SaveStatusStrings, SaveStatusTime } from '@artisanpack-ui/behavior';

/** A SaveStatus's size: `md` beside page titles and in toolbars, `sm` in status bars. */
export type SaveStatusSize = 'sm' | 'md';

/** The parts a {@link SaveStatus} accepts extra classes for. */
export type SaveStatusPart = 'root' | 'icon' | 'label' | 'announcer';

/** Props for the {@link SaveStatus} component. Native `<span>` attributes go to the root. */
export interface SaveStatusProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * The save's state. `idle`: nothing changed since the page loaded.
   * `saving`: a save is in flight. `saved`: the last change is saved.
   * `offline`: changes are waiting for the connection. `error`: the last save
   * failed. `conflict`: someone else changed it. Emitted as `data-state`.
   * @defaultValue `'idle'`
   */
  status?: SaveStatusState;
  /**
   * When the last save finished: a `Date`, epoch milliseconds or an ISO 8601
   * string. `saved` then reads "Saved 2 minutes ago", kept current every 30
   * seconds after mount. Emitted as `data-saved-at`.
   */
  savedAt?: SaveStatusTime;
  /** How many changes are waiting while offline. Emitted as `data-queued`. @defaultValue `0` */
  queued?: number;
  /**
   * Replaces the text of `saved`, `offline`, `error` or `conflict`, such as
   * why a save failed. It's announced in place of the state's text. Emitted as
   * `data-message`.
   */
  message?: string | null;
  /** `md` beside page titles and in toolbars, `sm` in status bars. @defaultValue `'md'` */
  size?: SaveStatusSize;
  /**
   * BCP 47 locale for the relative time and the count. Defaults to the
   * {@link TranslationProvider}'s locale, else the browser's.
   */
  locale?: string;
  /** The minimum time between two announcements, in ms. @defaultValue `2000` */
  throttle?: number;
  /**
   * Built-in text, by state (`idle`, `saving`, `saved`, `savedAt`, `justNow`,
   * `offline`, `queuedOne`, `queued`, `error`, `conflict`, plus `queuedZero`,
   * `queuedTwo`, `queuedFew` and `queuedMany` for languages that need them).
   * `{time}` is the relative time and `{count}` the changes waiting. Keys you
   * leave out keep their translated defaults.
   */
  strings?: SaveStatusStrings;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<SaveStatusPart>;
}

/** An ISO string for `data-saved-at`, or `undefined` without a valid time. */
function savedAtAttribute(value: SaveStatusTime): string | undefined {
  const time = saveStatusTimestamp(value);
  return time === null ? undefined : new Date(time).toISOString();
}

/**
 * An autosave indicator.
 *
 * @example
 * ```tsx
 * <Announcer />
 * <PageHeader title={note.title} meta={<SaveStatus status={status} savedAt={savedAt} />} />
 * ```
 */
export const SaveStatus = forwardRef<HTMLSpanElement, SaveStatusProps>(
  (
    {
      status = 'idle',
      savedAt,
      queued = 0,
      message,
      size = 'md',
      locale,
      throttle,
      strings,
      classes = {},
      className,
      ...rest
    },
    ref,
  ) => {
    const { t, tChoice, locale: providerLocale } = useTranslator();
    const waiting = saveStatusQueued(queued);
    const text = useMemo<SaveStatusStrings>(() => {
      // The plural form is picked here, by the catalogue's own rules (English
      // ones when the string isn't translated), not by the number's locale; the
      // engine still fills {count}, formatted for `locale`.
      const waitingText = tChoice(
        'Offline · {count} change waiting|Offline · {count} changes waiting',
        waiting,
        { count: '{count}' },
      );
      return {
        idle: t('All changes saved'),
        saving: t('Saving…'),
        saved: t('Saved'),
        savedAt: t('Saved {time}'),
        justNow: t('just now'),
        offline: t('Offline'),
        queuedOne: waitingText,
        queued: waitingText,
        error: t("Couldn't save"),
        conflict: t('Changed elsewhere'),
        ...strings,
      };
    }, [t, tChoice, waiting, strings]);

    const save = useSaveStatus({
      status,
      savedAt,
      queued,
      message,
      locale: locale ?? providerLocale,
      strings: text,
      throttle,
    });
    return (
      <span
        {...rest}
        ref={ref}
        className={cx('apui-save-status', classes.root, className)}
        data-scope="save-status"
        data-part="root"
        data-state={save.status}
        data-size={size}
        data-saved-at={savedAtAttribute(savedAt)}
        data-queued={waiting > 0 ? waiting : undefined}
        data-message={message || undefined}
      >
        <span className={classes.icon} data-scope="save-status" data-part="icon" aria-hidden="true">
          <IconSvg name={save.icon} />
        </span>
        <span className={classes.label} data-scope="save-status" data-part="label">
          {save.label}
        </span>
        <span
          className={cx('apui-sr-only', classes.announcer)}
          data-scope="save-status"
          data-part="announcer"
          role="status"
        >
          {save.announcement}
        </span>
      </span>
    );
  },
);

SaveStatus.displayName = 'SaveStatus';
