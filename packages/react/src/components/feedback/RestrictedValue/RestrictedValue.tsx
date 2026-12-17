/**
 * @module RestrictedValue
 *
 * The design-system RestrictedValue (#181, G27, D-081): says that a value is
 * hidden from this viewer and what would show it, with a lock and the text.
 * Renders the `.apui-restricted-value` markup contract styled by
 * `@artisanpack-ui/css`; parts are scoped `restricted-value`.
 *
 * It's presentation only and never carries the hidden value: there's no prop
 * or slot for it, and nothing about it lands in an attribute, title or
 * tooltip. The server must not send what the viewer can't see. Use one per
 * view (a notice above the table it applies to), never one per row.
 *
 * @packageDocumentation
 */

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';

import { useTranslator } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { cx, hasContent, type PartClasses } from '../../../internal/parts';

/** The look of a {@link RestrictedValue}. */
export type RestrictedValueVariant = 'inline' | 'notice';

/** The parts a {@link RestrictedValue} accepts extra classes for. */
export type RestrictedValuePart = 'root' | 'icon' | 'text';

/**
 * Props for the {@link RestrictedValue} component. Native attributes go to
 * the root (a `<span>` inline, a `<p>` as a notice).
 */
export interface RestrictedValueProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /**
   * What is hidden and what would show it, such as "Names and emails are
   * hidden. Viewing them needs the 'View user-level data' ability; a site
   * owner can grant it." `children` replaces it.
   * @defaultValue `"Hidden. You don't have access to this."` (translated)
   */
  text?: string;
  /**
   * `inline` is a small pill with a dashed edge, under a name or in a
   * summary; `notice` is a line above the table or list it applies to.
   * Emitted as `data-variant`. @defaultValue `'inline'`
   */
  variant?: RestrictedValueVariant;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<RestrictedValuePart>;
  /** The text, replacing `text`. */
  children?: ReactNode;
}

/**
 * Says a value is hidden from this viewer, and what would show it.
 *
 * @example
 * ```tsx
 * <RestrictedValue variant="notice">
 *   Names and emails are hidden. Viewing them needs the "View user-level data" ability.
 * </RestrictedValue>
 * ```
 */
export const RestrictedValue = forwardRef<HTMLElement, RestrictedValueProps>(
  ({ text, variant = 'inline', classes = {}, className, children, ...rest }, ref) => {
    const { t } = useTranslator();
    const Root = variant === 'notice' ? 'p' : 'span';
    const content = hasContent(children)
      ? children
      : (text ?? t("Hidden. You don't have access to this."));

    return (
      <Root
        {...rest}
        ref={ref as never}
        className={cx('apui-restricted-value', classes.root, className)}
        data-scope="restricted-value"
        data-part="root"
        data-variant={variant}
      >
        <span
          className={classes.icon}
          data-scope="restricted-value"
          data-part="icon"
          aria-hidden="true"
        >
          <IconSvg name="lock" />
        </span>
        <span className={classes.text} data-scope="restricted-value" data-part="text">
          {content}
        </span>
      </Root>
    );
  },
);

RestrictedValue.displayName = 'RestrictedValue';
