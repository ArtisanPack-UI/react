/**
 * @module DashboardWidget
 *
 * The design-system DashboardWidget (#153, D-063): a widget's frame on a
 * {@link DashboardGrid}. A card with a header (title, description and
 * actions), a body and a footer, with a loading, empty or error state; in
 * edit mode it adds a grip, a size chip, a remove button and a resize handle.
 * Renders the `.apui-dashboard-widget` markup contract styled by
 * `@artisanpack-ui/css`; parts are scoped `dashboard-widget`.
 *
 * Inside a DashboardGrid it reads edit mode, its place, its size and the
 * strings from the grid; the grid's controller handles the grip, the size
 * chip, the remove button and the resize handle. WidgetFrame stays the frame
 * of a report widget whose place is fixed.
 *
 * @packageDocumentation
 */

import {
  dashboardSize,
  dashboardSupportedSizes,
  formatDashboardLabel,
} from '@artisanpack-ui/behavior';
import { forwardRef, useContext, useId, version, type HTMLAttributes, type ReactNode } from 'react';

import { useTranslator } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { cx, devWarnOnce, flag, hasContent, type PartClasses } from '../../../internal/parts';
import { Skeleton } from '../../feedback/Skeleton/Skeleton';
import {
  DashboardGridContext,
  dashboardDefaultSizes,
  dashboardGridStrings,
} from '../DashboardGrid/context';

/** The parts a {@link DashboardWidget} accepts extra classes for. */
export type DashboardWidgetPart =
  | 'root'
  | 'header'
  | 'grip'
  | 'titleGroup'
  | 'title'
  | 'description'
  | 'sizeChip'
  | 'actions'
  | 'remove'
  | 'body'
  | 'state'
  | 'footer'
  | 'resize';

/** Props for the {@link DashboardWidget} component. Native `<div>` attributes go to the root. */
export interface DashboardWidgetProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The widget's id in the grid's layout, rendered as `data-widget-id`. */
  widgetId: string;
  /** The widget's name. It names the widget, its grip ("Move Revenue") and its remove button. */
  title: string;
  /** A line under the title, such as "This month". */
  description?: string;
  /**
   * The names of the grid's sizes this widget supports, such as `['s', 'm']`.
   * Emitted as `data-sizes`. Unset, it supports them all.
   */
  sizes?: readonly string[];
  /**
   * Shows the edit tools. Inside a DashboardGrid it follows the grid's
   * `editing`; set it only for a widget rendered on its own.
   */
  editing?: boolean;
  /** In edit mode, shows the remove button and lets Delete remove it. @defaultValue `true` */
  removable?: boolean;
  /** Shows the loading state in the body and sets `aria-busy` on the root. @defaultValue `false` */
  loading?: boolean;
  /** The loading state's visually hidden text. @defaultValue `'Loading'` (translated) */
  loadingLabel?: string;
  /** Shows the empty state in the body: `emptyState`, or `emptyText`. @defaultValue `false` */
  empty?: boolean;
  /** The empty state's text. @defaultValue `'Nothing to show yet.'` (translated) */
  emptyText?: string;
  /** Shows the error state in the body with this message, such as "Couldn't load revenue." */
  error?: string;
  /** Content at the end of the header, such as a DropdownMenu. It stays usable in edit mode. */
  actions?: ReactNode;
  /** Content in the footer, such as "Updated 2 minutes ago". */
  footer?: ReactNode;
  /** The empty state's content, such as an EmptyState. Replaces `emptyText`. */
  emptyState?: ReactNode;
  /** The error state's content, such as an Alert with a retry button. Replaces the message. */
  errorState?: ReactNode;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<DashboardWidgetPart>;
  /** The widget's content: a Stat, a Chart, a Table, a list. */
  children?: ReactNode;
}

/**
 * `inert` as this React spells it: React 19 takes a boolean, while React 18
 * passes unknown attributes through and needs the empty string.
 */
const INERT = (Number.parseInt(version, 10) >= 19 ? { inert: true } : { inert: '' }) as {
  inert?: boolean;
};

/**
 * A widget's frame on a DashboardGrid.
 *
 * @example
 * ```tsx
 * <DashboardWidget widgetId="revenue" title="Revenue" description="This month" footer="Updated 2 minutes ago">
 *   <Stat value="$48,200" change="+12%" />
 * </DashboardWidget>
 * ```
 */
export const DashboardWidget = forwardRef<HTMLDivElement, DashboardWidgetProps>(
  (
    {
      widgetId,
      title,
      description,
      sizes,
      editing: editingProp,
      removable = true,
      loading = false,
      loadingLabel,
      empty = false,
      emptyText: emptyTextProp,
      error,
      actions,
      footer,
      emptyState,
      errorState,
      classes = {},
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) => {
    const { t } = useTranslator();
    const grid = useContext(DashboardGridContext);
    const ownId = useId();
    const titleId = `${ownId}-title`;
    const editing = grid ? grid.editing : (editingProp ?? false);
    const strings = grid?.strings ?? dashboardGridStrings(t);
    const instructionsId = grid ? grid.instructionsId : `${ownId}-instructions`;

    // The size chip shows the widget's size in the layout; a widget with no
    // named size (or on its own) shows the smallest size it supports.
    const gridSizes = grid?.sizes ?? dashboardDefaultSizes(t);
    const size = grid?.sizeOf(widgetId);
    const named =
      dashboardSize(gridSizes, size) ?? dashboardSupportedSizes(gridSizes, sizes ?? null)[0];
    const sizeText = named ? (named.label ?? named.name) : '';

    const part = (name: DashboardWidgetPart) => ({
      'data-scope': 'dashboard-widget',
      'data-part': name,
      className: classes[name],
    });

    let state: ReactNode = null;
    if (loading) {
      state = (
        <div {...part('state')} data-state="loading">
          <Skeleton shape="text" style={{ inlineSize: '40%' }} />
          <Skeleton shape="text" style={{ inlineSize: '75%' }} />
          <Skeleton shape="text" style={{ inlineSize: '60%' }} />
          <span className="apui-sr-only">{loadingLabel ?? t('Loading')}</span>
        </div>
      );
    } else if (hasContent(error)) {
      state = (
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
    } else if (empty) {
      state = (
        <div {...part('state')} data-state="empty">
          {hasContent(emptyState) ? emptyState : (emptyTextProp ?? t('Nothing to show yet.'))}
        </div>
      );
    }

    // After the grid's list: not in the layout, or a second widget with an id.
    if (grid?.outside) {
      devWarnOnce(
        `dashboard-widget:${widgetId}`,
        `DashboardWidget "${widgetId}" isn't in its DashboardGrid's layout (or another widget has that id), so it isn't rendered. Render widgets from the layout.`,
      );
      return null;
    }

    return (
      <div
        {...rest}
        ref={ref}
        className={cx('apui-dashboard-widget', classes.root, className)}
        data-scope="dashboard-widget"
        data-part="root"
        // A listitem only inside the grid's list; on its own, a named group.
        role={grid ? 'listitem' : 'group'}
        aria-labelledby={titleId}
        data-widget-id={widgetId}
        data-size={size}
        data-sizes={sizes && sizes.length ? sizes.join(' ') : undefined}
        data-loading={flag(loading)}
        aria-busy={loading ? true : undefined}
        style={grid ? { ...grid.itemStyle(widgetId), ...style } : style}
      >
        <div {...part('header')}>
          {editing ? (
            <button
              type="button"
              {...part('grip')}
              aria-label={formatDashboardLabel(strings.grip, { name: title })}
              aria-describedby={instructionsId}
              aria-pressed="false"
            >
              <IconSvg name="grip-vertical" />
            </button>
          ) : null}
          <div {...part('titleGroup')}>
            <h3 {...part('title')} id={titleId}>
              {title}
            </h3>
            {hasContent(description) ? <p {...part('description')}>{description}</p> : null}
          </div>
          {editing ? (
            <button
              type="button"
              {...part('sizeChip')}
              aria-label={formatDashboardLabel(strings.sizeButton, {
                name: title,
                size: sizeText,
              })}
            >
              {sizeText}
            </button>
          ) : null}
          {hasContent(actions) ? <div {...part('actions')}>{actions}</div> : null}
          {editing && removable ? (
            <button
              type="button"
              {...part('remove')}
              aria-label={formatDashboardLabel(strings.remove, { name: title })}
            >
              <IconSvg name="x" />
            </button>
          ) : null}
        </div>
        <div {...part('body')} {...(editing ? INERT : {})}>
          {state ?? children}
        </div>
        {hasContent(footer) ? <div {...part('footer')}>{footer}</div> : null}
        {editing ? <span {...part('resize')} aria-hidden="true" /> : null}
        {editing && !grid ? (
          <span id={instructionsId} className="apui-sr-only">
            {strings.instructions}
          </span>
        ) : null}
      </div>
    );
  },
);

DashboardWidget.displayName = 'DashboardWidget';
