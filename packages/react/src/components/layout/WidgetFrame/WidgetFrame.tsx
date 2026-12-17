/**
 * @module WidgetFrame
 *
 * The design-system WidgetFrame (#178, G19, D-076): the frame every report
 * widget shares. A Card's surface whose header holds the title, an optional
 * scope line (site, range and comparison, with a link to the full report), a
 * read-only filter line, a status and the actions; then the body and a
 * footer. Renders the `.apui-widget-frame` markup contract styled by
 * `@artisanpack-ui/css`; parts are scoped `widget-frame`.
 *
 * The shared states at widget scale: `loading` shows the loading content
 * (or three skeleton lines) after 300ms, so fast queries never flash;
 * `refreshing` keeps the old content, dimmed, under a progress line with
 * "Updating" in the header; `stale` keeps the content and shows a badge;
 * `empty` and `error` replace the content. `loading` and `refreshing` set
 * `aria-busy`. The frame never announces: the page's Announcer says when
 * new numbers land.
 *
 * DashboardWidget stays the frame of an editable dashboard grid; WidgetFrame
 * is the frame of a report widget whose place is fixed.
 *
 * @packageDocumentation
 */

import { createElement, forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';

import { useTranslator } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { cx, hasContent, type PartClasses } from '../../../internal/parts';
import { Badge } from '../../data/Badge/Badge';
import { headingTag } from '../../feedback/EmptyState/EmptyState';
import { Skeleton } from '../../feedback/Skeleton/Skeleton';
import { Link } from '../../navigation/Link/Link';

/** A {@link WidgetFrame}'s spacing and title size. */
export type WidgetFrameSize = 'compact' | 'full';

/** The state of a {@link WidgetFrame}'s data. */
export type WidgetFrameState = 'ready' | 'loading' | 'refreshing' | 'stale' | 'empty' | 'error';

/** The parts a {@link WidgetFrame} accepts extra classes for. */
export type WidgetFramePart =
  | 'root'
  | 'header'
  | 'titleGroup'
  | 'title'
  | 'description'
  | 'scope'
  | 'scopeText'
  | 'reportLink'
  | 'filters'
  | 'filterIcon'
  | 'filterList'
  | 'filter'
  | 'status'
  | 'actions'
  | 'progress'
  | 'body'
  | 'state'
  | 'footer';

/** Props for the {@link WidgetFrame} component. Native `<div>` attributes go to the root. */
export interface WidgetFrameProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The widget's name, such as "Top pages". It's the heading, and it names the root. */
  title: ReactNode;
  /**
   * The title's heading level, 2 to 6, so the widget fits the page's outline:
   * 2 for a widget on a host's own page, 3 under a report's page header.
   * @defaultValue `3`
   */
  headingLevel?: number;
  /** A line under the title, such as "Daily sessions". */
  description?: ReactNode;
  /**
   * What the numbers cover: the site, range and comparison, such as
   * "acme.com · Last 28 days vs previous 28". Show it outside a report
   * shell, where no global bar says it.
   */
  scope?: ReactNode;
  /** A link to the full report, filtered the same way, at the end of the scope line. */
  reportHref?: string;
  /** The report link's text. @defaultValue `'Open report'` (translated) */
  reportLabel?: string;
  /**
   * The filters the numbers are narrowed by, read-only, as readable strings
   * such as `['Country is United States']`. One line after a filter icon.
   */
  filters?: string[];
  /** Names the filter list for screen readers. @defaultValue `'Filters'` (translated) */
  filtersLabel?: string;
  /**
   * `full` has the card padding and a heading-sized title; `compact` has
   * 12px padding, a body-sized title and one-line scope and filter lines.
   * Emitted as `data-size`. @defaultValue `'full'`
   */
  size?: WidgetFrameSize;
  /**
   * The data's state. `loading` and `refreshing` set `aria-busy`. Emitted as
   * `data-state`. @defaultValue `'ready'`
   */
  state?: WidgetFrameState;
  /** The status while refreshing, beside a spinner. @defaultValue `'Updating'` (translated) */
  refreshingLabel?: string;
  /** Hidden text in the loading state. @defaultValue `'Loading'` (translated) */
  loadingLabel?: string;
  /** The stale badge's text. @defaultValue `'Processing'` (translated) */
  staleLabel?: string;
  /** The empty state's text. @defaultValue `'No data for this period.'` (translated) */
  emptyText?: string;
  /** The error state's message, such as "Couldn't load top pages." */
  error?: string;
  /** Controls at the end of the header, such as a chart and table switch or a DropdownMenu. */
  actions?: ReactNode;
  /** The footer row, such as "Last hour still counting · 2 min ago". */
  footer?: ReactNode;
  /**
   * The loading state: Skeletons in the content's final shape, so nothing
   * jumps when data lands. Unset, three text lines.
   */
  loadingState?: ReactNode;
  /** The empty state's content, such as an EmptyState. Replaces `emptyText`. */
  emptyState?: ReactNode;
  /** The error state's content, such as an Alert with a Retry button. Replaces `error`. */
  errorState?: ReactNode;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<WidgetFramePart>;
}

/** An extra-small spinner, hidden from assistive technology (the status text carries it). */
function Spinner() {
  return (
    <span
      className="apui-loading"
      data-variant="spinner"
      data-size="xs"
      data-color="primary"
      aria-hidden="true"
    >
      <span data-scope="loading" data-part="indicator" />
    </span>
  );
}

/**
 * The frame every report widget shares.
 *
 * @example
 * ```tsx
 * <WidgetFrame
 *   title="Top pages"
 *   scope="acme.com · Last 28 days vs previous 28"
 *   reportHref="/analytics/pages"
 *   filters={['Country is United States']}
 *   state={refreshing ? 'refreshing' : 'ready'}
 * >
 *   <Table headers={headers} rows={rows} label="Top pages" />
 * </WidgetFrame>
 * ```
 */
export const WidgetFrame = forwardRef<HTMLDivElement, WidgetFrameProps>(
  (
    {
      title,
      headingLevel = 3,
      description,
      scope,
      reportHref,
      reportLabel: reportLabelProp,
      filters,
      filtersLabel: filtersLabelProp,
      size = 'full',
      state = 'ready',
      refreshingLabel: refreshingLabelProp,
      loadingLabel: loadingLabelProp,
      staleLabel: staleLabelProp,
      emptyText: emptyTextProp,
      error,
      actions,
      footer,
      loadingState,
      emptyState,
      errorState,
      classes = {},
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const { t } = useTranslator();
    const titleId = `${useId()}-title`;
    const heading = headingTag(headingLevel, 2);
    const hasReport = reportHref !== undefined && reportHref !== '';
    const filterList = (filters ?? []).filter((filter) => filter !== '');
    const busy = state === 'loading' || state === 'refreshing';

    const part = (name: WidgetFramePart) => ({
      'data-scope': 'widget-frame',
      'data-part': name,
      className: classes[name],
    });

    let status: ReactNode = null;
    if (state === 'refreshing') {
      status = (
        <span {...part('status')}>
          <Spinner />
          {refreshingLabelProp ?? t('Updating')}
        </span>
      );
    } else if (state === 'stale') {
      status = (
        <span {...part('status')}>
          <Badge variant="soft" color="info" size="sm" leadingIcon="clock">
            {staleLabelProp ?? t('Processing')}
          </Badge>
        </span>
      );
    }

    let body: ReactNode = children;
    if (state === 'loading') {
      body = (
        <div {...part('state')} data-state="loading">
          {hasContent(loadingState) ? (
            loadingState
          ) : (
            <>
              <Skeleton shape="text" style={{ inlineSize: '40%' }} />
              <Skeleton shape="text" style={{ inlineSize: '75%' }} />
              <Skeleton shape="text" style={{ inlineSize: '60%' }} />
            </>
          )}
          <span className="apui-sr-only">{loadingLabelProp ?? t('Loading')}</span>
        </div>
      );
    } else if (state === 'empty') {
      body = (
        <div {...part('state')} data-state="empty">
          {hasContent(emptyState) ? emptyState : (emptyTextProp ?? t('No data for this period.'))}
        </div>
      );
    } else if (state === 'error') {
      body = (
        <div {...part('state')} data-state="error">
          {hasContent(errorState) ? (
            errorState
          ) : (
            <>
              <IconSvg name="circle-alert" />
              {error}
            </>
          )}
        </div>
      );
    }

    // A group, so the title can name it: ARIA doesn't allow naming a plain
    // `<div>` (generic). A consumer's own `role` still wins.
    return (
      <div
        role="group"
        {...rest}
        ref={ref}
        className={cx('apui-widget-frame', classes.root, className)}
        data-size={size}
        data-state={state}
        aria-labelledby={titleId}
        aria-busy={busy ? true : undefined}
      >
        <div {...part('header')}>
          <div {...part('titleGroup')}>
            {createElement(heading, { ...part('title'), id: titleId }, title)}
            {hasContent(description) ? <p {...part('description')}>{description}</p> : null}
            {hasContent(scope) || hasReport ? (
              <p {...part('scope')}>
                {hasContent(scope) ? <span {...part('scopeText')}>{scope}</span> : null}
                {hasContent(scope) && hasReport ? <span aria-hidden="true"> · </span> : null}
                {hasReport ? (
                  <Link {...part('reportLink')} href={reportHref}>
                    {reportLabelProp ?? t('Open report')}
                  </Link>
                ) : null}
              </p>
            ) : null}
            {filterList.length ? (
              <div {...part('filters')}>
                <span {...part('filterIcon')} aria-hidden="true">
                  <IconSvg name="funnel" />
                </span>
                <ul {...part('filterList')} aria-label={filtersLabelProp ?? t('Filters')}>
                  {filterList.map((filter, index) => (
                    <li key={`${index}:${filter}`} {...part('filter')}>
                      {filter}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          {status}
          {hasContent(actions) ? <div {...part('actions')}>{actions}</div> : null}
        </div>
        {state === 'refreshing' ? <div {...part('progress')} aria-hidden="true" /> : null}
        <div {...part('body')}>{body}</div>
        {hasContent(footer) ? <div {...part('footer')}>{footer}</div> : null}
      </div>
    );
  },
);

WidgetFrame.displayName = 'WidgetFrame';
