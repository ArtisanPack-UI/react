---
title: GeoMap
menu_order: 100
meta_description: The React GeoMap component. A tile map of countries or regions on a five-step color ramp, with click to filter and a data table.
---

# GeoMap

Shows where the numbers are as a tile map of countries or regions. It renders a `<div class="apui-card apui-geo-map">` with a header, a grid of equal tiles (each roughly where its place is, so small countries are as visible as large ones), and a Fewer to More scale. No map data or projection is needed. The map pictures the values; keep a [Table](table.md) beside it that lists them, or set `tabular`.

**Since:** 2.2.

```ts
import { GeoMap } from '@artisanpack-ui/react/data';
// or
import { GeoMap } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { GeoMap } from '@artisanpack-ui/react/data';

export function VisitorsByCountry() {
  return (
    <GeoMap
      title="Visitors by country"
      data={[
        { code: 'US', value: 8240 },
        { code: 'DE', value: 2592 },
        { code: 'GB', value: 2210 },
        { code: 'FR', value: 1180 },
        { code: 'JP', value: 640 },
      ]}
      tabular
    />
  );
}
```

`title` is required: it names the map and its table. Each datum has a `code` and a `value`. A tile with a value is one of five equal steps of the sequential chart colors, between the smallest and largest value, and shows its code. A tile without a value uses the sunken surface, never the zero step.

### Data

| Key     | Type      | Description                                                                                                                      |
| ------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `code`  | `string`  | Required. An ISO 3166-1 alpha-2 country (`US`) or an ISO 3166-2 region (`US-CA`). Upper-cased for you, and `UK` is read as `GB`. |
| `value` | `unknown` | Required. The number. Anything that isn't a finite number is no value: the empty step, never zero.                               |
| `label` | `string`  | Overrides the tile's name.                                                                                                       |

Country names come from `Intl.DisplayNames` in `locale`, which defaults to the `TranslationProvider`'s locale. With neither set, country names are English, like the built-in strings, rather than the language of the server or browser, so a server-rendered map hydrates without a mismatch. A region takes its name from `label`, or from the layout.

### Layouts

`layout` picks the grid:

- `auto` (the default) is `us` when every code is a US state, `world` for countries, and `rank` for anything else.
- `world` places every UN member state and common territories.
- `us` places the 50 states and DC.
- `rank` lays the data out largest first in a square-ish grid.

For other regions, pass your own layout as `tiles`: a code and its row and column, from 0. `tiles` overrides `layout`.

```tsx
import { GeoMap, type GeoTileInput } from '@artisanpack-ui/react/data';

const provinces: GeoTileInput[] = [
  { code: 'CA-BC', row: 0, column: 0, label: 'British Columbia' },
  { code: 'CA-AB', row: 0, column: 1, label: 'Alberta' },
  { code: 'CA-ON', row: 1, column: 3, label: 'Ontario' },
  { code: 'CA-QC', row: 1, column: 4, label: 'Quebec' },
];

export function VisitorsByProvince() {
  return (
    <GeoMap
      title="Visitors by province"
      tiles={provinces}
      data={[
        { code: 'CA-BC', value: 410 },
        { code: 'CA-ON', value: 980 },
        { code: 'CA-QC', value: 520 },
      ]}
    />
  );
}
```

### Click to filter

`dimension` names what the tiles are, such as "Country". Each tile with a value then becomes a toggle button named by its name, value and "Press Enter to filter by Country." Choosing one calls `onTileSelect` with the dimension, the code, the value and the datum's index, and your page adds the filter. `selected` lists the codes already filtered on: their tiles are pressed and take the tab stop.

```tsx
import { useState } from 'react';
import { GeoMap, type GeoMapDatum } from '@artisanpack-ui/react/data';

export function CountryFilter({ data }: { data: GeoMapDatum[] }) {
  const [country, setCountry] = useState<string | null>(null);

  return (
    <GeoMap
      title="Visitors by country"
      data={data}
      dimension="Country"
      selected={country ? [country] : []}
      onTileSelect={({ code }) => setCountry((current) => (current === code ? null : code))}
    />
  );
}
```

### No location data

`state="unknown"` greys the map and says "No location data". Show one Unknown row in your table so totals still add up. `state="unavailable"` greys it and says "Region not available", for sources that only give countries. Keep the Region tab in place so the layout doesn't change between sites.

```tsx
import { GeoMap } from '@artisanpack-ui/react/data';

export function RegionsUnavailable() {
  return <GeoMap title="Visitors by region" data={[]} state="unavailable" />;
}
```

### Value formatting and actions

`prefix` and `suffix` go around every value, and `notation="compact"` abbreviates large ones (8.2k). `actions` puts controls at the end of the header, such as Country and Region [Tabs](../layout/tabs.md).

## Props

| Prop           | Type                                    | Default                            | Description                                                                                                            |
| -------------- | --------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `data`         | `readonly GeoMapDatum[]`                | —                                  | Required. The values: `[{ code, value, label }]`. See [Data](#data).                                                   |
| `layout`       | `'auto' \| 'world' \| 'us' \| 'rank'`   | `'auto'`                           | The grid. Ignored when `tiles` is given.                                                                               |
| `tiles`        | `readonly GeoTileInput[]`               | —                                  | Your own layout: `[{ code, row, column, label }]`, from 0.                                                             |
| `title`        | `string`                                | —                                  | Required. The heading, and the map's and table's accessible name.                                                      |
| `description`  | `string`                                | —                                  | Supporting text under the title.                                                                                       |
| `actions`      | `ReactNode`                             | —                                  | Controls at the end of the header.                                                                                     |
| `dimension`    | `string`                                | —                                  | What the tiles filter by, such as `Country`. Tiles with a value become buttons. Emitted as `data-dimension`.           |
| `selected`     | `readonly string[]`                     | —                                  | Codes already filtered on. Their tiles are `aria-pressed` and take the tab stop.                                       |
| `state`        | `'ready' \| 'unknown' \| 'unavailable'` | `'ready'`                          | `unknown` and `unavailable` grey the map with a message. Emitted as `data-state` when not `ready`.                     |
| `locale`       | `string`                                | the `TranslationProvider`'s locale | The locale for names and values. Laravel's `pt_BR` form is accepted. With no locale at all, country names are English. |
| `tabular`      | `boolean`                               | `false`                            | Shows the data as a table under the map.                                                                               |
| `prefix`       | `string`                                | —                                  | Printed before every value, such as `$`.                                                                               |
| `suffix`       | `string`                                | —                                  | Printed after every value.                                                                                             |
| `notation`     | `'standard' \| 'compact'`               | `'standard'`                       | `standard` (8,240) or `compact` (8.2k).                                                                                |
| `strings`      | `GeoMapStrings`                         | —                                  | Replacement text, by name. See [Translated text](#translated-text).                                                    |
| `onTileSelect` | `(detail: GeoMapTileSelect) => void`    | —                                  | See [Callbacks](#callbacks).                                                                                           |
| `classes`      | `Partial<Record<GeoMapPart, string>>`   | —                                  | Extra classes per [part](#parts). `classes.root` is merged with `className`.                                           |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. The native `title` attribute is replaced by the `title` prop. GeoMap ignores `children`.

## Callbacks

| Callback       | Payload                                                             | Description                                                                                                                  |
| -------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `onTileSelect` | `{ dimension: string; code: string; value: number; index: number }` | A tile of a map with a `dimension` was clicked or chosen with `Enter` or `Space`. `index` is the datum's position in `data`. |

A GeoMap inside another (in its `actions`, say) never calls the outer map's callback. Other DOM listeners pass through to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-card.apui-geo-map` classes, and every part carries a `data-part` attribute you can also target in CSS.

| Part          | Element            | Description                                                                                                                                                                                 |
| ------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `root`        | `div`              | The card, `.apui-card.apui-geo-map`, with `data-state` and `data-dimension`.                                                                                                                |
| `header`      | `div`              | The heading and the actions.                                                                                                                                                                |
| `title`       | `h3`               | The heading.                                                                                                                                                                                |
| `description` | `p`                | The supporting text.                                                                                                                                                                        |
| `actions`     | `div`              | The header controls. Only rendered with `actions`.                                                                                                                                          |
| `body`        | `div`              | Holds the grid, the message and the tooltip.                                                                                                                                                |
| `grid`        | `div`              | The tiles: `role="img"` named "{title}, tile map", or `role="group"` named by the title when its tiles are buttons. Never mirrors.                                                          |
| `tile`        | `span` or `button` | A place, with `data-code`, `data-row`, `data-column` and `data-step` (0 for no value, 1 to 5 on the ramp). With a `dimension`, a button with `data-index`, `data-value` and `aria-pressed`. |
| `message`     | `p`                | The grey map's message: No location data, or Region not available.                                                                                                                          |
| `tooltip`     | `div`              | The hovered or focused tile's name and value. `aria-hidden`, since the tile's name says the same.                                                                                           |
| `scale`       | `div`              | Fewer, the five steps, More. Mirrors in RTL. Hidden from assistive technology.                                                                                                              |
| `scaleStep`   | `span`             | A step of the scale with `data-step`, titled by the values it covers.                                                                                                                       |
| `table`       | `table`            | The data table, named by the title. Only rendered with `tabular`. Each value is in a `bdi`.                                                                                                 |

## Functions

### geoMapStrings

```ts
function geoMapStrings(t: TranslateFunction): GeoMapStrings;
```

Returns GeoMap's built-in strings passed through a translator, such as the `t` from [`useTranslator()`](../../translations.md#translating-your-own-text). GeoMap calls it itself; use it to start from the translated defaults when you replace some of them.

```tsx
import { useTranslator } from '@artisanpack-ui/react';
import { GeoMap, geoMapStrings, type GeoMapDatum } from '@artisanpack-ui/react/data';

export function VisitorsByCountry({ data }: { data: GeoMapDatum[] }) {
  const { t } = useTranslator();
  const strings = { ...geoMapStrings(t), unknown: t('No country data yet') };

  return <GeoMap title={t('Visitors by country')} data={data} strings={strings} />;
}
```

## Translated text

`strings` replaces any of these by name. Keys you leave out keep their translated defaults, and [`TranslationProvider`](../../translations.md) translates the defaults app-wide.

| Name          | Default English                         | Where it shows                                        |
| ------------- | --------------------------------------- | ----------------------------------------------------- |
| `tile`        | `{name}: {value}`                       | A tile's accessible name and tooltip.                 |
| `selectHint`  | `Press Enter to filter by {dimension}.` | Ends a tile button's name.                            |
| `map`         | `{title}, tile map`                     | The map's name when its tiles aren't buttons.         |
| `fewer`       | `Fewer`                                 | The scale's low end.                                  |
| `more`        | `More`                                  | The scale's high end.                                 |
| `unknown`     | `No location data`                      | The message with `state="unknown"`.                   |
| `unavailable` | `Region not available`                  | The message with `state="unavailable"`.               |
| `missing`     | `—`                                     | A missing value in the table. A dash, not translated. |

## Types

```ts
import type {
  GeoMapDatum,
  GeoMapLayout,
  GeoMapPart,
  GeoMapProps,
  GeoMapState,
  GeoMapStrings,
  GeoMapTileSelect,
  GeoTileInput,
} from '@artisanpack-ui/react/data';
```

| Type               | Description                                                                                   |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `GeoMapProps`      | The component's props.                                                                        |
| `GeoMapDatum`      | One value: `{ code: string; value: unknown; label?: string }`.                                |
| `GeoTileInput`     | One tile of your own layout: `{ code: string; row: number; column: number; label?: string }`. |
| `GeoMapLayout`     | `'auto' \| 'world' \| 'us' \| 'rank'`                                                         |
| `GeoMapState`      | `'ready' \| 'unknown' \| 'unavailable'`                                                       |
| `GeoMapStrings`    | Replacement strings by name. See [Translated text](#translated-text).                         |
| `GeoMapTileSelect` | `onTileSelect`'s payload: `{ dimension, code, value, index }`.                                |
| `GeoMapPart`       | The 13 part names listed in [Parts](#parts).                                                  |

## Accessibility

Without a `dimension` the map has no keyboard behavior: it's one image. With one:

| Keys                                              | Action                                                                                   |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `Tab`                                             | Moves to the one tile in the Tab order: the pressed tile, or the first in reading order. |
| `ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown` | Moves to the nearest tile with a value in that direction on the map.                     |
| `Home`, `End`                                     | Moves to the first or last tile with a value, in reading order.                          |
| `Enter`, `Space`                                  | Calls `onTileSelect` for the focused tile.                                               |
| `Escape`                                          | Hides the tooltip.                                                                       |

- The map pictures the numbers; the Table beside it (or `tabular`) lists every value. Color and position are never the only way to read one.
- Without a `dimension` the grid is one image named "{title}, tile map". With one, each tile with a value is a button named by its name, value and how to filter, and filtered tiles are `aria-pressed`.
- Only one tile is in the Tab order. The grid doesn't mirror in RTL, because a map isn't a reading order, so the arrow keys follow the map's compass in every text direction. The header, scale and messages mirror.
- A tile's code keeps 4.5:1 contrast on its fill, and the strongest step is 3:1 against the surface. Focused and pressed tiles have a ring.
- The unknown and unavailable states say so in text, never only by greying.

## Related

- [GeoMap in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/geo-map): anatomy, tokens and live examples.
- [Table](table.md), which stays primary beside the map.
- [Chart](chart.md) for the heatmap and other chart types.
- [FilterChip](../form/filter-chip.md) for the filters `onTileSelect` adds.
