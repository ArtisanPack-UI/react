---
'@artisanpack-ui/react': patch
---

Follow the design system 1.1.0 release review (#149, #150, #151, #158).

- **FilterChip:** the translatable defaults are exported as `filterChipStrings` and `FILTER_CHIP_STRINGS`, matching the `strings` prop and behavior's names (D-092). They replace `filterChipLabels` and `FILTER_CHIP_LABELS`, which no release shipped.
- **DashboardGrid:** the docs say how to move and resize without dragging (click the grip, then a cell; the size chip steps the size) and that each step is announced through the page's Announcer, with the drag-and-drop engine's own region only as a fallback (D-073).
- **Strings docs:** GlobalBar's `moreAccessibleOne`, LiveIndicator's `announceErrorOne` and ConditionBuilder's `limitOne` are documented with the `|` plural forms their counted strings can hold (D-093).
- **Quality gates:** the fixture host renders the Announcer's regions in place, so `apui-gates` finds them in the case element (#158).
