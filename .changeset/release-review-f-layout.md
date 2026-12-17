---
'@artisanpack-ui/react': patch
---

- DashboardGrid: an inline callback `ref` no longer interrupts a drag or drops a widget held from the keyboard when the page re-renders.
- ReportShell: navigation labels are ordered in the `TranslationProvider`'s locale when no `locale` is passed, so server-rendered and browser-rendered navigation match.
- ReportShell: while the sidebar shows icons only (48rem to 64rem, or collapsed), each link shows its label as a Tooltip on hover and focus, and a page without an `icon` gets a generic icon instead of a blank item.
- ReportShell: the mobile navigation Drawer closes when the viewport widens to the sidebar layout, and focus moves to the main content.
- ReportShell: an embedded utility page without an `icon` renders as a text link button instead of a clipped icon-only button.
- WidgetFrame: the root is now a named group (`role="group"`), so screen readers announce the widget's title.
- Table: the `surface` values are exported as the `TableSurface` type.
