/**
 * @module DatePicker
 *
 * The design-system DatePicker (#55): a text field with a calendar popover
 * for a single date or a range, and with `time` it's DateTime (date and time
 * in one field). It runs on the behavior engine's date-picker machine
 * (`useDatePicker`) and renders the `.apui-date-picker` markup contract
 * styled by `@artisanpack-ui/css`. Values are ISO 8601 strings. A
 * comparison range (#129, D-072) can be drawn on the same calendar and
 * picked with `selecting="comparison"`.
 *
 * @packageDocumentation
 */

import {
  type DatePickerMode,
  type DatePickerSelecting,
  type DatePickerValue,
  timeOptions,
  toIso,
  useDatePicker,
} from '@artisanpack-ui/behavior/react';
import { forwardRef, useEffect, useRef, type InputHTMLAttributes, type ReactNode } from 'react';

import { useTranslator } from '../../../i18n/translator';
import { FieldError, FieldHelp, FieldLabel, useFieldIds } from '../../../internal/field';
import { IconSvg } from '../../../internal/icon';
import { mergePartProps } from '../../../internal/merge';
import { cx, flag, hasContent, type PartClasses } from '../../../internal/parts';
import { Portal } from '../../../internal/portal';
import { Button } from '../Button/Button';

export type { DatePickerMode, DatePickerSelecting, DatePickerValue };

const dayNumber = (iso: string) => {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number) as [number, number, number];
  return Date.UTC(year, month - 1, day) / 86_400_000;
};

/** Whether a same-length pick's result really spans as many days as the value. */
function sameLength(comparison: string[], value: string[]): boolean {
  if (value.length < 2 || !value[0] || !value[1]) return true;
  if (comparison.length < 2 || !comparison[0] || !comparison[1]) return false;
  const length = (from: string, to: string) => Math.abs(dayNumber(to) - dayNumber(from));
  return length(comparison[0], comparison[1]) === length(value[0], value[1]);
}

/** Control height of a {@link DatePicker}. */
export type DatePickerSize = 'sm' | 'md' | 'lg';

/** The parts a {@link DatePicker} accepts extra classes for. */
export type DatePickerPart =
  | 'root'
  | 'label'
  | 'required'
  | 'box'
  | 'trigger'
  | 'control'
  | 'hint'
  | 'timeZone'
  | 'error'
  | 'positioner'
  | 'content'
  | 'view'
  | 'viewControl'
  | 'prevTrigger'
  | 'rangeText'
  | 'nextTrigger'
  | 'table'
  | 'tableHead'
  | 'tableRow'
  | 'tableHeader'
  | 'tableBody'
  | 'tableCell'
  | 'tableCellTrigger'
  | 'time'
  | 'timeLabel'
  | 'timeList'
  | 'timeOption'
  | 'footer';

/** Props for the {@link DatePicker} component. Native `<input>` attributes go to the (first) text input. */
export interface DatePickerProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'type' | 'prefix'
> {
  /** The ISO value (controlled): `2026-11-12`, `2026-11-12T11:00` with `time`, or two dates with `mode="range"`. Pair it with `onValueChange`. */
  value?: DatePickerValue;
  /** The initial value of an uncontrolled date picker. */
  defaultValue?: DatePickerValue;
  /** Called with the ISO value when a day, a time or typed text changes it. */
  onValueChange?: (value: DatePickerValue) => void;
  /** One date, or a range of two. Emitted as `data-mode`. @defaultValue `'single'` */
  mode?: DatePickerMode;
  /** Date and time (DateTime): adds the time list. Single mode only. Emitted as `data-time`. @defaultValue `false` */
  time?: boolean;
  /** Minutes between the times in the time list. @defaultValue `30` */
  step?: number;
  /** The IANA time zone, shown under the field in time mode and used for today's date. */
  timeZone?: string;
  /** BCP 47 locale for month and weekday names, the first day of the week and the default pattern. @defaultValue the `TranslationProvider` locale, else `'en-US'` */
  locale?: string;
  /** The earliest date that can be chosen, ISO. */
  min?: string;
  /** The latest date that can be chosen, ISO. */
  max?: string;
  /** Dates that can't be chosen, ISO. */
  disabledDates?: string[];
  /** First day of the week, 0 (Sunday) to 6. Follows the locale unless set. */
  weekStartsOn?: number;
  /** The text pattern, with `yyyy`, `MM` and `dd` (`dd.MM.yyyy`). Follows the locale unless set. */
  format?: string;
  /** Control height. Emitted as `data-size`. @defaultValue `'md'` */
  size?: DatePickerSize;
  /** The visible label, linked to the (first) input. */
  label?: ReactNode;
  /** Help text under the field. Show the expected format here. */
  hint?: ReactNode;
  /** Validation message. Marks the field invalid. */
  error?: string;
  /** Marks the field invalid without a message. @defaultValue `false` */
  invalid?: boolean;
  /** Read-only: focusable, the calendar doesn't open. @defaultValue `false` */
  readonly?: boolean;
  /** Submits the ISO value under this name in a hidden input (two, `name[]`, in range mode). */
  name?: string;
  /** Whether the calendar is open (controlled). Pair it with `onOpenChange`. Emitted as `data-state`. */
  open?: boolean;
  /** The initial state of an uncontrolled popover. @defaultValue `false` */
  defaultOpen?: boolean;
  /** Called when the popover opens or closes itself. Setting `open` doesn't call it. */
  onOpenChange?: (open: boolean) => void;
  /** Renders the popover at the end of the body (a React portal). Off renders it in place. @defaultValue `true` */
  portal?: boolean;
  /** A row under the calendar, such as a summary and an Apply button. */
  footer?: ReactNode;
  /** The calendar button's accessible name. Translate it. @defaultValue `'Choose date'` (`'Choose date and time'` with `time`) */
  triggerLabel?: string;
  /** The previous-month button's name. @defaultValue `'Previous month'` */
  previousLabel?: string;
  /** The next-month button's name. @defaultValue `'Next month'` */
  nextLabel?: string;
  /** The popover's name. @defaultValue `'Calendar'` */
  calendarLabel?: string;
  /** The time list's name and heading. @defaultValue `'Time'` */
  timeLabel?: string;
  /** The end input's name in range mode. @defaultValue `'End date'` */
  endLabel?: string;
  /** The time-zone line; `{zone}` stands for the zone. @defaultValue `'Time zone: {zone}'` */
  timeZoneLabel?: string;
  /**
   * A comparison range drawn on the same calendar as the value (D-072): two
   * ISO dates, or one while its end is being picked. Its days get a dashed
   * edge over a hatch (`data-comparison`, `data-comparison-start`,
   * `data-comparison-end`) and each day's name ends with `comparisonLabel`.
   * Pair it with `onComparisonChange`.
   */
  comparison?: string[] | null;
  /**
   * Which range a picked day sets: the value (`range`), or the `comparison`.
   * While it's `comparison`, a click, Enter or Space on a day sets the
   * comparison instead and the calendar stays open. Emitted as
   * `data-selecting` on the root and the grid. @defaultValue `'range'`
   */
  selecting?: DatePickerSelecting;
  /**
   * With `selecting="comparison"`, one picked day starts a whole comparison
   * as long as the value. A range that would run past `min` or `max`, or over
   * an unavailable day, isn't picked. @defaultValue `false`
   */
  matchLength?: boolean;
  /** Added after a comma to the name of each day in the comparison range. @defaultValue `'comparison range'` */
  comparisonLabel?: string;
  /**
   * Announced when a picked day starts the comparison; `{start}` stands for
   * the day. @defaultValue `'Comparison range starts {start}'`
   */
  comparisonStartedLabel?: string;
  /**
   * Announced when the comparison's end is picked; `{start}` and `{end}`
   * stand for its days. @defaultValue `'Comparison range: {start} to {end}'`
   */
  comparisonPickedLabel?: string;
  /**
   * Announced, with `matchLength`, when a picked day would start a comparison
   * past `min` or `max` or over an unavailable day.
   * @defaultValue `'That range goes past the dates you can pick'`
   */
  comparisonRefusedLabel?: string;
  /** Called with the ISO dates when a picked day changes the comparison: one while its end is still to pick, then two. */
  onComparisonChange?: (comparison: string[]) => void;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<DatePickerPart>;
}

/**
 * A text field with a calendar popover for a single date or a range, and
 * with `time` a date and time. Typing a date always works; the calendar is an
 * aid. The ref points at the (first) native `<input>`.
 *
 * @example
 * ```tsx
 * const [moveIn, setMoveIn] = useState<DatePickerValue>(null);
 * <DatePicker label="Move-in date" hint="MM/DD/YYYY" value={moveIn} onValueChange={setMoveIn} />
 * ```
 */
export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      mode = 'single',
      time = false,
      step = 30,
      timeZone,
      locale: localeProp,
      min,
      max,
      disabledDates,
      weekStartsOn,
      format,
      size = 'md',
      label,
      hint,
      error,
      invalid = false,
      disabled = false,
      readonly,
      readOnly,
      required = false,
      placeholder,
      name,
      open,
      defaultOpen,
      onOpenChange,
      portal = true,
      footer,
      triggerLabel,
      previousLabel: previousLabelProp,
      nextLabel: nextLabelProp,
      calendarLabel: calendarLabelProp,
      timeLabel: timeLabelProp,
      endLabel: endLabelProp,
      timeZoneLabel: timeZoneLabelProp,
      comparison,
      selecting,
      matchLength,
      comparisonLabel: comparisonLabelProp,
      comparisonStartedLabel: comparisonStartedLabelProp,
      comparisonPickedLabel: comparisonPickedLabelProp,
      comparisonRefusedLabel: comparisonRefusedLabelProp,
      onComparisonChange,
      classes = {},
      className,
      id: explicitId,
      'aria-describedby': callerDescribedBy,
      ...rest
    },
    ref,
  ) => {
    const { t, locale: translatorLocale } = useTranslator();
    const previousLabel = previousLabelProp ?? t('Previous month');
    const nextLabel = nextLabelProp ?? t('Next month');
    const calendarLabel = calendarLabelProp ?? t('Calendar');
    const timeLabel = timeLabelProp ?? t('Time');
    const endLabel = endLabelProp ?? t('End date');
    const timeZoneLabel = timeZoneLabelProp ?? t('Time zone: {zone}');
    const comparisonLabel = comparisonLabelProp ?? t('comparison range');
    const comparisonStartedLabel =
      comparisonStartedLabelProp ?? t('Comparison range starts {start}');
    const comparisonPickedLabel =
      comparisonPickedLabelProp ?? t('Comparison range: {start} to {end}');
    const comparisonRefusedLabel =
      comparisonRefusedLabelProp ?? t('That range goes past the dates you can pick');
    const locale = localeProp ?? translatorLocale ?? 'en-US';
    const isReadonly = readonly ?? readOnly ?? false;
    const isInvalid = invalid || Boolean(error);
    const isRange = mode === 'range';
    const hasTime = time && !isRange;
    const zoneText = hasTime && timeZone ? timeZoneLabel.replace('{zone}', timeZone) : undefined;
    const { id, helpId, errorId } = useFieldIds(
      explicitId,
      { suffix: 'hint', content: hint },
      error,
      undefined,
    );
    const zoneId = zoneText ? `${id}-time-zone` : undefined;
    const describedBy =
      [helpId, zoneId, errorId, callerDescribedBy].filter(Boolean).join(' ') || undefined;

    /*
     * A refused pick (above) is announced as one: the behavior's success
     * sentence, which follows at once, is rewritten before the Announcer reads it.
     */
    const refused = useRef(false);
    const refusedText = comparisonRefusedLabel;
    useEffect(() => {
      if (selecting !== 'comparison' || !matchLength) return;
      const onAnnounce = (event: Event) => {
        if (!refused.current) return;
        const content = document.getElementById(`${id}-content`);
        if (!content || !(event.target instanceof Node) || !content.contains(event.target)) return;
        refused.current = false;
        const detail = (event as CustomEvent<{ message?: string }>).detail;
        if (detail) detail.message = refusedText;
      };
      window.addEventListener('announce', onAnnounce, true);
      return () => window.removeEventListener('announce', onAnnounce, true);
    }, [selecting, matchLength, id, refusedText]);

    const api = useDatePicker({
      id,
      ids: {
        root: `${id}-root`,
        control: `${id}-box`,
        trigger: `${id}-trigger`,
        positioner: `${id}-positioner`,
        content: `${id}-content`,
        input: (index) => (index ? `${id}-${index}` : id),
        label: () => `${id}-label`,
        prevTrigger: () => `${id}-prev-trigger`,
        nextTrigger: () => `${id}-next-trigger`,
        table: () => `${id}-table`,
      },
      value,
      defaultValue,
      onValueChange: (details) => onValueChange?.(details.value),
      open,
      defaultOpen,
      onOpenChange: (details) => onOpenChange?.(details.open),
      mode,
      time: hasTime,
      locale,
      timeZone,
      min,
      max,
      disabledDates,
      weekStartsOn,
      format,
      disabled,
      readOnly: isReadonly,
      required,
      invalid: isInvalid,
      placeholder,
      comparison,
      selecting,
      matchLength,
      onComparisonChange: (details) => {
        // behavior 1.1.0 reports a refused same-length pick as a success when the
        // old comparison starts on the picked day: it hands back the old range.
        if (
          matchLength &&
          !sameLength(
            details.value,
            api.value.map((date) => toIso(date)),
          )
        ) {
          refused.current = true;
          setTimeout(() => (refused.current = false));
          return;
        }
        onComparisonChange?.(details.value);
      },
      labels: {
        trigger: triggerLabel ?? (hasTime ? t('Choose date and time') : t('Choose date')),
        previous: previousLabel,
        next: nextLabel,
        calendar: calendarLabel,
        comparison: comparisonLabel,
        comparisonPicked: comparisonPickedLabel,
        comparisonStarted: comparisonStartedLabel,
        comparisonRefused: comparisonRefusedLabel,
      },
    });

    const iso = api.value.map((date) => toIso(date, hasTime));

    return (
      <div
        {...api.getRootProps()}
        className={cx('apui-date-picker', classes.root, className)}
        data-size={size}
        data-mode={mode}
        data-time={flag(hasTime)}
        data-invalid={flag(isInvalid)}
        data-disabled={flag(disabled)}
        data-readonly={flag(isReadonly)}
      >
        <FieldLabel
          scope="date-picker"
          htmlFor={id}
          label={label}
          required={required}
          className={classes.label}
          requiredClassName={classes.required}
        />
        <div {...api.getControlProps()} className={classes.box}>
          <button {...api.getTriggerProps()} className={classes.trigger}>
            <IconSvg name={hasTime ? 'calendar-days' : 'calendar'} />
          </button>
          <input
            {...mergePartProps(rest, api.getInputProps({ index: 0 }))}
            ref={ref}
            className={classes.control}
            aria-describedby={describedBy}
          />
          {isRange ? (
            <>
              <span aria-hidden="true">–</span>
              <input
                {...api.getInputProps({ index: 1 })}
                className={classes.control}
                aria-label={endLabel}
                aria-describedby={describedBy}
              />
            </>
          ) : null}
        </div>
        {name !== undefined && name !== '' ? (
          isRange ? (
            <>
              <input
                type="hidden"
                name={`${name}[]`}
                value={iso[0] ?? ''}
                disabled={disabled || undefined}
              />
              <input
                type="hidden"
                name={`${name}[]`}
                value={iso[1] ?? ''}
                disabled={disabled || undefined}
              />
            </>
          ) : (
            <input
              type="hidden"
              name={name}
              value={iso[0] ?? ''}
              disabled={disabled || undefined}
            />
          )
        ) : null}
        <FieldHelp scope="date-picker" part="hint" id={helpId} className={classes.hint}>
          {hint}
        </FieldHelp>
        {zoneText ? (
          <p
            className={classes.timeZone}
            data-scope="date-picker"
            data-part="time-zone"
            id={zoneId}
          >
            {zoneText}
          </p>
        ) : null}
        <FieldError scope="date-picker" id={errorId} message={error} className={classes.error} />
        <Portal enabled={portal}>
          <div {...api.getPositionerProps()} className={classes.positioner}>
            <div {...api.getContentProps()} className={classes.content} data-time={flag(hasTime)}>
              <div {...api.getViewProps()} className={classes.view}>
                <div {...api.getViewControlProps()} className={classes.viewControl}>
                  <Button
                    {...api.getPrevTriggerProps()}
                    variant="ghost"
                    color="neutral"
                    size="sm"
                    iconOnly
                    leadingIcon="chevron-left"
                    aria-label={previousLabel}
                    className={classes.prevTrigger}
                  />
                  <span {...api.getRangeTextProps()} className={classes.rangeText}>
                    {api.visibleRangeText.start}
                  </span>
                  <Button
                    {...api.getNextTriggerProps()}
                    variant="ghost"
                    color="neutral"
                    size="sm"
                    iconOnly
                    leadingIcon="chevron-right"
                    aria-label={nextLabel}
                    className={classes.nextTrigger}
                  />
                </div>
                <table {...api.getTableProps()} className={classes.table}>
                  <thead {...api.getTableHeadProps()} className={classes.tableHead}>
                    <tr {...api.getTableRowProps()} className={classes.tableRow}>
                      {api.weekDays.map((weekDay, index) => (
                        <th
                          key={index}
                          {...api.getTableHeaderProps()}
                          scope="col"
                          abbr={weekDay.long}
                          className={classes.tableHeader}
                        >
                          {weekDay.short}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody {...api.getTableBodyProps()} className={classes.tableBody}>
                    {api.weeks.map((week, row) => (
                      <tr key={row} {...api.getTableRowProps()} className={classes.tableRow}>
                        {week.map((day) => (
                          <td
                            key={toIso(day)}
                            {...api.getDayTableCellProps({ value: day })}
                            className={classes.tableCell}
                          >
                            <div
                              {...api.getDayTableCellTriggerProps({ value: day })}
                              className={classes.tableCellTrigger}
                            >
                              {day.day}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {hasTime ? (
                <div className={classes.time} data-scope="date-picker" data-part="time">
                  <span
                    className={classes.timeLabel}
                    data-scope="date-picker"
                    data-part="time-label"
                    aria-hidden="true"
                  >
                    {timeLabel}
                  </span>
                  <div
                    {...api.getTimeListProps({ label: timeLabel, id: `${id}-time-list` })}
                    className={classes.timeList}
                  >
                    {timeOptions(step).map((option) => (
                      <div
                        key={option.value}
                        {...api.getTimeOptionProps({
                          value: option.value,
                          step,
                          id: `${id}-time-${option.value.replace(':', '')}`,
                        })}
                        className={classes.timeOption}
                      >
                        {option.label}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
              {hasContent(footer) ? (
                <div className={classes.footer} data-scope="date-picker" data-part="footer">
                  {footer}
                </div>
              ) : null}
            </div>
          </div>
        </Portal>
      </div>
    );
  },
);

DatePicker.displayName = 'DatePicker';
