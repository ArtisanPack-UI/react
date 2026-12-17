/**
 * @module DashboardGrid
 *
 * The design-system DashboardGrid (#153, D-063): a dashboard people arrange
 * themselves. DashboardWidgets sit on a grid of columns and rows, and in edit
 * mode they're moved, resized and removed with the mouse, touch or the
 * keyboard, snapping to named sizes. One layout is stored, for the widest
 * grid; narrower grids show the widgets in reading order.
 *
 * Built on `useDashboardGrid` from `@artisanpack-ui/behavior/react`, the
 * controller every stack shares. It's controlled: `layout` comes in, and
 * `onLayoutChange` reports each drop, resize or removal for the app to store
 * and pass back. A change the app doesn't take is undone. Every move has a
 * single-pointer alternative (WCAG 2.5.7): click the grip to pick a widget
 * up, click a cell to put it there, and click the size chip to step its
 * size. Each step is announced through the page's {@link Announcer} (D-073);
 * the drag-and-drop engine's own live region speaks only when no Announcer
 * heard it, so a page never has two regions saying it. Renders the
 * `.apui-dashboard-grid` markup contract styled by `@artisanpack-ui/css`;
 * parts are scoped `dashboard-grid`.
 *
 * @packageDocumentation
 */

import {
  DASHBOARD_COLUMNS,
  type DashboardGridStrings,
  type DashboardItem,
  type DashboardLayout,
  type DashboardLayoutChange,
  type DashboardSize,
} from '@artisanpack-ui/behavior';
import { useDashboardGrid } from '@artisanpack-ui/behavior/react';
import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  useCallback,
  useId,
  useMemo,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

import { useTranslator } from '../../../i18n/translator';
import { cx, devWarnOnce, flag, type PartClasses } from '../../../internal/parts';
import { attachRefs } from '../../../internal/ref';
import {
  DashboardGridContext,
  dashboardDefaultSizes,
  dashboardGridStrings,
  type DashboardGridContextValue,
} from './context';

export type {
  DashboardGridStrings,
  DashboardItem,
  DashboardLayout,
  DashboardLayoutChange,
  DashboardSize,
};

/** The parts a {@link DashboardGrid} accepts extra classes for. */
export type DashboardGridPart = 'root' | 'grid' | 'preview';

/** Props for the {@link DashboardGrid} component. Native `<div>` attributes go to the root. */
export interface DashboardGridProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Where each widget sits in the widest grid: `{ id, x, y, w, h, size }`, in
   * cells, zero-based, x from the inline start. Store it as `onLayoutChange`
   * reports it; narrower grids are worked out from it.
   */
  layout: readonly Partial<DashboardItem>[];
  /**
   * Edit mode: shows each widget's grip, size chip, remove button and resize
   * handle, and makes the widgets' content inert. Emitted as `data-editing`.
   * @defaultValue `false`
   */
  editing?: boolean;
  /**
   * The widest grid's columns, which the layout uses. Set
   * `--apui-dashboard-columns` to the same number. @defaultValue `12`
   */
  columns?: number;
  /**
   * The named sizes widgets snap to, smallest first: `{ name, w, h, label }`.
   * @defaultValue S 3×2, M 4×4, L 6×4 and XL 12×4, with translated labels
   */
  sizes?: readonly DashboardSize[];
  /** The grid's accessible name: it's a list of widgets. @defaultValue `'Dashboard'` (translated) */
  label?: string;
  /**
   * Replacement strings: `grip` ("Move {name}"), `remove`, `sizeButton`,
   * `instructions` and the announcements. Keys left out keep their
   * (translated) defaults.
   */
  strings?: DashboardGridStrings;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<DashboardGridPart>;
  /** The DashboardWidgets, one per layout item, matched by `widgetId`. Any order. */
  children?: ReactNode;
  /** A widget was dropped, resized or removed: the new layout, and what changed. */
  onLayoutChange?: (layout: DashboardLayout, change: DashboardLayoutChange) => void;
  /**
   * A widget's remove button or the Delete key, called just before
   * `onLayoutChange` reports the layout without it. Render the widgets from
   * the layout you store rather than dropping one here: then a removal you
   * decline (by not taking the new layout) keeps its widget, since the grid
   * can't show a widget you no longer render. Use it for side effects, such
   * as cleaning up the widget's data once you've accepted the change.
   */
  onRemove?: (id: string) => void;
}

/** The `widgetId` a child DashboardWidget carries, if it's one. */
function widgetIdOf(child: ReactNode): string | undefined {
  if (!isValidElement(child)) return undefined;
  const id = (child.props as { widgetId?: unknown }).widgetId;
  return typeof id === 'string' ? id : undefined;
}

/**
 * A user-arranged dashboard of DashboardWidgets.
 *
 * @example
 * ```tsx
 * const [layout, setLayout] = useState<DashboardLayout>(saved);
 *
 * <DashboardGrid layout={layout} onLayoutChange={setLayout} editing={editing} label="Store overview">
 *   <DashboardWidget widgetId="revenue" title="Revenue">
 *     <Stat value="$48,200" />
 *   </DashboardWidget>
 * </DashboardGrid>
 * ```
 */
export const DashboardGrid = forwardRef<HTMLDivElement, DashboardGridProps>(
  (
    {
      layout,
      editing = false,
      columns = DASHBOARD_COLUMNS,
      sizes: sizesProp,
      label,
      strings: stringsProp,
      classes = {},
      className,
      children,
      onLayoutChange,
      onRemove,
      ...rest
    },
    ref,
  ) => {
    const { t } = useTranslator();
    const instructionsId = `${useId()}-instructions`;

    // An inline `strings` object is a new object each render; key it by its
    // entries so the controller only takes new strings when they change.
    const stringsKey = JSON.stringify(stringsProp ?? {});
    const strings = useMemo(
      () => ({ ...dashboardGridStrings(t), ...(JSON.parse(stringsKey) as DashboardGridStrings) }),
      [t, stringsKey],
    );
    // Sizes too: an inline array would otherwise update the controller and
    // re-normalize the layout on every render.
    const sizesKey = sizesProp === undefined ? '' : JSON.stringify(sizesProp);
    const sizes = useMemo<DashboardSize[]>(
      () =>
        sizesKey === '' ? dashboardDefaultSizes(t) : (JSON.parse(sizesKey) as DashboardSize[]),
      [t, sizesKey],
    );

    const grid = useDashboardGrid({
      layout,
      editing,
      columns,
      sizes,
      strings,
      onLayoutChange,
      onRemove,
    });

    const gridRef = grid.ref;
    const rootRef = useCallback(
      (element: HTMLDivElement | null) => attachRefs(element, gridRef, ref),
      [gridRef, ref],
    );

    const sizeById = new Map(grid.layout.map((item) => [item.id, item.size]));
    const context: DashboardGridContextValue = {
      editing,
      instructionsId,
      sizes,
      strings,
      itemStyle: grid.itemStyle,
      sizeOf: (id) => sizeById.get(id),
    };

    // Widgets in reading order, so the tab order follows the screen. Only
    // widgets in the layout are list items: other children render after the
    // list, and a widget the layout doesn't hold (removed, or a repeated id)
    // isn't rendered.
    const byId = new Map<string, ReactNode>();
    const others: ReactNode[] = [];
    for (const child of Children.toArray(children)) {
      const id = widgetIdOf(child);
      if (id === undefined) others.push(child);
      else if (sizeById.has(id) && !byId.has(id)) byId.set(id, child);
      else {
        devWarnOnce(
          `dashboard-grid:${id}`,
          `DashboardGrid isn't rendering the widget "${id}": ${
            sizeById.has(id) ? 'another widget has that id' : "it isn't in the layout"
          }. Render widgets from the layout.`,
        );
      }
    }

    return (
      <DashboardGridContext.Provider value={context}>
        <div
          {...rest}
          ref={rootRef}
          className={cx('apui-dashboard-grid', classes.root, className)}
          data-scope="dashboard-grid"
          data-part="root"
          data-editing={flag(editing)}
        >
          <div
            data-scope="dashboard-grid"
            data-part="grid"
            className={classes.grid}
            role="list"
            aria-label={label ?? t('Dashboard')}
          >
            {grid.order
              .filter((id) => byId.has(id))
              .map((id) => (
                <Fragment key={id}>{byId.get(id)}</Fragment>
              ))}
            <div
              data-scope="dashboard-grid"
              data-part="preview"
              className={classes.preview}
              aria-hidden="true"
              hidden
            />
          </div>
          {others}
          {editing ? (
            <span id={instructionsId} className="apui-sr-only">
              {strings.instructions}
            </span>
          ) : null}
        </div>
      </DashboardGridContext.Provider>
    );
  },
);

DashboardGrid.displayName = 'DashboardGrid';
