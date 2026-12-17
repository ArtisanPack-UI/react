---
'@artisanpack-ui/react': patch
---

React 18 and translation fixes.

- Stat, KpiCard, ConditionBuilder and DashboardGrid no longer log "A callback ref should not return a function" on every mount under React 18. React 19 still runs a callback ref's returned cleanup.
- Markdown no longer logs a `useLayoutEffect` warning on every server render under React 18.
- Arabic: LiveIndicator's retry announcement now uses the right plural form for the number of seconds (for example the dual for 2 and the singular noun for 11 and up), picked by the `TranslationProvider`'s plural rules even when `locale` is another language.
- Japanese and Chinese: "Saved …", "Live · updated …", "Paused · updated …" and "Live · last updated …" now read naturally with "just now" as well as with a relative time.
- Timeline docs: `groupTimelineSessions` explains how to avoid hydration mismatches under server-side rendering.
