---
title: LiveIndicator
menu_order: 50
meta_description: The React LiveIndicator component. A dot and one line for a view that updates on its own, with states, relative time and announcements.
---

# LiveIndicator

A dot and one line of text for a view that updates on its own, such as "Live · updated 3s ago". It shows whether the feed is live, paused, updating or failing, keeps the relative time current, and sends each pause, failure and resume once to the page's [Announcer](announcer.md). Put it in a page or card header beside the data it describes.

**Since:** 2.2.

```ts
import { LiveIndicator } from '@artisanpack-ui/react/feedback';
// or
import { LiveIndicator } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Announcer, LiveIndicator } from '@artisanpack-ui/react/feedback';

export function VisitorsHeader({ updatedAt }: { updatedAt: Date }) {
  return (
    <>
      <h2>Visitors right now</h2>
      <LiveIndicator updatedAt={updatedAt} />
      <Announcer />
    </>
  );
}
```

LiveIndicator owns no live region. Render one [Announcer](announcer.md) per page so its announcements are read.

### States

`state` is the feed's state. You own it: set it from your polling or socket code.

| State      | Shows                                              | Use it when                                                       |
| ---------- | -------------------------------------------------- | ----------------------------------------------------------------- |
| `live`     | "Live", or "Live · updated {time}"; the dot pulses | Updates arrive on their own.                                      |
| `paused`   | "Paused", or "Paused · updated {time}"             | The reader paused updates, or they paused after a long idle.      |
| `hidden`   | "Live · paused while this tab is hidden"           | Updates paused because the tab is hidden.                         |
| `updating` | "Live · updating…"                                 | An update is on its way, such as when the tab comes back.         |
| `error`    | "Couldn't update", or "Live · last updated {time}" | The last update failed; the numbers shown are the last good ones. |

An unknown state reads as `live`. The dot's color and shape reinforce the state (a hollow ring when paused or hidden), but the text always names it.

```tsx
import { useEffect, useState } from 'react';
import { Announcer, LiveIndicator, type LiveIndicatorState } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

export function LiveVisitors() {
  const [state, setState] = useState<LiveIndicatorState>('live');
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [retryIn, setRetryIn] = useState<number | null>(null);

  useEffect(() => {
    if (state === 'paused') return undefined;
    const timer = setInterval(async () => {
      try {
        const response = await fetch('/api/visitors/now');
        if (!response.ok) throw new Error(response.statusText);
        setUpdatedAt(new Date());
        setRetryIn(null);
        setState('live');
      } catch {
        setRetryIn(30);
        setState('error');
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [state]);

  return (
    <>
      <LiveIndicator state={state} updatedAt={updatedAt} retryIn={retryIn} />
      <Button
        size="sm"
        variant="ghost"
        color="neutral"
        onClick={() => setState(state === 'paused' ? 'live' : 'paused')}
      >
        {state === 'paused' ? 'Resume' : 'Pause'}
      </Button>
      <Announcer />
    </>
  );
}
```

Pausing and resuming are buttons beside the indicator; LiveIndicator has no keyboard shortcuts of its own.

### Relative time

`updatedAt` is when the data on screen was last updated: a `Date`, epoch milliseconds or an ISO 8601 string. `live`, `paused` and `error` then read how long ago, "just now" under 2 seconds. The time refreshes every second under a minute, then every 30 seconds. `locale` sets the language of the time and the retry count; it defaults to the [`TranslationProvider`](../../translations.md)'s locale, else the browser's.

The first render, on the server too, shows the state without the time. The time shows after mount, so hydration never mismatches.

### Announcements

Each pause, failure and resume is announced once, politely, through a bubbling `announce` event from the root: "Live updates paused.", "Live updates resumed.", and "Live updates failed. Retrying in {seconds} seconds." (with `retryIn`) or "Live updates failed." (without). The state the indicator mounts with, `hidden`, `updating` and the ticking time are never announced. `hidden` doesn't count as a change, so a failure the tab was hidden through still announces the resume, and coming back through `updating` reads as the resume.

Set `announce={false}` when the page announces these itself, or for a second indicator of the same feed.

### Sizes

`md` suits page and card headers, `sm` dense rows and small widgets.

```tsx
import { LiveIndicator } from '@artisanpack-ui/react/feedback';

export function WidgetStatus() {
  return <LiveIndicator size="sm" state="paused" announce={false} />;
}
```

## Props

| Prop        | Type                                                      | Default  | Description                                                                                                                        |
| ----------- | --------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `state`     | `'live' \| 'paused' \| 'hidden' \| 'updating' \| 'error'` | `'live'` | The feed's state. Emitted as `data-state`.                                                                                         |
| `updatedAt` | `Date \| number \| string \| null`                        | —        | When the data on screen was last updated. `live`, `paused` and `error` then read how long ago. Emitted as `data-updated-at` (ISO). |
| `retryIn`   | `number \| null`                                          | —        | With `error`, the seconds until the next try, for the announcement. Emitted as `data-retry-in`.                                    |
| `size`      | `'sm' \| 'md'`                                            | `'md'`   | `md` in page and card headers, `sm` in dense rows. Emitted as `data-size`.                                                         |
| `locale`    | `string`                                                  | —        | BCP 47 locale for the relative time and the retry count. Defaults to the provider's locale, else the browser's.                    |
| `announce`  | `boolean`                                                 | `true`   | Sends each pause, failure and resume to the page's Announcer.                                                                      |
| `strings`   | `LiveIndicatorStrings`                                    | —        | Replacement text by name; see [Translated text](#translated-text). Keys you leave out keep their translated defaults.              |
| `classes`   | `Partial<Record<LiveIndicatorPart, string>>`              | —        | Extra classes per [part](#parts). `classes.root` merges with `className`.                                                          |

`className`, `style`, `ref` and every other native `<span>` attribute go to the root. LiveIndicator takes no `children`; the text comes from the state.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-live-indicator` class, and every part carries `data-scope="live-indicator"` and a `data-part` attribute you can also target in CSS.

| Part    | Element | Description                                               |
| ------- | ------- | --------------------------------------------------------- |
| `root`  | `span`  | The indicator, `.apui-live-indicator`, with `data-state`. |
| `dot`   | `span`  | The status dot. `aria-hidden`. Pulses while `live`.       |
| `label` | `span`  | The text naming the state and the time.                   |

## Translated text

Every built-in string has a name. Pass replacements through `strings`; `{time}` is the relative time and `{seconds}` the retry wait.

| Name               | Default English                                       |
| ------------------ | ----------------------------------------------------- |
| `live`             | `Live`                                                |
| `liveAt`           | `Live · updated {time}`                               |
| `paused`           | `Paused`                                              |
| `pausedAt`         | `Paused · updated {time}`                             |
| `hidden`           | `Live · paused while this tab is hidden`              |
| `updating`         | `Live · updating…`                                    |
| `error`            | `Couldn't update`                                     |
| `errorAt`          | `Live · last updated {time}`                          |
| `justNow`          | `just now`                                            |
| `announcePaused`   | `Live updates paused.`                                |
| `announceResumed`  | `Live updates resumed.`                               |
| `announceError`    | `Live updates failed. Retrying in {seconds} seconds.` |
| `announceErrorOne` | `Live updates failed. Retrying in {seconds} second.`  |
| `announceErrorNow` | `Live updates failed.`                                |

`announceErrorOne` is the form for one second. `announceError` may hold more plural forms separated by `|`, for languages that need them. The catalogue's retry strings follow the [`TranslationProvider`](../../translations.md)'s plural rules (English ones when they aren't translated), so a `locale` set for the time and the number doesn't change which form is read; strings you pass follow `locale`'s. [`TranslationProvider`](../../translations.md) translates the defaults app-wide; a string you pass in `strings` wins over the catalogue.

## Types

```ts
import type {
  LiveIndicatorPart,
  LiveIndicatorProps,
  LiveIndicatorSize,
  LiveIndicatorState,
  LiveIndicatorStrings,
} from '@artisanpack-ui/react/feedback';
```

| Type                   | Description                                                                             |
| ---------------------- | --------------------------------------------------------------------------------------- |
| `LiveIndicatorProps`   | The component's props.                                                                  |
| `LiveIndicatorState`   | `'live' \| 'paused' \| 'hidden' \| 'updating' \| 'error'`                               |
| `LiveIndicatorSize`    | `'sm' \| 'md'`                                                                          |
| `LiveIndicatorStrings` | Replacement strings, by the names in [Translated text](#translated-text), all optional. |
| `LiveIndicatorPart`    | `'root' \| 'dot' \| 'label'`                                                            |

## Accessibility

LiveIndicator isn't focusable and has no keyboard behavior.

- The text always names the state; the dot's color and shape only reinforce it.
- It owns no live region. Each pause, failure and resume is announced once through the page's [Announcer](announcer.md); render one per page.
- `hidden`, `updating`, the ticking time and the state it mounts with are never announced.
- The live dot's pulse stops under reduced motion and in forced colors; the dot stays.
- Pause and resume with buttons beside it. There are no single-key shortcuts.
- Text keeps a 4.5:1 contrast ratio on every surface in every theme, and the dot 3:1.

## Related

- [LiveIndicator in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/live-indicator): anatomy, tokens and live examples.
- [Announcer](announcer.md), which reads its announcements.
- [SaveStatus](save-status.md) for autosave state.
- [KpiCard](../data/kpi-card.md) and [PageHeader](../layout/page-header.md), where it usually sits.
