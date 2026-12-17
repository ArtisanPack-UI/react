/**
 * @module FilterChip
 *
 * The design-system FilterChip (#154, D-061): a compact pill in a filter bar
 * over a table, board or list. It names a filter, shows its value ("Label:
 * Bug, Docs +1") and whether it's applied, and opens a Popover panel holding
 * the filter's control (a CheckboxGroup, a RadioGroup, a Combobox). An
 * applied filter gets a clear button beside the trigger.
 *
 * Built on `useFilterChip` from `@artisanpack-ui/behavior/react`: Popover's
 * machine with the chip's trigger. Renders the `.apui-filter-chip` markup
 * contract styled by `@artisanpack-ui/css`; the chip's parts are scoped
 * `filter-chip`, and the panel keeps Popover's scope and `.apui-popover`.
 *
 * @packageDocumentation
 */

import {
  type FilterChipStrings,
  type FilterChipValue,
  useFilterChip,
} from '@artisanpack-ui/behavior/react';
import { forwardRef, useMemo, type HTMLAttributes, type ReactNode } from 'react';

import { createTranslator, type TranslateFunction, useTranslator } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { mergePartProps } from '../../../internal/merge';
import { cx, hasContent, type PartClasses } from '../../../internal/parts';
import { Portal } from '../../../internal/portal';

export type { FilterChipStrings } from '@artisanpack-ui/behavior/react';

/** The chip's side a {@link FilterChip}'s panel sits on. `start` and `end` follow the reading direction. */
export type FilterChipPlacement = 'top' | 'bottom' | 'start' | 'end';

/** The height of a {@link FilterChip}: `md` (36px) lines up with a search Input, `sm` (28px) suits dense toolbars. */
export type FilterChipSize = 'sm' | 'md';

/** The parts a {@link FilterChip} accepts extra classes for. */
export type FilterChipPart =
  | 'root'
  | 'trigger'
  | 'icon'
  | 'label'
  | 'separator'
  | 'value'
  | 'more'
  | 'indicator'
  | 'clear';

/** {@link FilterChipStrings} through a translate function. */
export function filterChipStrings(t: TranslateFunction): FilterChipStrings {
  return {
    separator: t(':'),
    join: t(', '),
    more: t('+{count}'),
    moreAccessible: t('and {count} more'),
    clear: t('Clear {label} filter'),
  };
}

/** The English defaults for {@link FilterChipStrings}. A `TranslationProvider` translates them. */
export const FILTER_CHIP_STRINGS: FilterChipStrings = filterChipStrings(createTranslator().t);

/** Props for the {@link FilterChip} component. Native `<div>` attributes go to the root. */
export interface FilterChipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The filter's name, such as "Label" or "Milestone". It names the trigger (with the value) and the panel. */
  label: string;
  /**
   * The filter's current value, as the text to show: a list, or one string.
   * Up to `maxValues` are spelled out after the label and the rest counted
   * ("+2", read as "and 2 more"). The chip is active whenever there's one.
   */
  value?: string | readonly string[];
  /**
   * Overrides whether the filter reads as applied, which otherwise follows
   * `value`: `true` for a filter without a value to show ("Has milestone"),
   * `false` to show a value without the applied look. Emitted as
   * `data-active` on the root and the trigger.
   */
  active?: boolean;
  /** How many values are spelled out before the rest are counted. @defaultValue `2` */
  maxValues?: number;
  /**
   * Shows the clear button while the filter is active. Turn it off for a
   * filter that always has a value, such as a sort order. @defaultValue `true`
   */
  clearable?: boolean;
  /** Whether the panel is open (controlled). Pair it with `onOpenChange`. */
  open?: boolean;
  /** The initial state of an uncontrolled chip. @defaultValue `false` */
  defaultOpen?: boolean;
  /** Called when the panel opens or closes itself: the trigger, Escape or an outside click. */
  onOpenChange?: (open: boolean) => void;
  /** The chip's side the panel sits on. @defaultValue `'bottom'` */
  placement?: FilterChipPlacement;
  /** Renders the panel at the end of the body (a React portal). Off renders it in place. @defaultValue `true` */
  portal?: boolean;
  /** A leading icon by name, such as `tag`. Decorative. */
  icon?: string;
  /** The chip's height. Emitted as `data-size`. @defaultValue `'md'` */
  size?: FilterChipSize;
  /** Disables the trigger and the clear button. Emitted as `data-disabled` on the root. */
  disabled?: boolean;
  /**
   * Built-in text: `separator` follows the label when there's a value,
   * `join` goes between values, `{count}` is the values not spelled out and
   * `{label}` the filter's name. Keys left out keep their (translated) defaults.
   */
  strings?: Partial<FilterChipStrings>;
  /** Called by the clear button: empty the filter here. Focus then moves to the trigger. */
  onClear?: () => void;
  /** The panel's content: the control that sets the filter. */
  children?: ReactNode;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<FilterChipPart>;
}

/**
 * A compact pill that names a filter, shows its value and opens a panel
 * holding the filter's control. The ref points at the root.
 *
 * @example
 * ```tsx
 * <FilterChip label="Label" icon="tag" value={labels} onClear={() => setLabels([])}>
 *   <CheckboxGroup label="Label" options={options} value={labels} onValueChange={setLabels} />
 * </FilterChip>
 * ```
 */
export const FilterChip = forwardRef<HTMLDivElement, FilterChipProps>(
  (
    {
      label,
      value,
      active,
      maxValues,
      clearable = true,
      open,
      defaultOpen,
      onOpenChange,
      placement = 'bottom',
      portal = true,
      icon,
      size = 'md',
      disabled = false,
      strings,
      onClear,
      children,
      classes = {},
      className,
      dir,
      ...rest
    },
    ref,
  ) => {
    const { t } = useTranslator();
    const text = useMemo<FilterChipStrings>(
      () => ({ ...filterChipStrings(t), ...strings }),
      [t, strings],
    );

    const chip = useFilterChip({
      open,
      defaultOpen,
      placement,
      // Logical placements follow the chip's own direction, not only <html dir>.
      dir: dir === 'rtl' || dir === 'ltr' ? dir : undefined,
      portalled: portal,
      onOpenChange: ({ open: next }) => onOpenChange?.(next),
      label,
      value: value as FilterChipValue,
      active,
      maxValues,
      clearable,
      onClear,
      disabled,
      size,
      strings: text,
    });

    const { summary } = chip;
    const labelProps = chip.getLabelProps();
    const hasValues = summary.values.length > 0;
    const part = (name: FilterChipPart) => ({
      'data-scope': 'filter-chip',
      'data-part': name,
      className: classes[name],
    });

    return (
      <>
        <div
          {...mergePartProps(rest, chip.getRootProps())}
          ref={ref}
          dir={dir}
          className={cx('apui-filter-chip', classes.root, className)}
        >
          <button type="button" {...chip.getTriggerProps()} className={classes.trigger}>
            {icon ? (
              <span {...part('icon')} aria-hidden="true">
                <IconSvg name={icon} />
              </span>
            ) : null}
            <span {...labelProps} className={classes.label}>
              {label}
            </span>
            {hasValues ? (
              <span {...chip.getSeparatorProps()} className={classes.separator}>
                {text.separator}
              </span>
            ) : null}
            {/* Spaces between the parts keep the accessible name readable
                ("Label: Bug and 1 more"); the flex trigger doesn't render them. */}
            {summary.text !== '' ? ' ' : null}
            {summary.text !== '' ? <span {...part('value')}>{summary.text}</span> : null}
            {summary.moreText !== '' ? ' ' : null}
            {summary.moreText !== '' ? (
              <span {...part('more')}>
                <span aria-hidden="true">{summary.moreText}</span>
                <span className="apui-sr-only">{summary.moreAccessible}</span>
              </span>
            ) : null}
            <span {...part('indicator')} aria-hidden="true">
              <IconSvg name="chevron-down" />
            </span>
          </button>
          {chip.showClear ? (
            <button {...chip.getClearProps()} className={classes.clear}>
              <IconSvg name="x" />
            </button>
          ) : null}
        </div>
        <Portal enabled={portal}>
          <div {...chip.getPositionerProps()}>
            {/* No title renders, so the chip's label always names the panel. */}
            <div
              className="apui-popover"
              {...chip.getContentProps()}
              aria-labelledby={labelProps.id as string}
            >
              <span {...chip.getArrowProps()} aria-hidden="true" />
              {hasContent(children) ? (
                <div data-scope="popover" data-part="body">
                  {children}
                </div>
              ) : null}
            </div>
          </div>
        </Portal>
      </>
    );
  },
);

FilterChip.displayName = 'FilterChip';
