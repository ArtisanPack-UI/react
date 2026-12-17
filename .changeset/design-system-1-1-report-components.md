---
'@artisanpack-ui/react': minor
---

Follow the design system 1.1 report additions: GeoMap, Stat and KpiCard deltas, the DatePicker comparison range, GlobalBar, Announcer and ReportShell.

- **GeoMap (new):** a tile map of countries or US states shaded on the sequential ramp, with a tooltip, a scale, a table view, the unknown and unavailable states, and tiles that filter the page when clicked (`dimension`, `selected`, `onTileSelect`) (#127).
- **Stat and KpiCard:** `sentiment` colors a delta apart from its direction, `deltaState` shows a New pill or a missing dash, and `live` crossfades a changing value in place. KpiCard's `stat` takes the same fields. `formatNumber`, `formatDelta` and `formatShare` are re-exported from `/data` (#128).
- **DatePicker:** `comparison`, `selecting`, `matchLength`, `comparisonLabel` and `onComparisonChange` draw and pick a comparison range on the same calendar (#129).
- **GlobalBar (new):** a report's site, date range, comparison, time zone, Copy link and filter chips in one card, with folding into "+N more", a bottom sheet on narrow bars, the report mode strip, and URL state with one history entry per change (#130).
- **Announcer (new)** speaks bubbling `announce` events through one pair of live regions; `announceFrom` is re-exported from `/feedback`. **ReportShell (new)** is AppShell plus the report frame: page registry and groups, loading, refreshing, stale, empty and error states, a mobile navigation drawer, and an embedded mode (#131).
