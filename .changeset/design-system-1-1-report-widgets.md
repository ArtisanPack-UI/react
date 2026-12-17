---
'@artisanpack-ui/react': minor
---

Add the design system 1.1 report widgets: WidgetFrame, SummaryCallout, LiveIndicator, EventLog, Timeline's sessions variant, RestrictedValue, LockedField and TruncateMiddle.

- **WidgetFrame (new, `/layout`):** the frame every report widget shares. It has a title at `headingLevel`, a description, a scope line with a report link, and a read-only filter line. It comes in `compact` and `full` sizes. Its states are `ready`, `loading` (shown after 300 ms), `refreshing`, `stale`, `empty` and `error`; `loading` and `refreshing` set `aria-busy` on the root (#132).
- **SummaryCallout (new, `/data`):** one sentence with its figures in `<mark>`, in the `ai` or `plain` variant. The `writing` state shows skeleton lines. An Explain popover is controlled with `open` and `onOpenChange`. AI text renders as text, never as HTML (#132).
- **LiveIndicator (new, `/feedback`):** a dot and one line for a view that updates on its own. The relative time ticks after mount. Each pause, failure and resume reaches the page's Announcer once; `announce={false}` silences it. Built on `useLiveIndicator` (#133).
- **EventLog (new, `/data`):** a stream of recent events, newest first, built on `useEventLog`. Rows arrive at most once per `interval` and are capped at `cap`. Busy streams group their repeats. The log holds on hover or with the Pause button (`paused`, `onPausedChange`). It is never a live region (#134).
- **Timeline:** `variant="sessions"` renders `days`: day headings, a device rail that mirrors in RTL, session cards, nested events and linked sessions (`linkedLabel`). `groupTimelineSessions` is re-exported from `/data` to build `days` (#134).
- **RestrictedValue (new, `/feedback`):** a placeholder, `inline` or `notice`, for something the viewer can't see. It has no prop or slot for the hidden value (#135).
- **LockedField (new, `/form`):** a setting fixed by config, shown as a read-only native input that is focusable and never submitted. The input is described by its badge and reason. The reason names the config key and file as left-to-right code (#135).
- **TruncateMiddle (new, `/utility`):** cuts a long path or title in the middle and keeps its end. The whole value is the accessible name, read once. While the value is cut, a tooltip shows the whole value and the component is a tab stop. `onTruncatedChange` reports the change (#136).

Every built-in label is translatable, in every shipped catalogue.
