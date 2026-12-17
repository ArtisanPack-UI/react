/**
 * @module GeoMap
 *
 * The design-system GeoMap (#171, D-071): where the numbers are, as a tile
 * map of countries or regions in a Card, rendering the
 * `.apui-card.apui-geo-map` markup contract styled by `@artisanpack-ui/css`.
 * Each place is an equal tile colored in five steps of the sequential ramp,
 * with a Fewer to More scale. The tiles, names and values come from the
 * behavior package's `geoMapGeometry`, the same one Blade and Vue draw, and
 * its `attachGeoMap` controller shows the tooltip, moves the roving tab stop
 * and dispatches `tile-select` from the root.
 *
 * The map is the picture beside a Table that lists the same values, which
 * stays primary; `tabular` adds a table under it when no Table sits beside it.
 *
 * @packageDocumentation
 */

import {
  attachGeoMap,
  geoMapGeometry,
  type GeoMapDatum,
  type GeoMapLayout,
  type GeoMapState,
  type GeoMapStrings,
  type GeoTileInput,
} from '@artisanpack-ui/behavior';
import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';

import { useTranslator, type TranslateFunction } from '../../../i18n/translator';
import { cx, hasContent, type PartClasses } from '../../../internal/parts';

export type { GeoMapDatum, GeoMapLayout, GeoMapState, GeoMapStrings, GeoTileInput };

/** The parts a {@link GeoMap} accepts extra classes for. */
export type GeoMapPart =
  | 'root'
  | 'header'
  | 'title'
  | 'description'
  | 'actions'
  | 'body'
  | 'grid'
  | 'tile'
  | 'message'
  | 'tooltip'
  | 'scale'
  | 'scaleStep'
  | 'table';

/** `onTileSelect`'s payload: the tile to filter the page by. */
export interface GeoMapTileSelect {
  /** The `dimension` the map filters by, such as `Country`. */
  dimension: string;
  /** The tile's code, such as `US` or `US-CA`. */
  code: string;
  /** The tile's number. */
  value: number;
  /** The datum's position in `data`. */
  index: number;
}

/** Props for the {@link GeoMap} component. Native `<div>` attributes go to the root. */
export interface GeoMapProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /**
   * The values: `[{ code, value, label }]`. `code` is an ISO 3166-1 alpha-2
   * country (`US`) or an ISO 3166-2 region (`US-CA`), upper-cased, with `UK`
   * read as `GB`. A `value` that isn't a finite number is no value (the empty
   * step, never zero). `label` overrides the tile's name.
   */
  data: readonly GeoMapDatum[];
  /** `auto` (us for US states, world for countries, else rank), `world`, `us` or `rank`. Ignored when `tiles` is given. @defaultValue `'auto'` */
  layout?: GeoMapLayout;
  /** The app's own layout, for regions that have one: `[{ code, row, column, label }]`, from 0. */
  tiles?: readonly GeoTileInput[];
  /** The map's heading, and its accessible name. */
  title: string;
  /** Supporting text under the title. */
  description?: string;
  /** Controls at the end of the header, such as Country and Region Tabs. */
  actions?: ReactNode;
  /** The dimension the tiles filter by, such as `Country`: tiles with a value become buttons. Emitted as `data-dimension`. */
  dimension?: string;
  /** Codes already filtered: their tiles are `aria-pressed` and take the tab stop. */
  selected?: readonly string[];
  /** `unknown` greys the map with "No location data"; `unavailable` with "Region not available" (G28). Emitted as `data-state`. @defaultValue `'ready'` */
  state?: GeoMapState;
  /** The locale for names and values (Laravel's `pt_BR` form is accepted). Defaults to the translator's; with neither, country names are English and values use the built-in English form. */
  locale?: string;
  /** Shows the data as a table under the map. @defaultValue `false` */
  tabular?: boolean;
  /** Printed before every value, such as `$`. */
  prefix?: string;
  /** Printed after every value. */
  suffix?: string;
  /** `standard` (8,240) or `compact` (8.2k). @defaultValue `'standard'` */
  notation?: 'standard' | 'compact';
  /** Replacement strings, by name: `tile`, `selectHint`, `map`, `fewer`, `more`, `unknown`, `unavailable`, `missing`. Translated defaults otherwise. */
  strings?: GeoMapStrings;
  /** A tile was chosen (a click, Enter or Space): filter the page by it. */
  onTileSelect?: (detail: GeoMapTileSelect) => void;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<GeoMapPart>;
}

/**
 * Names countries in English when no locale is set, without changing how
 * values are formatted. The behavior would otherwise ask `Intl.DisplayNames`
 * for the runtime's default locale, so the server and each browser could name
 * the same country differently (a hydration mismatch, and one language mixed
 * into an English UI). A datum's own label, and a label from the app's
 * `tiles`, still win.
 */
function withEnglishNames(
  data: readonly GeoMapDatum[],
  tiles: readonly GeoTileInput[] | undefined,
): readonly GeoMapDatum[] {
  let english: Intl.DisplayNames;
  try {
    english = new Intl.DisplayNames(['en'], { type: 'region' });
  } catch {
    return data;
  }
  const normalize = (code: unknown) => {
    const upper = typeof code === 'string' ? code.trim().toUpperCase() : '';
    return upper === 'UK' ? 'GB' : upper;
  };
  const labeled = new Set(
    (Array.isArray(tiles) ? tiles : [])
      .filter((tile) => typeof tile?.label === 'string' && tile.label !== '')
      .map((tile) => normalize(tile.code)),
  );
  return data.map((datum) => {
    if (typeof datum !== 'object' || datum === null) return datum;
    if (typeof datum.label === 'string' && datum.label !== '') return datum;
    const code = normalize(datum.code);
    if (!/^[A-Z]{2}$/.test(code) || labeled.has(code)) return datum;
    let name: string | undefined;
    try {
      name = english.of(code);
    } catch {
      return datum;
    }
    return name && name !== code ? { ...datum, label: name } : datum;
  });
}

/** GeoMap's built-in strings, translated. The missing-value dash isn't text. */
export function geoMapStrings(t: TranslateFunction): GeoMapStrings {
  return {
    tile: t('{name}: {value}'),
    selectHint: t('Press Enter to filter by {dimension}.'),
    map: t('{title}, tile map'),
    fewer: t('Fewer'),
    more: t('More'),
    unknown: t('No location data'),
    unavailable: t('Region not available'),
  };
}

const TILE_BUTTON = 'button[data-scope="geo-map"][data-part="tile"]';
const NAVIGATION_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}

/**
 * A tile map of countries or regions. The ref points at the root `<div>`.
 *
 * @example
 * ```tsx
 * <GeoMap
 *   title="Visitors by country"
 *   data={[
 *     { code: 'US', value: 8240 },
 *     { code: 'DE', value: 2592 },
 *   ]}
 *   dimension="Country"
 *   selected={country ? [country] : []}
 *   onTileSelect={({ code }) => setCountry(code)}
 * />
 * ```
 */
export const GeoMap = forwardRef<HTMLDivElement, GeoMapProps>(
  (
    {
      data,
      layout = 'auto',
      tiles,
      title,
      description,
      actions,
      dimension,
      selected,
      state = 'ready',
      locale,
      tabular = false,
      prefix,
      suffix,
      notation = 'standard',
      strings: stringsProp,
      onTileSelect,
      classes = {},
      className,
      ...rest
    },
    ref,
  ) => {
    const { t, locale: providerLocale } = useTranslator();
    const strings = useMemo(() => ({ ...geoMapStrings(t), ...stringsProp }), [t, stringsProp]);
    const resolvedLocale = locale ?? providerLocale;
    const namedData = useMemo(
      () => (resolvedLocale ? data : withEnglishNames(data, tiles)),
      [data, tiles, resolvedLocale],
    );
    const geometry = useMemo(
      () =>
        geoMapGeometry(namedData, {
          layout,
          tiles,
          locale: resolvedLocale,
          title,
          dimension,
          selected,
          state,
          prefix,
          suffix,
          notation: notation === 'compact' ? 'compact' : 'standard',
          strings,
        }),
      [
        namedData,
        layout,
        tiles,
        resolvedLocale,
        title,
        dimension,
        selected,
        state,
        prefix,
        suffix,
        notation,
        strings,
      ],
    );

    const root = useRef<HTMLDivElement | null>(null);
    const setRoot = useCallback(
      (element: HTMLDivElement | null) => {
        root.current = element;
        assignRef(ref, element);
      },
      [ref],
    );
    useEffect(() => {
      const element = root.current;
      if (!element) return undefined;
      // The controller's tile queries reach into a GeoMap nested in this one
      // (in its actions, say), so a focus in either map would take the other
      // map's tab stop. Snapshot the stops before the controller runs and,
      // after it, put back the ones in the map the focus isn't in. With no
      // nested map, nothing is put back.
      const owns = (node: Element) => node.closest('.apui-geo-map') === element;
      let stops: [Element, string | null][] = [];
      const snapshot = () => {
        stops = Array.from(element.querySelectorAll(TILE_BUTTON), (button) => [
          button,
          button.getAttribute('tabindex'),
        ]);
      };
      const restore = (event: Event) => {
        const inside = event.target instanceof Element ? owns(event.target) : true;
        for (const [button, value] of stops) {
          if (owns(button) !== inside && value !== null) button.setAttribute('tabindex', value);
        }
        stops = [];
      };
      // A nested map keeps its arrow keys to itself, so the outer map's
      // controller doesn't move the focus again across both maps' tiles. A
      // top-level map never stops an event.
      const nested = element.parentElement?.closest('.apui-geo-map') ?? null;
      const contain = (event: KeyboardEvent) => {
        if (
          NAVIGATION_KEYS.includes(event.key) &&
          event.target instanceof Element &&
          event.target.matches(TILE_BUTTON) &&
          owns(event.target)
        ) {
          event.stopPropagation();
        }
      };
      element.addEventListener('focusin', snapshot, true);
      const detach = attachGeoMap(element);
      element.addEventListener('focusin', restore);
      if (nested) element.addEventListener('keydown', contain);
      return () => {
        element.removeEventListener('focusin', snapshot, true);
        element.removeEventListener('focusin', restore);
        element.removeEventListener('keydown', contain);
        detach();
      };
    }, []);

    // The controller dispatches tile-select from the root; the latest callback
    // is read through a ref, so the listener attaches once.
    const handler = useRef(onTileSelect);
    useEffect(() => {
      handler.current = onTileSelect;
    });
    // A GeoMap inside another (in its actions, say) must not fire the outer
    // map's callback: the capture listener sees the input first and marks it
    // foreign, so the outer controller's event for it is ignored. The mark
    // lasts until the next task: a browser runs microtasks between listeners,
    // so a microtask would clear it before the outer controller's listener.
    const foreign = useRef(false);
    useEffect(() => {
      const element = root.current;
      if (!element) return undefined;
      const capture = (event: Event) => {
        const owner =
          event.target instanceof Element ? event.target.closest('.apui-geo-map') : null;
        foreign.current = owner !== null && owner !== element;
        if (foreign.current) {
          setTimeout(() => {
            foreign.current = false;
          }, 0);
        }
      };
      const select = (event: Event) => {
        if (event.target !== element || foreign.current) return;
        handler.current?.((event as CustomEvent<GeoMapTileSelect>).detail);
      };
      element.addEventListener('click', capture, true);
      element.addEventListener('keydown', capture, true);
      element.addEventListener('tile-select', select);
      return () => {
        element.removeEventListener('click', capture, true);
        element.removeEventListener('keydown', capture, true);
        element.removeEventListener('tile-select', select);
      };
    }, []);

    // The controller moves the tab stop in the DOM, which React doesn't see.
    // When the stops the geometry asks for change (a new `selected`), set them
    // on every tile button at once so only one is tabbable; otherwise leave
    // the controller's roving stop alone.
    const buttons = geometry.tiles.filter((tile) => tile.interactive);
    const stops = buttons.map((tile) => `${tile.code}:${tile.tabStop ? 0 : -1}`).join(',');
    const appliedStops = useRef(stops);
    useEffect(() => {
      const element = root.current;
      if (!element || appliedStops.current === stops) return;
      appliedStops.current = stops;
      const wanted = new Map(stops.split(',').map((entry) => entry.split(':') as [string, string]));
      element.querySelectorAll('button[data-scope="geo-map"][data-part="tile"]').forEach((each) => {
        if (each.closest('.apui-geo-map') !== element) return;
        const value = wanted.get(each.getAttribute('data-code') ?? '');
        if (value !== undefined) each.setAttribute('tabindex', value);
      });
    }, [stops]);

    // The controller copies a tile's tooltip when it opens it. When the tiles
    // change while one is open (a value, a tile added or removed, the layout,
    // or a dimension turning spans into buttons), close it, so it never shows
    // a stale value. The active tile may already be gone, so the Escape goes
    // to the root regardless: the controller still holds it. It goes to the
    // root alone, not to a dialog around the map. A new `selected` keeps it.
    const tips = useMemo(
      () =>
        JSON.stringify(
          geometry.tiles.map((tile) => [
            tile.code,
            tile.row,
            tile.column,
            tile.title,
            tile.body,
            tile.interactive,
          ]),
        ),
      [geometry],
    );
    const shownTips = useRef(tips);
    useEffect(() => {
      const element = root.current;
      if (!element || shownTips.current === tips) return;
      shownTips.current = tips;
      element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: false }));
    }, [tips]);

    const part = (name: GeoMapPart) => ({
      className: classes[name],
      'data-scope': 'geo-map',
      'data-part': name,
    });
    const named = title ? title : undefined;
    const gridStyle = {
      '--apui-_columns': geometry.columns,
      '--apui-_rows': geometry.rows,
    } as CSSProperties;

    return (
      <div
        {...rest}
        ref={setRoot}
        className={cx('apui-card apui-geo-map', classes.root, className)}
        data-scope="geo-map"
        data-part="root"
        data-state={geometry.state !== 'ready' ? geometry.state : undefined}
        data-dimension={geometry.dimension ?? undefined}
      >
        <div {...part('header')}>
          <div>
            {title ? <h3 {...part('title')}>{title}</h3> : null}
            {description ? <p {...part('description')}>{description}</p> : null}
          </div>
          {hasContent(actions) ? <div {...part('actions')}>{actions}</div> : null}
        </div>
        <div {...part('body')}>
          <div
            {...part('grid')}
            role={geometry.interactive ? 'group' : 'img'}
            aria-label={geometry.interactive ? named : geometry.label}
            style={gridStyle}
          >
            {geometry.tiles.map((tile) => {
              const place = {
                'data-code': tile.code,
                'data-row': tile.row,
                'data-column': tile.column,
                'data-step': tile.step,
                style: {
                  '--apui-_row': tile.row + 1,
                  '--apui-_column': tile.column + 1,
                } as CSSProperties,
              };
              const valued = tile.amount !== null;
              const tip = valued
                ? { 'data-tooltip-title': tile.title, 'data-tooltip-body': tile.body }
                : {};
              const text = valued ? tile.short : '';
              if (tile.interactive) {
                return (
                  <button
                    key={tile.code}
                    type="button"
                    {...part('tile')}
                    {...place}
                    data-index={tile.index}
                    data-value={tile.amount ?? undefined}
                    aria-label={tile.label}
                    aria-pressed={tile.selected}
                    tabIndex={tile.tabStop ? 0 : -1}
                    {...tip}
                  >
                    <span aria-hidden="true">{text}</span>
                  </button>
                );
              }
              return (
                <span key={tile.code} {...part('tile')} {...place} {...tip} aria-hidden="true">
                  {text}
                </span>
              );
            })}
          </div>
          {geometry.message ? <p {...part('message')}>{geometry.message}</p> : null}
          <div {...part('tooltip')} aria-hidden="true" hidden />
        </div>
        {geometry.scale ? (
          <div {...part('scale')} aria-hidden="true">
            <span>{geometry.scale.low}</span>
            {geometry.scale.steps.map((step) => (
              <span
                key={step.step}
                {...part('scaleStep')}
                data-step={step.step}
                title={`${step.from} – ${step.to}`}
              />
            ))}
            <span>{geometry.scale.high}</span>
          </div>
        ) : null}
        {tabular ? (
          <table {...part('table')} aria-label={named}>
            <thead>
              <tr>
                {geometry.table.columns.map((column, index) => (
                  <th key={index} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {geometry.table.rows.map((row, index) => (
                <tr key={index}>
                  <th scope="row">{row.label}</th>
                  {row.cells.map((cell, cellIndex) => (
                    <td key={cellIndex}>
                      <bdi>{cell}</bdi>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>
    );
  },
);

GeoMap.displayName = 'GeoMap';
