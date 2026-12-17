---
'@artisanpack-ui/react': patch
---

Chart, FunnelChart and GeoMap fixes from the 2.2 release review.

- **Chart:** clicking or pressing Enter on a bar, annotation or unusual-day marker of a chart nested in another chart's `actions` no longer also calls the outer chart's `onMarkSelect`, `onAnnotationSelect` or `onAnomalySelect` in real browsers.
- **Chart:** when the parent changes `selected` on a chart that has another chart in its `actions`, the outer chart keeps a single tab stop, and an open tooltip in the nested chart no longer closes the outer chart's tooltip.
- **Chart and FunnelChart:** the root now carries `data-scope="chart"` / `data-scope="funnel-chart"` and `data-part="root"`, like the other stacks, so the same selectors work everywhere.
- **FunnelChart:** without `onCoverageSelect`, a coverage marker's `coverageLabel` is now read by screen readers in place of its short text and shown as its tooltip, instead of being dropped.
- **GeoMap:** with no `locale` and no `TranslationProvider` locale, country names are now English instead of following the server's or browser's language, so server-rendered maps hydrate without mismatches. Value formatting is unchanged.
- **Docs:** the Chart page marks every prop, callback and part added in 2.2, and notes that Chart's numbers now follow the `TranslationProvider` locale.
