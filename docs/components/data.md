---
title: Data
menu_order: 40
meta_description: The React data components. Badges, avatars, stats, tables, charts, maps, timelines, logs, code, diffs, progress and media.
---

# Data

The data components display information: badges and avatars, headline numbers, tables, charts and maps, timelines and live logs, code and diffs, progress, and image galleries and sliders. Import them from the `@artisanpack-ui/react/data` subpath, or from the package root. Chart is also on `@artisanpack-ui/react/chart`.

```ts
import { Badge, Chart, Stat, Table } from '@artisanpack-ui/react/data';
```

## Components

- [Avatar](data/avatar.md): a person or organization as an image, initials or icon, with presence status, and AvatarGroup.
- [Badge](data/badge.md): a small non-interactive label for a status, category or count.
- [Calendar](data/calendar.md): events on a month grid, a week, a day or an agenda list, with a details dialog.
- [Carousel](data/carousel.md): scroll-snapped slides with buttons, dots, several per view, loop and autoplay.
- [Chart](data/chart.md): bar, line, area, donut and heatmap charts with comparisons, annotations and click to filter.
- [Code](data/code.md): read-only code blocks with a file name, copy button and line numbers, or inline code.
- [Diff](data/diff.md): the changes between two versions of a text, unified or side by side.
- [EventLog](data/event-log.md): a capped, newest-first log of live events with pausing and grouped repeats.
- [FunnelChart](data/funnel-chart.md): where people drop off between the steps of a flow, as rows, bars or small multiples.
- [GeoMap](data/geo-map.md): a tile map of countries or regions on a five-step color ramp, with click to filter.
- [ImageGallery](data/image-gallery.md): a grid of images that opens an accessible lightbox with a counter, captions, thumbnails and downloads.
- [ImageSlider](data/image-slider.md): one large image per view with glass captions, a counter, dots, thumbnails, loop and autoplay.
- [KpiCard](data/kpi-card.md): a headline metric in a card, with its change, a sparkline, progress toward a target and a period control.
- [Progress](data/progress.md): a linear progress bar, determinate, indeterminate or segmented, with a label and value text.
- [ProgressRadial](data/progress-radial.md): circular progress with the value in the center, a caption, a custom size and thickness.
- [Sparkline](data/sparkline.md): a word-sized trend drawn as inline SVG, as a line, an area or bars, with an accessible label.
- [Stat](data/stat.md): a headline number with its label, change and context, plus the `formatNumber`, `formatDelta` and `formatShare` helpers.
- [SummaryCallout](data/summary-callout.md): one sentence that answers the page's question, rule-based or AI-written, with an Explain popover.
- [Table](data/table.md): rows of data in real table markup, with sorting, selection, expansion, pagination, loading and empty states.
- [Timeline](data/timeline.md): events in order with markers, times and cards, plus a sessions view grouped by day and device.

## Shared behavior

### You format the data

The data components don't sort, page or format data themselves. Stat, KpiCard and Table show values as you give them, so format them first; `formatNumber`, `formatDelta` and `formatShare` are exported for that. These three take their text from a `strings` option, and they and `groupTimelineSessions` take their number and date formats from an `Intl` locale, not from the TranslationProvider.

### Charts

Chart, FunnelChart and GeoMap share a frame. Each is a Card with a required `title`, which names the plot or its table, and optional `description` and `actions`. Each takes `tabular` to show a data table, `prefix`, `suffix` and `notation` (`standard` or `compact`) for the numbers, `locale` (the TranslationProvider's by default) and `strings` for its built-in text. Chart and GeoMap share click to filter: pass a `dimension` and the `selected` values, and the marks or tiles become `aria-pressed` buttons with one tab stop that report the category through `onMarkSelect` or `onTileSelect`. FunnelChart has its own `onDropOffSelect`, `onCoverageSelect` and `onGroupSelect`.

### Safe image URLs

ImageGallery and ImageSlider accept only relative, `http`, `https`, `blob` and `data:image/` URLs. Any other `src` is dropped.

### Parts

`classes` takes camelCase part keys. Some parts render kebab-case `data-part` values, such as Table's `head-cell` and the lightbox and carousel `close-trigger` and `item-group`, so check a component's Parts table before targeting them in CSS. EventLog builds its rows after the first render, so `classes` reaches only its frame: style rows with `data-part` selectors.

## Related

- [Components](../components.md) for the React conventions and the full component list.
- [Feedback](feedback.md) for loading, empty and error states.
