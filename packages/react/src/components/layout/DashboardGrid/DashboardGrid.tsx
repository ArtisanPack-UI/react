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
  cloneElement,
  Fragment,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

import { useTranslator } from '../../../i18n/translator';
import { cx, flag, type PartClasses } from '../../../internal/parts';
import { assignRef } from '../../../internal/ref';
import {
  DashboardGridContext,
  dashboardDefaultSizes,
  dashboardGridStrings,
  type DashboardGridContextValue,
} from './context';

/** `useLayoutEffect` in the browser, `useEffect` on the server (no SSR warning). */
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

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

/**
 * The children with Fragments opened, so a widget wrapped in one is still
 * matched to the layout. Keys are prefixed with the Fragment's, to stay unique.
 */
function flattenChildren(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child) || child.type !== Fragment) return [child];
    return flattenChildren((child.props as { children?: ReactNode }).children).map((inner) =>
      isValidElement(inner) ? cloneElement(inner, { key: `${child.key}/${inner.key}` }) : inner,
    );
  });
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

    // The controller's ref must not depend on the forwarded ref: an inline
    // callback ref is a new function each render, and swapping the root's ref
    // would destroy and rebuild the controller, dropping a held widget. The
    // forwarded ref is set in a layout effect instead, re-run only when it
    // changes, keeping a React 19 callback ref's cleanup.
    const gridRef = grid.ref;
    const elementRef = useRef<HTMLDivElement | null>(null);
    const rootRef = useCallback(
      (element: HTMLDivElement | null) => {
        elementRef.current = element;
        gridRef(element);
      },
      [gridRef],
    );
    useIsomorphicLayoutEffect(() => assignRef(ref, elementRef.current), [ref]);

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
    // widgets in the layout are list items: every other child renders after
    // the list, where a widget (not in the layout, or a repeated id) renders
    // nothing.
    const byId = new Map<string, ReactNode>();
    const others: ReactNode[] = [];
    for (const child of flattenChildren(children)) {
      const id = widgetIdOf(child);
      if (id !== undefined && sizeById.has(id) && !byId.has(id)) byId.set(id, child);
      else others.push(child);
    }
    const outsideContext: DashboardGridContextValue = { ...context, outside: true };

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
          {others.length ? (
            <DashboardGridContext.Provider value={outsideContext}>
              {others}
            </DashboardGridContext.Provider>
          ) : null}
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
