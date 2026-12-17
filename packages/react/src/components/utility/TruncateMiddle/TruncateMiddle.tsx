/**
 * @module TruncateMiddle
 *
 * The design-system TruncateMiddle (#182, G38, D-083): a long path or title
 * cut in the middle, so its folder and its slug both stay readable
 * (`/blog/2026/1…-without-cookies`). Renders the `.apui-truncate-middle`
 * markup contract styled by `@artisanpack-ui/css`; parts are scoped
 * `truncate-middle`.
 *
 * `truncateMiddleParts` from `@artisanpack-ui/behavior` splits the value on
 * whole graphemes into `start` (which the CSS cuts with an ellipsis) and
 * `end` (kept whole); together they are the value. `useTruncateMiddle` from
 * `@artisanpack-ui/behavior/react` measures it: `data-truncated` while it's
 * cut, the bubbling `truncated-change` event, the whole value in an
 * `aria-hidden` tooltip part on hover and keyboard focus, and a tab stop
 * while cut unless it sits in a link, button or widget cell. The tooltip is
 * not Tooltip's machine, which would read the value a second time.
 *
 * The whole value is the accessible name exactly once, from the visually
 * hidden `label` part; `start` and `end` are `aria-hidden`. A path is
 * `dir="ltr"` and isolated; text follows its own direction (`dir="auto"`).
 * Every value renders as text, never as markup.
 *
 * @packageDocumentation
 */

import { forwardRef, useImperativeHandle, useRef, type HTMLAttributes } from 'react';
import { truncateMiddleParts, type TruncateMiddleKind } from '@artisanpack-ui/behavior';
import { useTruncateMiddle } from '@artisanpack-ui/behavior/react';

import { cx, flag, type PartClasses } from '../../../internal/parts';

export type { TruncateMiddleKind } from '@artisanpack-ui/behavior';

/** The side a {@link TruncateMiddle}'s tooltip sits on. */
export type TruncateMiddlePlacement = 'top' | 'bottom';

/** The parts a {@link TruncateMiddle} accepts extra classes for. */
export type TruncateMiddlePart = 'root' | 'label' | 'start' | 'end' | 'tooltip';

/** Props for the {@link TruncateMiddle} component. Native `<span>` attributes go to the root. */
export interface TruncateMiddleProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The whole path or title: the accessible name and the tooltip's text, always rendered as text. */
  value: string;
  /**
   * `path` keeps the last segment (with its slash) when it fits in `end`, and
   * is always left to right; `text` keeps the last words and follows its own
   * direction. @defaultValue `'path'`
   */
  kind?: TruncateMiddleKind;
  /** The most characters the end keeps whole. @defaultValue `16` */
  end?: number;
  /** Shows the whole value in a tooltip while it's cut. @defaultValue `true` */
  tooltip?: boolean;
  /** The side the tooltip sits on. @defaultValue `'top'` */
  placement?: TruncateMiddlePlacement;
  /** Milliseconds the pointer rests before the tooltip shows; keyboard focus shows it at once. @defaultValue `400` */
  delay?: number;
  /** Called with `true` when the value starts being cut and `false` when it fits again. */
  onTruncatedChange?: (truncated: boolean) => void;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<TruncateMiddlePart>;
}

/**
 * A path or title cut in the middle.
 *
 * @example
 * ```tsx
 * <a href={`/analytics/pages?path=${encodeURIComponent(path)}`}>
 *   <TruncateMiddle value={path} />
 * </a>
 * ```
 */
export const TruncateMiddle = forwardRef<HTMLSpanElement, TruncateMiddleProps>(
  (
    {
      value,
      kind = 'path',
      end = 16,
      tooltip = true,
      placement = 'top',
      delay = 400,
      onTruncatedChange,
      classes = {},
      className,
      ...rest
    },
    ref,
  ) => {
    const root = useRef<HTMLSpanElement>(null);
    useImperativeHandle(ref, () => root.current as HTMLSpanElement, []);

    const parts = truncateMiddleParts(value, { kind, end });
    const truncated = useTruncateMiddle(root, {
      delay,
      placement,
      disabled: !tooltip,
      onTruncatedChange,
    });

    return (
      <span
        {...rest}
        ref={root}
        className={cx('apui-truncate-middle', classes.root, className)}
        data-scope="truncate-middle"
        data-part="root"
        data-kind={kind}
        data-truncated={flag(truncated)}
        dir={kind === 'path' ? 'ltr' : 'auto'}
      >
        <span
          className={cx('apui-sr-only', classes.label)}
          data-scope="truncate-middle"
          data-part="label"
        >
          {value}
        </span>
        <span
          className={classes.start}
          data-scope="truncate-middle"
          data-part="start"
          aria-hidden="true"
        >
          {parts.start}
        </span>
        <span
          className={classes.end}
          data-scope="truncate-middle"
          data-part="end"
          aria-hidden="true"
        >
          {parts.end}
        </span>
        {tooltip && (
          <span
            className={cx('apui-tooltip', classes.tooltip)}
            data-scope="truncate-middle"
            data-part="tooltip"
            data-placement={placement}
            aria-hidden="true"
            hidden
          >
            {value}
          </span>
        )}
      </span>
    );
  },
);

TruncateMiddle.displayName = 'TruncateMiddle';
