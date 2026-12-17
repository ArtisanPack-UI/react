---
'@artisanpack-ui/react': patch
---

GlobalBar fixes:

- A bar bound to the URL now builds each change, and Copy link, on the URL as it is at that moment, so a change pushed from outside the bar (for example a site picked in the `site` slot with `pushReportState`) is no longer undone by the bar's next change. Dispatch `apui:report-state` on `window` after such a change to have the bar show it at once.
- Clear all in the narrow sheet now moves focus to the sheet's Add filter instead of losing it.
- Removing a chip in a sheet rendered in place (`portal={false}`) keeps focus in the sheet.
- The "+N more" Popover heading now has a singular form ("1 more filter"), and `strings.moreTitle` takes `|`-separated plural forms. The catalogue's heading picks its form by the `TranslationProvider`'s plural rules, not by `locale`.
- Filters that share a dimension and operator (`?f=country:is:US&f=country:is:DE`) stay apart: removing or editing one chip no longer changes the other.
