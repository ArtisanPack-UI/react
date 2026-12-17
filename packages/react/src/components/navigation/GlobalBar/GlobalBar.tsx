/**
 * @module GlobalBar
 *
 * The design-system GlobalBar (#130; design-system #176, D-074, G17, G63):
 * a report's scope and filters in one card above the page header, and under
 * it, while a report mode is on, the mode strip. Row one holds the site, the
 * date range, the comparison, extra scope controls, the time zone and Copy
 * link; row two the filters as removable chips with Add filter and Clear all.
 *
 * The state is a `ReportState` from `@artisanpack-ui/behavior`'s report-state
 * helpers, which round-trips through the URL (`parseReportState`,
 * `serializeReportState`). Every committed change pushes one history entry
 * (`pushReportState`), so Back undoes it, and is announced once through the
 * page's Announcer with a bubbling `announce` event. The behavior engine's
 * GlobalBar controller (`useGlobalBar`) folds chips that would wrap into
 * "+N more", copies the link (with its fallback panel) and moves focus after
 * a removal. Renders the `.apui-global-bar` markup contract styled by
 * `@artisanpack-ui/css`; parts are scoped `global-bar`.
 *
 * @packageDocumentation
 */

import {
  addReportFilter,
  clearReportFilters,
  comparisonRange,
  describeReportFilter,
  groupReportDimensions,
  parseReportState,
  pushReportState,
  REPORT_COMPARISON_PRESETS,
  REPORT_DEFAULT_OPERATORS,
  REPORT_RANGE_PRESETS,
  removeReportFilter,
  reportChangeAnnouncement,
  serializeReportState,
  reportRangeLength,
  reportToday,
  resolveReportRange,
  truncateReportValue,
  type ReportChange,
  type ReportChangeReason,
  type ReportComparison,
  type ReportComparisonPreset,
  type ReportDimension,
  type ReportFilter,
  type ReportRangePreset,
  type ReportState,
  type ReportStateStrings,
} from '@artisanpack-ui/behavior';
import {
  useFilterChip,
  useGlobalBar,
  usePopover,
  useTooltip,
} from '@artisanpack-ui/behavior/react';
import {
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type ButtonHTMLAttributes,
  type Ref,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';

import { selectPluralForm, useTranslator } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { mergePartProps } from '../../../internal/merge';
import { cx, hasContent, type PartClasses } from '../../../internal/parts';
import { Portal } from '../../../internal/portal';
import { safeHref } from '../../../internal/url';
import { Button } from '../../form/Button/Button';
import { CheckboxGroup } from '../../form/CheckboxGroup/CheckboxGroup';
import { DatePicker, type DatePickerValue } from '../../form/DatePicker/DatePicker';
import { Input } from '../../form/Input/Input';
import { Select, type SelectOption, type SelectOptionGroup } from '../../form/Select/Select';
import { Drawer } from '../../layout/Drawer/Drawer';
import { DropdownMenu, type DropdownMenuItemData } from '../../layout/DropdownMenu/DropdownMenu';

export type {
  ReportChange,
  ReportChangeReason,
  ReportComparison,
  ReportDimension,
  ReportFilter,
  ReportState,
};

/** The parts a {@link GlobalBar} accepts extra classes for. */
export type GlobalBarPart =
  | 'root'
  | 'bar'
  | 'scope'
  | 'site'
  | 'range'
  | 'comparison'
  | 'extra'
  | 'triggerDates'
  | 'timeZone'
  | 'timeZoneText'
  | 'copyLink'
  | 'copyLabel'
  | 'linkPanel'
  | 'linkInput'
  | 'filters'
  | 'filtersLabel'
  | 'filterList'
  | 'filter'
  | 'filterDimension'
  | 'filterOperator'
  | 'filterValue'
  | 'more'
  | 'moreTrigger'
  | 'moreLabel'
  | 'overflowList'
  | 'overflowItem'
  | 'addFilter'
  | 'clearAll'
  | 'sheetTrigger'
  | 'sheet'
  | 'sheetSection'
  | 'sheetHeading'
  | 'mode'
  | 'modeIcon'
  | 'modeText'
  | 'modeAction';

/** A report mode that's on, shown as the strip under the bar (G63). */
export interface GlobalBarMode {
  /** The mode's name, bold: "Bots included." */
  label: ReactNode;
  /** What it means, with the count: "9,870 bot sessions are counted in every number on this page." */
  description?: ReactNode;
  /** The way back: "Exclude bots". A link with `href`, else a button that calls `onModeExit`. */
  action?: ReactNode;
  /** Makes the action a link. Only relative, http(s), mailto, tel and sms URLs are used. */
  href?: string;
  /** An icon name, such as `bot`. Decorative. */
  icon?: string;
}

/** What Copy link reports: the URL, and whether it reached the clipboard (else the panel opened). */
export interface GlobalBarLinkCopy {
  url: string;
  copied: boolean;
}

/**
 * GlobalBar's built-in text. `{count}` is a number of filters, `{filter}` a
 * filter as read ("Country is any of United States, Germany") and `{site}`
 * the site's name. Keys you leave out keep their translated defaults.
 */
export interface GlobalBarStrings {
  filters?: string;
  filtersGroup?: string;
  addFilter?: string;
  clearAll?: string;
  clearAllCount?: string;
  more?: string;
  /**
   * The more chip's name; `{count}` is the hidden filters. May hold more
   * plural forms separated by `|`, which the locale's plural rules pick from
   * (D-093).
   */
  moreAccessible?: string;
  /** `moreAccessible` when the count is one (the locale's `one` plural category). */
  moreAccessibleOne?: string;
  /**
   * The more chip's Popover heading; `{count}` is the hidden filters. May hold
   * plural forms separated by `|`, which the locale's plural rules pick from
   * (D-093).
   */
  moreTitle?: string;
  remove?: string;
  copyLink?: string;
  copied?: string;
  copiedAnnouncement?: string;
  linkLabel?: string;
  site?: string;
  compareWith?: string;
  customRange?: string;
  custom?: string;
  sheetTitle?: string;
  sheetTrigger?: string;
  done?: string;
  operators?: Record<string, string>;
  isAnyOf?: string;
  isNoneOf?: string;
  added?: string;
  changed?: string;
  removed?: string;
  cleared?: string;
  updating?: string;
  /** React only: the range presets' names, by preset (`28d`: "Last 28 days"). */
  rangeLabels?: Partial<Record<ReportRangePreset, string>>;
  /** React only: the comparisons' names, by preset (`previous`: "Previous period"). */
  comparisonLabels?: Partial<Record<ReportComparisonPreset, string>>;
  /** React only: the date range's name in the sheet. */
  dateRange?: string;
  /** React only: the filter editor's dimension field. */
  dimension?: string;
  /** React only: the filter editor's condition field. */
  condition?: string;
  /** React only: the filter editor's value field. */
  value?: string;
  /** React only: the filter editor's button. */
  apply?: string;
  /** React only: announced when a custom range is longer than the URL keeps. `{days}` is the limit. */
  rangeTooLong?: string;
  /** React only: announced when a filter would go past the most a report keeps. `{count}` is the limit. */
  tooManyFilters?: string;
  /** React only: announced when a filter would hold more values than a report keeps. `{count}` is the limit. */
  tooManyValues?: string;
}

type Strings = Required<
  Omit<GlobalBarStrings, 'operators' | 'rangeLabels' | 'comparisonLabels'>
> & {
  operators: Record<string, string>;
  rangeLabels: Record<string, string>;
  comparisonLabels: Record<string, string>;
};

/** Props for the {@link GlobalBar} component. Native `<div>` attributes go to the root. */
export interface GlobalBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  /** The report state (controlled): site, range, timeZone, comparison, filters, view and params. Pair it with `onValueChange`. */
  value?: ReportState;
  /** The initial state of an uncontrolled bar. @defaultValue the last 28 days compared with the previous period, no filters */
  defaultValue?: ReportState;
  /**
   * Called with `{ state, reason, filter }` for every committed change: a
   * range or comparison picked, a filter added, changed or removed, all
   * filters cleared. The bar has already pushed the history entry.
   */
  onValueChange?: (change: ReportChange) => void;
  /** The dimensions packages register for filtering, merged with `mergeReportDimensions`. Add filter lists them by group. */
  dimensions?: ReportDimension[];
  /** The range presets the date range offers, before Custom range. @defaultValue `['today', '7d', '28d', '90d', 'month']` */
  ranges?: readonly string[];
  /** The comparisons offered, before Custom. @defaultValue `['off', 'previous', 'year']` */
  comparisons?: readonly string[];
  /** Today as an ISO date in the report's time zone. @defaultValue `reportToday(value.timeZone)` */
  today?: string;
  /** BCP 47 locale for the dates in the triggers. @defaultValue the `TranslationProvider` locale, else `'en-US'` */
  locale?: string;
  /** The time zone line, such as "America/Chicago · UTC−06:00". Shown whenever the state has a time zone. @defaultValue the zone */
  timeZoneLabel?: string;
  /** Shows Copy link, which copies the URL holding the whole bar. @defaultValue `true` */
  copyLink?: boolean;
  /**
   * A report mode that's on, shown as the strip under the bar:
   * `{ label, description, action, href, icon }`. An element replaces the
   * strip's content (the manifest's `mode` slot). The strip has no close
   * button: its action is the way back.
   */
  mode?: GlobalBarMode | ReactElement;
  /** Called when the strip's action is pressed and it has no `href`: turn the mode off. */
  onModeExit?: () => void;
  /** Called after Copy link copied the URL, or opened its panel when it couldn't (`copied` false). */
  onLinkCopy?: (detail: GlobalBarLinkCopy) => void;
  /** Names the bar's region. @defaultValue `'Report scope and filters'` */
  label?: string;
  /** Built-in text. Every default is translated through the catalogue. */
  strings?: GlobalBarStrings;
  /** The site picker (slot), such as a Combobox of the user's sites. Without it, the state's site shows as text. */
  site?: ReactNode;
  /** Extra scope controls after the comparison (slot), such as a segment picker. */
  scope?: ReactNode;
  /**
   * Renders the overlays (menus, popovers, the sheet) at the end of the body
   * (React portals). Off renders them in place. @defaultValue `true`
   */
  portal?: boolean;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<GlobalBarPart>;
}

const SCOPE = 'global-bar';

/** `data-scope` and `data-part` for one of the bar's parts. */
const part = (name: GlobalBarPart) => ({ 'data-scope': SCOPE, 'data-part': name });

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) =>
    values[key] === undefined ? match : String(values[key]),
  );

/** The longest range `parseReportState` keeps, in days (the behavior's `REPORT_MAX_RANGE_DAYS`, which it doesn't export). */
const MAX_RANGE_DAYS = 3660;

/** The longest filter value `parseReportState` keeps (the behavior's `REPORT_MAX_VALUE_LENGTH`). */
const MAX_VALUE_LENGTH = 500;

/** The most filters `parseReportState` keeps (the behavior's `REPORT_MAX_FILTERS`, which it doesn't export). */
const MAX_FILTERS = 20;

/** The most values one filter keeps (the behavior's `REPORT_MAX_VALUES`). */
const MAX_VALUES = 50;

/** The chip triggers the controller focuses. */
const CHIP_TRIGGER = '[data-scope="filter-chip"][data-part="trigger"]';

/**
 * The event a URL-bound bar re-reads the URL on, besides `popstate`: dispatch
 * it on `window` after changing the report's query with `pushState` or
 * `replaceState` (for example with `pushReportState`) outside the bar.
 */
const REPORT_STATE_EVENT = 'apui:report-state';

/** The URL's query, for an uncontrolled bar without `defaultValue`. Null on the server and while hydrating. */
const subscribeToHistory = (onChange: () => void) => {
  window.addEventListener('popstate', onChange);
  window.addEventListener(REPORT_STATE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(REPORT_STATE_EVENT, onChange);
  };
};
const readSearch = () => window.location.search;
const serverSearch = () => null;

const DEFAULT_STATE: ReportState = {
  site: null,
  range: { preset: '28d' },
  timeZone: null,
  comparison: 'previous',
  filters: [],
  view: {},
  params: [],
};

/**
 * A filter's chip key: its dimension and operator, which `addReportFilter`
 * keeps unique. A URL or a `value` can still hold two filters with one key.
 */
const filterKey = (filter: ReportFilter) => `${filter.dimension}:${filter.operator}`;

/** A chip's React key: its filter key, numbered from the second filter sharing it. */
const chipKey = (filters: readonly ReportFilter[], index: number) => {
  const key = filterKey(filters[index]!);
  const nth = filters.slice(0, index).filter((f) => filterKey(f) === key).length;
  return nth === 0 ? key : `${key}#${nth}`;
};

/** Whether two filters are the same: key and values, in order. */
const sameFilter = (a: ReportFilter, b: ReportFilter) =>
  filterKey(a) === filterKey(b) &&
  a.values.length === b.values.length &&
  a.values.every((value, i) => value === b.values[i]);

const isRangePreset = (value: string): value is ReportRangePreset =>
  (REPORT_RANGE_PRESETS as readonly string[]).includes(value);

const isComparisonPreset = (value: string): value is ReportComparisonPreset =>
  (REPORT_COMPARISON_PRESETS as readonly string[]).includes(value);

const utc = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month - 1, day));
};

/** "Nov 17 – Dec 14, 2026" in the locale, or one date. */
function formatDates(dates: { from: string; to: string } | null, locale: string): string {
  if (!dates) return '';
  let format: Intl.DateTimeFormat;
  try {
    format = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    return `${dates.from} – ${dates.to}`;
  }
  return dates.from === dates.to
    ? format.format(utc(dates.from))
    : format.formatRange(utc(dates.from), utc(dates.to));
}

/** The strings with their translated defaults. */
function useStrings(overrides: GlobalBarStrings | undefined): Strings {
  const { t } = useTranslator();
  return {
    filters: t('Filters'),
    filtersGroup: t('Filters, {count} active'),
    addFilter: t('Add filter'),
    clearAll: t('Clear all'),
    clearAllCount: t('Clear all {count}'),
    more: t('+{count} more'),
    moreAccessible: t('Show {count} more filters'),
    moreAccessibleOne: t('Show {count} more filter'),
    moreTitle: t('{count} more filter|{count} more filters'),
    remove: t('Remove filter: {filter}'),
    copyLink: t('Copy link'),
    copied: t('Copied'),
    copiedAnnouncement: t('Link to this view copied'),
    linkLabel: t('Link to this view'),
    site: t('Site: {site}'),
    compareWith: t('Compare with'),
    customRange: t('Custom range'),
    custom: t('Custom…'),
    sheetTitle: t('Report scope'),
    sheetTrigger: t('Filters ({count})'),
    done: t('Done'),
    isAnyOf: t('is any of'),
    isNoneOf: t('is none of'),
    added: t('Filter added: {filter}. Report updating.'),
    changed: t('Filter changed: {filter}. Report updating.'),
    removed: t('Filter removed: {filter}. Report updating.'),
    cleared: t('All filters cleared. Report updating.'),
    updating: t('Report updating.'),
    dateRange: t('Date range'),
    dimension: t('Dimension'),
    condition: t('Condition'),
    value: t('Value'),
    apply: t('Apply'),
    rangeTooLong: t('Pick a range of {days} days or less.'),
    tooManyFilters: t('A report can have up to {count} filters.'),
    tooManyValues: t('A filter can have up to {count} values.'),
    ...overrides,
    operators: {
      is: t('is'),
      is_not: t('is not'),
      contains: t('contains'),
      not_contains: t('does not contain'),
      ...overrides?.operators,
    },
    rangeLabels: {
      today: t('Today'),
      '7d': t('Last 7 days'),
      '28d': t('Last 28 days'),
      '90d': t('Last 90 days'),
      month: t('This month'),
      ...overrides?.rangeLabels,
    },
    comparisonLabels: {
      off: t('Off'),
      previous: t('Previous period'),
      year: t('Same period last year'),
      ...overrides?.comparisonLabels,
    },
  };
}

/** The report-state helpers' strings, from the bar's. */
const reportStrings = (strings: Strings): ReportStateStrings => ({
  operators: strings.operators,
  isAnyOf: strings.isAnyOf,
  isNoneOf: strings.isNoneOf,
  added: strings.added,
  changed: strings.changed,
  removed: strings.removed,
  cleared: strings.cleared,
  updating: strings.updating,
});

/**
 * A filter's three parts as people read them, the operator through the
 * strings, then the dimension's own labels, then the key.
 */
function operatorText(operator: string, dimension: ReportDimension | undefined, strings: Strings) {
  return (
    strings.operators[operator] ??
    dimension?.operatorLabels?.[operator] ??
    operator.replace(/_/g, ' ')
  );
}

/* The filter editor: Add filter's panel and each chip's */

interface FilterEditorProps {
  dimensions: ReportDimension[];
  /** The filter being edited; without it, a new one. */
  filter?: ReportFilter;
  strings: Strings;
  /** Returns false when the filter is refused (over a limit), which keeps the editor open. */
  onApply: (filter: ReportFilter) => boolean;
}

function FilterEditor({ dimensions, filter, strings, onApply }: FilterEditorProps) {
  const [dimensionKey, setDimensionKey] = useState(filter?.dimension ?? dimensions[0]?.key ?? '');
  const dimension = dimensions.find((d) => d.key === dimensionKey);
  const operators = dimension?.operators ?? REPORT_DEFAULT_OPERATORS;
  const [operator, setOperator] = useState(filter?.operator ?? operators[0] ?? 'is');
  const [values, setValues] = useState<string[]>(filter?.values ?? []);
  const seeded = filter && !dimension?.values ? filter.values.join(', ') : '';
  const [text, setText] = useState(seeded);

  // Several free-text values read "a, b"; an untouched field keeps them as they were,
  // so a value holding a comma survives an edit of the condition.
  const typed =
    filter && text === seeded
      ? filter.values
      : text
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean);
  const chosen = dimension?.values ? values : typed;
  const apply = () => {
    if (!dimensionKey || !chosen.length) return;
    onApply({
      dimension: dimensionKey,
      operator: operators.includes(operator) ? operator : (operators[0] ?? 'is'),
      values: chosen,
    });
  };

  const dimensionOptions: (SelectOption | SelectOptionGroup)[] = groupReportDimensions(
    dimensions,
  ).flatMap(({ group, dimensions: list }): (SelectOption | SelectOptionGroup)[] => {
    const options = list.map((d) => ({ value: d.key, label: d.label }));
    return group ? [{ label: group, options }] : options;
  });

  return (
    <div style={{ display: 'grid', gap: 'var(--apui-space-3)' }}>
      {filter ? null : (
        <Select
          size="sm"
          label={strings.dimension}
          placeholder=""
          options={dimensionOptions}
          value={dimensionKey}
          onValueChange={(next) => {
            const key = String(next);
            setDimensionKey(key);
            setOperator(
              (dimensions.find((d) => d.key === key)?.operators ?? REPORT_DEFAULT_OPERATORS)[0] ??
                'is',
            );
            setValues([]);
            setText('');
          }}
        />
      )}
      <Select
        size="sm"
        label={strings.condition}
        placeholder=""
        options={operators.map((op) => ({
          value: op,
          label: operatorText(op, dimension, strings),
        }))}
        value={operator}
        onValueChange={(next) => setOperator(String(next))}
      />
      {dimension?.values ? (
        <CheckboxGroup
          label={strings.value}
          options={dimension.values.map((v) => ({ value: v.value, label: v.label }))}
          value={values}
          onValueChange={(next) => setValues(next.map(String))}
        />
      ) : (
        <Input
          size="sm"
          label={strings.value}
          value={text}
          maxLength={MAX_VALUE_LENGTH}
          dir={dimension?.type === 'url' ? 'ltr' : undefined}
          onValueChange={setText}
          onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              apply();
            }
          }}
        />
      )}
      <Button size="sm" onClick={apply} disabled={!chosen.length}>
        {strings.apply}
      </Button>
    </div>
  );
}

/* One filter's chip */

interface ChipProps {
  filter: ReportFilter;
  as: 'filter' | 'overflowItem';
  dimensions: ReportDimension[];
  strings: Strings;
  portal: boolean;
  classes: PartClasses<GlobalBarPart>;
  /**
   * A copy in a sheet rendered in place, inside the bar: its item keeps the
   * part but not the scope, so the controller doesn't take its removal for
   * the row's and move focus out of the sheet.
   */
  unscoped?: boolean;
  onRemove: () => void;
  /** Returns false when the change is refused, which keeps the editor open. */
  onEdit: (next: ReportFilter) => boolean;
}

/**
 * A filter as a FilterChip (always active): the trigger reads dimension,
 * operator and value and opens the filter's editor; the clear button
 * removes it. Values past 24 characters are cut, with the full value in a
 * Tooltip and in the trigger's name.
 */
function FilterChipItem({
  filter,
  as,
  dimensions,
  strings,
  portal,
  classes,
  unscoped = false,
  onRemove,
  onEdit,
}: ChipProps) {
  const [open, setOpen] = useState(false);
  const dimension = dimensions.find((d) => d.key === filter.dimension);
  const read = describeReportFilter(filter, { dimensions, strings: reportStrings(strings) });
  const cut = truncateReportValue(read.value);
  const chip = useFilterChip({
    open,
    onOpenChange: ({ open: next }) => setOpen(next),
    portalled: portal,
    placement: 'bottom',
    label: read.text,
    active: true,
    strings: { clear: strings.remove.replace('{filter}', '{label}') },
    size: 'sm',
    onClear: onRemove,
  });

  // The full value of a cut one, in a Tooltip on the chip's trigger. The tooltip's
  // trigger props go under the chip's, so the trigger keeps the chip's scope and part.
  const chipTrigger = chip.getTriggerProps();
  const tooltip = useTooltip({
    disabled: !cut.truncated,
    ids: { trigger: typeof chipTrigger.id === 'string' ? chipTrigger.id : undefined },
  });
  const triggerProps = cut.truncated
    ? mergePartProps(tooltip.getTriggerProps() as Record<string, unknown>, chipTrigger)
    : chipTrigger;

  const trigger = (
    <button
      {...(triggerProps as ButtonHTMLAttributes<HTMLButtonElement>)}
      aria-label={cut.truncated ? read.text : undefined}
    >
      <span {...part('filterDimension')} className={classes.filterDimension}>
        {read.dimension}
      </span>{' '}
      <span {...part('filterOperator')} className={classes.filterOperator}>
        {read.operator}
      </span>{' '}
      <span
        {...part('filterValue')}
        className={classes.filterValue}
        dir={dimension?.type === 'url' ? 'ltr' : undefined}
      >
        {cut.text}
      </span>
    </button>
  );

  const Element = as === 'filter' ? 'div' : 'li';
  const content = chip.getContentProps() as HTMLAttributes<HTMLDivElement>;
  return (
    <Element
      {...(unscoped ? { 'data-part': as } : part(as))}
      data-key={filterKey(filter)}
      hidden={as === 'overflowItem' ? true : undefined}
      className={classes[as]}
    >
      <div
        {...(chip.getRootProps() as HTMLAttributes<HTMLDivElement>)}
        className="apui-filter-chip"
      >
        {trigger}
        <button {...(chip.getClearProps() as ButtonHTMLAttributes<HTMLButtonElement>)}>
          <IconSvg name="x" />
        </button>
      </div>
      {cut.truncated ? (
        <Portal enabled={portal}>
          <div {...tooltip.getPositionerProps()}>
            <div {...tooltip.getContentProps()} className="apui-tooltip" data-size="md">
              <span {...tooltip.getArrowProps()} aria-hidden="true" />
              {read.value}
            </div>
          </div>
        </Portal>
      ) : null}
      <Portal enabled={portal}>
        <div {...(chip.getPositionerProps() as HTMLAttributes<HTMLDivElement>)}>
          <div
            {...content}
            className="apui-popover"
            aria-labelledby={undefined}
            aria-label={read.text}
          >
            {open ? (
              <div data-scope="popover" data-part="body">
                <FilterEditor
                  dimensions={dimensions}
                  filter={filter}
                  strings={strings}
                  onApply={(next) => {
                    const accepted = onEdit(next);
                    if (accepted) setOpen(false);
                    return accepted;
                  }}
                />
              </div>
            ) : null}
          </div>
        </div>
      </Portal>
    </Element>
  );
}

/**
 * A report's scope and filters in one card above the page header, with the
 * report mode strip under it while a mode is on. The state is the URL: each
 * committed change pushes one history entry and is announced once through
 * the page's Announcer (the bubbling `announce` event); the bar never has a
 * live region of its own. Narrow (under 40rem of its own width), the
 * filters move into a bottom Drawer behind "Filters (N)".
 *
 * **Security.** The state comes from the URL and the client, so the server
 * must treat it as untrusted: validate dimensions and operators against the
 * registered dimensions and map dimensions to columns through that registry
 * (never interpolate a key into SQL), authorize `site` against the user's
 * sites, accept only known IANA time zones, and cap the number of filters
 * and values.
 *
 * Controlled (`value`), the bar pushes the history entry before it calls
 * `onValueChange`. Uncontrolled without `defaultValue`, it reads its state
 * from the URL and follows Back and Forward (`popstate`).
 *
 * The ref points at the root.
 *
 * @example
 * ```tsx
 * const [report, setReport] = useState(() => parseReportState(location.search, { dimensions }));
 * <GlobalBar
 *   value={report}
 *   dimensions={dimensions}
 *   timeZoneLabel="America/Chicago · UTC−06:00"
 *   onValueChange={({ state }) => setReport(state)}
 * />
 * ```
 */
export const GlobalBar = forwardRef<HTMLDivElement, GlobalBarProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      dimensions = [],
      ranges = REPORT_RANGE_PRESETS,
      comparisons = REPORT_COMPARISON_PRESETS,
      today: todayProp,
      locale: localeProp,
      timeZoneLabel,
      copyLink = true,
      mode,
      onModeExit,
      onLinkCopy,
      label,
      strings: stringsProp,
      site,
      scope,
      portal = true,
      classes = {},
      className,
      ...rest
    },
    ref,
  ) => {
    const { t, tChoice, locale: translatorLocale } = useTranslator();
    const strings = useStrings(stringsProp);
    const locale = localeProp ?? translatorLocale ?? 'en-US';
    const rootRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

    const [own, setOwn] = useState<ReportState>(defaultValue ?? DEFAULT_STATE);
    // Uncontrolled without a defaultValue, the URL is the state: read after hydration,
    // and again on Back and Forward.
    const search = useSyncExternalStore(subscribeToHistory, readSearch, serverSearch);
    const fromUrl = value === undefined && defaultValue === undefined;
    const state =
      value ?? (fromUrl && search !== null ? parseReportState(search, { dimensions }) : own);
    /**
     * The state a change starts from. A URL-bound bar reads the URL again:
     * `pushState` fires no event, so something outside may have changed it
     * since the bar rendered, and building on the rendered state would undo that.
     */
    const current = (): ReportState =>
      fromUrl && typeof window !== 'undefined'
        ? parseReportState(window.location.search, { dimensions })
        : state;
    const today = todayProp ?? reportToday(state.timeZone);
    const resolved = resolveReportRange(state.range, today);
    const compared = comparisonRange(resolved, state.comparison);

    const bar = useGlobalBar(rootRef, {
      // Copy link copies the state on show, on the current page, whatever the URL holds.
      url: () => {
        const query = serializeReportState(current());
        const { origin, pathname, hash } = window.location;
        return `${origin}${pathname}${query ? `?${query}` : ''}${hash}`;
      },
      strings: {
        more: strings.more,
        moreAccessible: strings.moreAccessible,
        moreAccessibleOne: strings.moreAccessibleOne,
        copied: strings.copied,
        copiedAnnouncement: strings.copiedAnnouncement,
      },
    });

    useEffect(() => {
      const root = rootRef.current;
      if (!root || !onLinkCopy) return;
      const onCopy = (event: Event) => onLinkCopy((event as CustomEvent<GlobalBarLinkCopy>).detail);
      root.addEventListener('link-copy', onCopy);
      return () => root.removeEventListener('link-copy', onCopy);
    }, [onLinkCopy]);

    /* Committing */

    /** The chip Add filter is adding, to ring and focus once it renders. */
    const added = useRef<string | null>(null);
    const commit = (
      next: ReportState,
      reason: ReportChangeReason,
      filter?: ReportFilter,
      { announce = true } = {},
    ) => {
      // Re-renders a URL-bound bar too, which then reads the URL just pushed.
      if (value === undefined) setOwn(next);
      pushReportState(next);
      onValueChange?.({ state: next, reason, filter });
      if (!announce) return;
      bar.current?.announce(
        reportChangeAnnouncement(
          { reason, filter },
          { dimensions, strings: reportStrings(strings) },
        ),
      );
    };

    /** A custom range too long for the URL to keep is refused, and said so. */
    const tooLong = (from: string, to: string) => {
      const [start, end] = from <= to ? [from, to] : [to, from];
      if (reportRangeLength({ from: start, to: end }) <= MAX_RANGE_DAYS) return false;
      bar.current?.announce(fill(strings.rangeTooLong, { days: MAX_RANGE_DAYS }));
      return true;
    };

    /*
     * A custom comparison is announced once: the DatePicker says "Comparison
     * range: … to …" right after it reports the pick, so the bar holds that
     * back and says it with "Report updating." in place of its own sentence.
     */
    const comparisonPickerId = `${useId()}-comparison`;
    const pendingComparison = useRef(false);
    useEffect(() => {
      const onAnnounce = (event: Event) => {
        if (!pendingComparison.current) return;
        const content = document.getElementById(`${comparisonPickerId}-content`);
        if (!content || !(event.target instanceof Node) || !content.contains(event.target)) return;
        pendingComparison.current = false;
        event.stopPropagation();
        event.preventDefault();
        const message = (event as CustomEvent<{ message?: string }>).detail?.message;
        bar.current?.announce(message ? `${message}. ${strings.updating}` : strings.updating);
      };
      window.addEventListener('announce', onAnnounce, true);
      return () => window.removeEventListener('announce', onAnnounce, true);
    }, [comparisonPickerId, bar, strings.updating]);

    const filterKeys = state.filters.map(filterKey).join('\n');
    useEffect(() => {
      const key = added.current;
      if (!key || !filterKeys.split('\n').includes(key)) return;
      added.current = null;
      // After the Add filter panel has closed and handed focus back to its trigger
      // (the popover returns it in a frame, its focus trap in a task). After an
      // unmount the controller is gone, so this does nothing.
      requestAnimationFrame(() => setTimeout(() => bar.current?.markAdded(key)));
    }, [filterKeys, bar]);

    /**
     * Whether `filters` stays within what `parseReportState` keeps, so the URL
     * never holds a state it would cut. Over a limit, the change is refused and
     * the reason announced.
     */
    const withinLimits = (filters: ReportFilter[]) => {
      if (filters.length > MAX_FILTERS) {
        bar.current?.announce(fill(strings.tooManyFilters, { count: MAX_FILTERS }));
        return false;
      }
      if (filters.some((f) => f.values.length > MAX_VALUES)) {
        bar.current?.announce(fill(strings.tooManyValues, { count: MAX_VALUES }));
        return false;
      }
      return true;
    };

    /**
     * Where the rendered chip at `index` sits in `base`, which may have changed
     * since the bar rendered; -1 once it's gone. The chip is the same occurrence
     * of the same filter there, so two filters sharing a key stay apart. Changed
     * outside, a chip whose key no other chip shares is still found by its key.
     */
    const locate = (base: ReportState, index: number) => {
      const shown = state.filters[index];
      if (!shown) return -1;
      const nth = state.filters.slice(0, index).filter((f) => sameFilter(f, shown)).length;
      const same = base.filters.flatMap((f, i) => (sameFilter(f, shown) ? [i] : []));
      if (same.length > 0) return same[Math.min(nth, same.length - 1)]!;
      const shared = state.filters.filter((f) => filterKey(f) === filterKey(shown)).length > 1;
      return shared ? -1 : base.filters.findIndex((f) => filterKey(f) === filterKey(shown));
    };

    const addFilter = (filter: ReportFilter) => {
      const base = current();
      const next = addReportFilter(base, filter);
      if (!withinLimits(next.filters)) return false;
      const replaced = base.filters.some((f) => filterKey(f) === filterKey(filter));
      if (!replaced) added.current = filterKey(filter);
      commit(next, replaced ? 'filter-change' : 'filter-add', filter);
      return true;
    };

    const editFilter = (index: number, edited: ReportFilter) => {
      const base = current();
      const at = locate(base, index);
      // The chip was removed from the URL meanwhile: the edit adds it back.
      if (at < 0) return addFilter(edited);
      const original = base.filters[at]!;
      // A chip moved onto another chip's dimension and operator takes in its values.
      const other =
        filterKey(edited) === filterKey(original)
          ? undefined
          : base.filters.find((f, i) => i !== at && filterKey(f) === filterKey(edited));
      const filter = other
        ? { ...edited, values: [...new Set([...other.values, ...edited.values])] }
        : edited;
      const filters = base.filters.filter((f) => f !== other);
      filters[filters.indexOf(original)] = filter;
      if (!withinLimits(filters)) return false;
      // A new key remounts the chip: hand focus to it once it renders.
      if (filterKey(filter) !== filterKey(original)) added.current = filterKey(filter);
      commit({ ...base, filters }, 'filter-change', filter);
      return true;
    };

    const removeFilter = (index: number) => {
      const base = current();
      const at = locate(base, index);
      // Already gone from the URL: show what it holds now.
      if (at < 0) {
        setOwn(base);
        return;
      }
      commit(removeReportFilter(base, at), 'filter-remove', base.filters[at]);
    };

    /*
     * The sheet is portalled out of the controller's reach, so after a chip is
     * removed there, focus moves here: the next chip, the previous, else Add filter.
     */
    const sheetRef = useRef<HTMLDivElement>(null);
    const sheetAddRef = useRef<HTMLButtonElement>(null);
    const sheetRemoved = useRef<number | null>(null);
    useEffect(() => {
      const index = sheetRemoved.current;
      if (index === null) return;
      sheetRemoved.current = null;
      const triggers = [...(sheetRef.current?.querySelectorAll<HTMLElement>(CHIP_TRIGGER) ?? [])];
      (triggers[Math.min(index, triggers.length - 1)] ?? sheetAddRef.current)?.focus();
    }, [filterKeys]);

    const clearAll = () => commit(clearReportFilters(current()), 'filters-clear');

    /* Row one: the range and the comparison */

    const [editing, setEditing] = useState<'range' | 'comparison' | null>(null);
    const rangeRef = useRef<HTMLDivElement>(null);
    const comparisonRef = useRef<HTMLDivElement>(null);
    /** Closes a custom range or comparison and hands focus back to the menu that opened it. */
    const closeEditor = () => {
      const from = editing === 'range' ? rangeRef.current : comparisonRef.current;
      setEditing(null);
      requestAnimationFrame(() =>
        from
          ?.querySelector<HTMLElement>('[data-scope="dropdown-menu"][data-part="trigger"]')
          ?.focus(),
      );
    };
    const [comparisonDraft, setComparisonDraft] = useState<string[]>([]);

    const presets = ranges.filter(isRangePreset);
    const rangePreset = 'preset' in state.range ? state.range.preset : null;
    const rangeName = rangePreset
      ? (strings.rangeLabels[rangePreset] ?? rangePreset)
      : strings.customRange;
    const rangeItems: DropdownMenuItemData[] = [
      ...presets.map((preset) => ({
        type: 'radio' as const,
        value: preset,
        label: strings.rangeLabels[preset] ?? preset,
        checked: preset === rangePreset,
      })),
      { type: 'separator' as const },
      { value: 'custom', label: strings.customRange },
    ];

    const comparisonPresets = comparisons.filter(isComparisonPreset);
    const comparisonPreset = typeof state.comparison === 'string' ? state.comparison : null;
    const comparisonName = comparisonPreset
      ? (strings.comparisonLabels[comparisonPreset] ?? comparisonPreset)
      : strings.custom;
    const comparisonItems: DropdownMenuItemData[] = [
      ...comparisonPresets.map((preset) => {
        const dates = formatDates(comparisonRange(resolved, preset), locale);
        return {
          type: 'radio' as const,
          value: preset,
          label: (
            <>
              {strings.comparisonLabels[preset] ?? preset}
              {dates ? (
                <>
                  {' '}
                  <span dir="ltr">{dates}</span>
                </>
              ) : null}
            </>
          ),
          checked: preset === comparisonPreset,
        };
      }),
      { type: 'separator' as const },
      { value: 'custom', label: strings.custom },
    ];

    const pickRange = (preset: string) => {
      const base = current();
      if (!isRangePreset(preset) || ('preset' in base.range && base.range.preset === preset))
        return;
      commit({ ...base, range: { preset } }, 'range');
    };
    const pickComparison = (preset: string) => {
      const base = current();
      if (!isComparisonPreset(preset) || base.comparison === preset) return;
      commit({ ...base, comparison: preset }, 'comparison');
    };

    const triggerDates = (dates: string) =>
      dates ? (
        <>
          {' '}
          <span {...part('triggerDates')} className={classes.triggerDates}>
            {dates}
          </span>
        </>
      ) : null;

    /* The narrow layout's sheet */

    const [sheetOpen, setSheetOpen] = useState(false);
    const sheetTriggerRef = useRef<HTMLButtonElement>(null);
    useEffect(() => {
      const root = rootRef.current;
      if (!root || !sheetOpen || typeof ResizeObserver === 'undefined') return;
      // The sheet is only for a narrow bar: close it once the bar is wide again.
      const observer = new ResizeObserver(() => {
        const rem = Number.parseFloat(
          getComputedStyle(root.ownerDocument.documentElement).fontSize,
        );
        if (root.getBoundingClientRect().width >= 40 * (rem || 16)) setSheetOpen(false);
      });
      observer.observe(root);
      return () => observer.disconnect();
    }, [sheetOpen]);

    /* The more chip */

    const moreRef = useRef<HTMLDivElement>(null);
    const [folded, setFolded] = useState(0);

    const count = state.filters.length;
    const headingId = useId();
    const panelId = `${headingId}-link`;

    const chips = (as: 'filter' | 'overflowItem', inSheet = false) =>
      state.filters.map((filter, index) => (
        <FilterChipItem
          key={chipKey(state.filters, index)}
          filter={filter}
          as={as}
          dimensions={dimensions}
          strings={strings}
          portal={portal}
          classes={classes}
          unscoped={inSheet && !portal}
          onRemove={() => {
            if (inSheet) sheetRemoved.current = index;
            removeFilter(index);
          }}
          onEdit={(next) => editFilter(index, next)}
        />
      ));

    const modeContent = isValidElement(mode) ? (
      mode
    ) : mode ? (
      <>
        {mode.icon ? (
          <span {...part('modeIcon')} className={classes.modeIcon} aria-hidden="true">
            <IconSvg name={mode.icon} />
          </span>
        ) : null}
        <span {...part('modeText')} className={classes.modeText}>
          <strong>{mode.label}</strong>
          {hasContent(mode.description) ? <> {mode.description}</> : null}
        </span>
        {hasContent(mode.action) ? (
          safeHref(mode.href) ? (
            <a {...part('modeAction')} className={classes.modeAction} href={safeHref(mode.href)}>
              {mode.action}
            </a>
          ) : (
            <button
              {...part('modeAction')}
              type="button"
              className={classes.modeAction}
              onClick={() => onModeExit?.()}
            >
              {mode.action}
            </button>
          )
        ) : null}
      </>
    ) : null;

    return (
      <div
        {...rest}
        ref={rootRef}
        {...part('root')}
        className={cx('apui-global-bar', classes.root, className)}
      >
        <section
          {...part('bar')}
          className={classes.bar}
          aria-label={label ?? t('Report scope and filters')}
        >
          <div {...part('scope')} className={classes.scope}>
            {hasContent(site) || state.site ? (
              <div {...part('site')} className={classes.site}>
                {hasContent(site) ? site : fill(strings.site, { site: state.site ?? '' })}
              </div>
            ) : null}
            <div {...part('range')} ref={rangeRef} className={classes.range}>
              <DropdownMenu
                portal={portal}
                label={
                  <>
                    {rangeName}
                    {triggerDates(formatDates(resolved, locale))}
                  </>
                }
                items={rangeItems}
                onCheckedChange={({ value: next }) => pickRange(next)}
                onSelect={(next) => {
                  if (next === 'custom') setEditing('range');
                }}
              />
              {editing === 'range' ? (
                <DatePicker
                  mode="range"
                  size="sm"
                  locale={locale}
                  portal={portal}
                  aria-label={strings.customRange}
                  defaultValue={[resolved.from, resolved.to]}
                  defaultOpen
                  onOpenChange={(open) => {
                    if (!open) closeEditor();
                  }}
                  onValueChange={(next: DatePickerValue) => {
                    if (!Array.isArray(next) || !next[0] || !next[1]) return;
                    if (tooLong(next[0], next[1])) return;
                    closeEditor();
                    commit({ ...current(), range: { from: next[0], to: next[1] } }, 'range');
                  }}
                />
              ) : null}
            </div>
            <div {...part('comparison')} ref={comparisonRef} className={classes.comparison}>
              <DropdownMenu
                portal={portal}
                label={
                  <>
                    {strings.compareWith}: {comparisonName}
                    {triggerDates(formatDates(compared, locale))}
                  </>
                }
                items={comparisonItems}
                onCheckedChange={({ value: next }) => pickComparison(next)}
                onSelect={(next) => {
                  if (next !== 'custom') return;
                  setComparisonDraft(compared ? [compared.from, compared.to] : []);
                  setEditing('comparison');
                }}
              />
              {editing === 'comparison' ? (
                <DatePicker
                  mode="range"
                  size="sm"
                  locale={locale}
                  portal={portal}
                  id={comparisonPickerId}
                  aria-label={strings.compareWith}
                  value={[resolved.from, resolved.to]}
                  comparison={comparisonDraft}
                  selecting="comparison"
                  defaultOpen
                  onOpenChange={(open) => {
                    if (!open) closeEditor();
                  }}
                  onComparisonChange={(next) => {
                    setComparisonDraft(next);
                    if (next.length < 2 || tooLong(next[0]!, next[1]!)) return;
                    closeEditor();
                    commit(
                      { ...current(), comparison: { from: next[0]!, to: next[1]! } },
                      'comparison',
                      undefined,
                      { announce: false },
                    );
                    // The DatePicker's own announcement follows at once; if it never
                    // comes, the change is still announced.
                    pendingComparison.current = true;
                    setTimeout(() => {
                      if (!pendingComparison.current) return;
                      pendingComparison.current = false;
                      bar.current?.announce(strings.updating);
                    });
                  }}
                />
              ) : null}
            </div>
            {hasContent(scope) ? (
              <div {...part('extra')} className={classes.extra}>
                {scope}
              </div>
            ) : null}
            {state.timeZone ? (
              <span {...part('timeZone')} className={classes.timeZone}>
                <IconSvg name="clock" />
                <span {...part('timeZoneText')} className={classes.timeZoneText}>
                  {timeZoneLabel ?? state.timeZone}
                </span>
              </span>
            ) : null}
            {copyLink ? (
              <>
                <Button
                  {...part('copyLink')}
                  variant="ghost"
                  color="neutral"
                  size="sm"
                  leadingIcon="link"
                  aria-controls={panelId}
                  aria-expanded={false}
                  className={classes.copyLink}
                >
                  <span {...part('copyLabel')} className={classes.copyLabel}>
                    {strings.copyLink}
                  </span>
                </Button>
                <div
                  {...part('linkPanel')}
                  id={panelId}
                  className={classes.linkPanel}
                  data-state="closed"
                  hidden
                >
                  <input
                    {...part('linkInput')}
                    className={cx('apui-input', classes.linkInput)}
                    readOnly
                    aria-label={strings.linkLabel}
                  />
                </div>
              </>
            ) : null}
          </div>
          <div
            {...part('filters')}
            className={classes.filters}
            role="group"
            aria-label={fill(strings.filtersGroup, { count })}
          >
            <span {...part('filtersLabel')} className={classes.filtersLabel} aria-hidden="true">
              <IconSvg name="funnel" />
              {strings.filters}
            </span>
            <div {...part('filterList')} className={classes.filterList}>
              {chips('filter')}
              <div {...part('more')} ref={moreRef} className={classes.more} hidden>
                <BarPopover
                  portal={portal}
                  title={
                    // The catalogue's forms follow its own plural rules, not `locale`'s.
                    stringsProp?.moreTitle === undefined
                      ? tChoice('{count} more filter|{count} more filters', folded)
                      : fill(selectPluralForm(strings.moreTitle, folded, locale), {
                          count: folded,
                        })
                  }
                  onOpenChange={(open) => {
                    if (open) setFolded(Number(moreRef.current?.dataset.count ?? 0));
                  }}
                  trigger={(props) => (
                    <button
                      {...props}
                      {...part('moreTrigger')}
                      type="button"
                      className={classes.moreTrigger}
                    >
                      <span {...part('moreLabel')} className={classes.moreLabel} />
                    </button>
                  )}
                >
                  <ul {...part('overflowList')} className={classes.overflowList}>
                    {chips('overflowItem')}
                    {count ? (
                      <li>
                        <Button
                          {...part('clearAll')}
                          variant="link"
                          size="sm"
                          className={classes.clearAll}
                          onClick={clearAll}
                        >
                          {fill(strings.clearAllCount, { count })}
                        </Button>
                      </li>
                    ) : null}
                  </ul>
                </BarPopover>
              </div>
            </div>
            <AddFilter
              dimensions={dimensions}
              strings={strings}
              portal={portal}
              className={classes.addFilter}
              onApply={addFilter}
            />
            {count ? (
              <Button
                {...part('clearAll')}
                variant="link"
                size="sm"
                className={classes.clearAll}
                onClick={clearAll}
              >
                {strings.clearAll}
              </Button>
            ) : null}
          </div>
          <Button
            {...part('sheetTrigger')}
            ref={sheetTriggerRef}
            variant="outline"
            color="neutral"
            size="sm"
            leadingIcon="funnel"
            className={classes.sheetTrigger}
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
            onClick={() => setSheetOpen(true)}
          >
            {fill(strings.sheetTrigger, { count })}
          </Button>
          <Drawer
            side="bottom"
            portal={portal}
            open={sheetOpen}
            onOpenChange={(open) => {
              setSheetOpen(open);
              if (!open) requestAnimationFrame(() => sheetTriggerRef.current?.focus());
            }}
            title={strings.sheetTitle}
            footer={
              <Button
                onClick={() => {
                  setSheetOpen(false);
                  requestAnimationFrame(() => sheetTriggerRef.current?.focus());
                }}
              >
                {strings.done}
              </Button>
            }
          >
            <div {...part('sheet')} ref={sheetRef} className={classes.sheet}>
              <div {...part('sheetSection')} className={classes.sheetSection}>
                <h3
                  {...part('sheetHeading')}
                  id={`${headingId}-range`}
                  className={classes.sheetHeading}
                >
                  {strings.dateRange}
                </h3>
                <Select
                  aria-labelledby={`${headingId}-range`}
                  placeholder=""
                  options={[
                    ...presets.map((preset) => ({
                      value: preset,
                      label: strings.rangeLabels[preset] ?? preset,
                    })),
                    ...(rangePreset
                      ? []
                      : [
                          {
                            value: 'custom',
                            label: `${strings.customRange} · ${formatDates(resolved, locale)}`,
                          },
                        ]),
                  ]}
                  value={rangePreset ?? 'custom'}
                  onValueChange={(next) => pickRange(String(next))}
                />
                {state.timeZone ? (
                  <span {...part('timeZone')} className={classes.timeZone}>
                    <IconSvg name="clock" />
                    <span {...part('timeZoneText')} className={classes.timeZoneText}>
                      {timeZoneLabel ?? state.timeZone}
                    </span>
                  </span>
                ) : null}
              </div>
              <div {...part('sheetSection')} className={classes.sheetSection}>
                <h3
                  {...part('sheetHeading')}
                  id={`${headingId}-comparison`}
                  className={classes.sheetHeading}
                >
                  {strings.compareWith}
                </h3>
                <Select
                  aria-labelledby={`${headingId}-comparison`}
                  placeholder=""
                  options={[
                    ...comparisonPresets.map((preset) => ({
                      value: preset,
                      label: strings.comparisonLabels[preset] ?? preset,
                    })),
                    ...(comparisonPreset
                      ? []
                      : [
                          {
                            value: 'custom',
                            label: `${strings.custom} ${formatDates(compared, locale)}`,
                          },
                        ]),
                  ]}
                  value={comparisonPreset ?? 'custom'}
                  onValueChange={(next) => pickComparison(String(next))}
                />
              </div>
              <div {...part('sheetSection')} className={classes.sheetSection}>
                <h3 {...part('sheetHeading')} className={classes.sheetHeading}>
                  {fill(strings.sheetTrigger, { count })}
                </h3>
                {count ? (
                  <div {...part('filterList')} className={classes.filterList}>
                    {chips('filter', true)}
                  </div>
                ) : null}
                <AddFilter
                  dimensions={dimensions}
                  strings={strings}
                  portal={portal}
                  onApply={addFilter}
                  inSheet
                  triggerRef={sheetAddRef}
                />
                {count ? (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => {
                      // Focus then moves to the sheet's Add filter, as after its last chip.
                      sheetRemoved.current = 0;
                      clearAll();
                    }}
                  >
                    {fill(strings.clearAllCount, { count })}
                  </Button>
                ) : null}
              </div>
            </div>
          </Drawer>
        </section>
        {modeContent ? (
          <div {...part('mode')} className={classes.mode}>
            {modeContent}
          </div>
        ) : null}
      </div>
    );
  },
);

GlobalBar.displayName = 'GlobalBar';

interface AddFilterProps {
  dimensions: ReportDimension[];
  strings: Strings;
  portal: boolean;
  className?: string;
  /** The sheet's copy: the same flow, without the part, so the controller's Add filter stays the row's. */
  inSheet?: boolean;
  /** The trigger button, for the sheet's focus after a removal. */
  triggerRef?: Ref<HTMLButtonElement>;
  onApply: (filter: ReportFilter) => boolean;
}

/** Add filter: a ghost Button opening a Popover with the dimensions by group, the condition and the values. */
function AddFilter({
  dimensions,
  strings,
  portal,
  className,
  inSheet,
  triggerRef,
  onApply,
}: AddFilterProps) {
  const [open, setOpen] = useState(false);
  return (
    <BarPopover
      portal={portal}
      open={open}
      onOpenChange={setOpen}
      title={strings.addFilter}
      trigger={(props) => (
        <Button
          {...props}
          ref={triggerRef}
          {...(inSheet ? {} : part('addFilter'))}
          variant="ghost"
          size="sm"
          leadingIcon="plus"
          disabled={!dimensions.length}
          className={className}
        >
          {strings.addFilter}
        </Button>
      )}
    >
      {open ? (
        <FilterEditor
          dimensions={dimensions}
          strings={strings}
          onApply={(filter) => {
            const accepted = onApply(filter);
            if (accepted) setOpen(false);
            return accepted;
          }}
        />
      ) : null}
    </BarPopover>
  );
}

interface BarPopoverProps {
  portal: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  /** Renders the trigger with the popover's trigger props; the bar's part goes over them. */
  trigger: (props: Record<string, unknown>) => ReactNode;
  children: ReactNode;
}

/**
 * Popover's markup on the behavior's popover machine, with the trigger
 * rendered by the bar so it keeps the bar's `data-scope` and `data-part`
 * (Popover's own trigger would take the popover's). The content renders,
 * hidden, while closed.
 */
function BarPopover({ portal, open, onOpenChange, title, trigger, children }: BarPopoverProps) {
  const api = usePopover({
    open,
    placement: 'bottom',
    portalled: portal,
    onOpenChange: ({ open: next }) => onOpenChange?.(next),
  });
  return (
    <>
      {trigger(api.getTriggerProps() as Record<string, unknown>)}
      <Portal enabled={portal}>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()} className="apui-popover">
            <h3 {...api.getTitleProps()}>{title}</h3>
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
}
