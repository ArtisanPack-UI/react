/**
 * @module LockedField
 *
 * The design-system LockedField (#181, G61, D-082): a setting the app's
 * config fixes, shown where it would be edited. The label, then a box with a
 * lock, the value in a read-only native input and a "Set in config" badge,
 * then the reason naming the file and the config key. Renders the
 * `.apui-locked-field` markup contract styled by `@artisanpack-ui/css`;
 * parts are scoped `locked-field`.
 *
 * The value is a native `<input readonly>`, never disabled, so it stays in
 * the tab order and is read as read-only with its label; it's described by
 * the badge and the reason. It has no `name`, so a form never submits it.
 *
 * The reason is one translatable sentence with `{file}` and `{source}`
 * placeholders, split by `lockedFieldReason` from `@artisanpack-ui/behavior`:
 * text segments render as text, the file and key as `<code dir="ltr">`, never
 * as HTML.
 *
 * The lock is presentation only: the server must still refuse a change to a
 * setting the config fixes.
 *
 * @packageDocumentation
 */

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { lockedFieldReason } from '@artisanpack-ui/behavior';

import { useTranslator } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { cx, hasContent, type PartClasses } from '../../../internal/parts';

/** The box height of a {@link LockedField}, matching Input's `sm` and `md`. */
export type LockedFieldSize = 'sm' | 'md';

/** The parts a {@link LockedField} accepts extra classes for. */
export type LockedFieldPart =
  | 'root'
  | 'label'
  | 'box'
  | 'icon'
  | 'control'
  | 'badge'
  | 'reason'
  | 'source';

/**
 * Props for the {@link LockedField} component.
 *
 * `className` goes to the root; every other native attribute (`aria-*`,
 * `data-*`, `id`, …) goes to the native `<input>`. `name` is dropped, so the
 * value is never submitted.
 */
export interface LockedFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | 'size'
  | 'value'
  | 'defaultValue'
  | 'type'
  | 'name'
  | 'disabled'
  | 'readOnly'
  | 'onChange'
  | 'children'
> {
  /** The setting's name, the control's label, such as "Tenant resolver". */
  label: ReactNode;
  /** What the config sets it to, as people read it, such as "Domain" or "13 months". */
  value: string;
  /**
   * The config key that fixes it, such as `analytics.tenancy.resolver`, shown
   * as code in the reason. Without it (and without `reason`) there's no
   * reason line.
   */
  source?: string;
  /** The file the key lives in, such as `config/analytics.php`. With it, the reason names both. */
  file?: string;
  /**
   * Replaces the built reason, for a setting fixed by something other than a
   * config key: one sentence saying what fixes it and that it can't be
   * changed here.
   */
  reason?: ReactNode;
  /** Shows the badge in the box. Turn it off where the whole group says so once. @defaultValue `true` */
  badge?: boolean;
  /** The box's height. Emitted as `data-size`. @defaultValue `'md'` */
  size?: LockedFieldSize;
  /** The badge's text. @defaultValue `'Set in config'` (translated) */
  badgeLabel?: string;
  /**
   * The reason with a key only; `{source}` is the key.
   * @defaultValue `"Fixed by {source}, so it can't be changed here."` (translated)
   */
  reasonLabel?: string;
  /**
   * The reason with a file; `{file}` and `{source}` render as code in the
   * order the text puts them.
   * @defaultValue `"Fixed in {file} ({source}), so it can't be changed here."` (translated)
   */
  reasonWithFileLabel?: string;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<LockedFieldPart>;
}

/**
 * A setting the app's config fixes, shown read-only with why it can't be
 * changed here. The ref points at the native `<input>`.
 *
 * @example
 * ```tsx
 * <LockedField
 *   label="Tenant resolver"
 *   value="Domain"
 *   file="config/analytics.php"
 *   source="analytics.tenancy.resolver"
 * />
 * ```
 */
export const LockedField = forwardRef<HTMLInputElement, LockedFieldProps>(
  (
    {
      label,
      value,
      source,
      file,
      reason,
      badge = true,
      size = 'md',
      badgeLabel,
      reasonLabel,
      reasonWithFileLabel,
      classes = {},
      className,
      id: explicitId,
      'aria-describedby': callerDescribedBy,
      ...rest
    },
    ref,
  ) => {
    const { t } = useTranslator();
    const generated = useId();
    const id = explicitId ?? generated;

    // Never submitted and never disabled, whatever an untyped caller passes.
    const control = { ...rest } as Record<string, unknown>;
    delete control.name;
    delete control.disabled;

    const customReason = hasContent(reason);
    const segments = customReason
      ? []
      : lockedFieldReason({
          source,
          file,
          strings: {
            reason: reasonLabel ?? t("Fixed by {source}, so it can't be changed here."),
            reasonWithFile:
              reasonWithFileLabel ?? t("Fixed in {file} ({source}), so it can't be changed here."),
          },
        });
    const hasReason = customReason || segments.length > 0;

    const badgeId = badge ? `${id}-badge` : undefined;
    const reasonId = hasReason ? `${id}-reason` : undefined;
    const describedBy =
      [badgeId, reasonId, callerDescribedBy].filter(Boolean).join(' ') || undefined;

    return (
      <div
        className={cx('apui-locked-field', classes.root, className)}
        data-scope="locked-field"
        data-part="root"
        data-size={size}
      >
        <label className={classes.label} data-scope="locked-field" data-part="label" htmlFor={id}>
          {label}
        </label>
        <div className={classes.box} data-scope="locked-field" data-part="box">
          <span
            className={classes.icon}
            data-scope="locked-field"
            data-part="icon"
            aria-hidden="true"
          >
            <IconSvg name="lock" />
          </span>
          <input
            {...control}
            ref={ref}
            className={classes.control}
            data-scope="locked-field"
            data-part="control"
            id={id}
            type="text"
            value={value}
            readOnly
            aria-describedby={describedBy}
          />
          {badge ? (
            <span
              id={badgeId}
              className={classes.badge}
              data-scope="locked-field"
              data-part="badge"
            >
              <IconSvg name="code" aria-hidden="true" />
              {badgeLabel ?? t('Set in config')}
            </span>
          ) : null}
        </div>
        {hasReason ? (
          <p id={reasonId} className={classes.reason} data-scope="locked-field" data-part="reason">
            {customReason
              ? reason
              : segments.map((segment, index) =>
                  segment.kind === 'code' ? (
                    <code
                      key={index}
                      className={classes.source}
                      data-scope="locked-field"
                      data-part="source"
                      dir="ltr"
                    >
                      {segment.text}
                    </code>
                  ) : (
                    segment.text
                  ),
                )}
          </p>
        ) : null}
      </div>
    );
  },
);

LockedField.displayName = 'LockedField';
