---
title: Announcer
menu_order: 20
meta_description: The React Announcer component and announceFrom. The page's one live region, reading status changes once as whole sentences, with every prop and part.
---

# Announcer

The page's one live region. Filter changes, refreshed numbers and status changes are read through it, once, as whole sentences; widgets such as [SaveStatus](save-status.md) and [LiveIndicator](live-indicator.md) send their messages to it instead of keeping a live region of their own. Render one per page, usually in the root layout. [ReportShell](../layout/report-shell.md) has one built in.

**Since:** 2.2.

```ts
import { Announcer, announceFrom } from '@artisanpack-ui/react/feedback';
// or
import { Announcer, announceFrom } from '@artisanpack-ui/react';
```

## Usage

Render the Announcer once, then ask it to speak from anywhere with `announceFrom()`:

```tsx
import { Announcer, announceFrom } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

export function ShareView() {
  return (
    <>
      <Button
        onClick={(event) => {
          void navigator.clipboard.writeText(window.location.href);
          announceFrom(event.currentTarget, 'Link to this view copied.');
        }}
      >
        Copy link
      </Button>
      <Announcer />
    </>
  );
}
```

`announceFrom()` dispatches a bubbling `announce` event, and the Announcer listens on `window`, so a message sent from inside a portalled popover, drawer or dialog still reaches it.

### Politeness

Messages are polite by default: read when the screen reader is idle. Pass `'assertive'` only for errors that need attention now. Each politeness has its own region.

```tsx
import { Announcer, announceFrom } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

export function Publish() {
  async function publish(target: HTMLElement) {
    const response = await fetch('/api/listings/42/publish', { method: 'POST' });
    if (response.ok) announceFrom(target, 'Listing published.');
    else announceFrom(target, "Couldn't publish the listing. Try again.", 'assertive');
  }

  return (
    <>
      <Button onClick={(event) => void publish(event.currentTarget)}>Publish</Button>
      <Announcer />
    </>
  );
}
```

### Timing

Messages that arrive within `delay` ms (150 by default) of each other are read as one utterance, in order, and a message repeated in that window is read once. So "Filter added: Country is United States." and "Report updating." become one sentence. An identical message said again later is read again: the region empties first and refills a moment later. `throttle` keeps two utterances of the same politeness at least that many ms apart, and what arrives meanwhile is read together afterwards. `clearAfter` empties the region after speaking (7 seconds by default), so someone reading the page later doesn't find a stale sentence; `0` keeps the text.

```tsx
import type { ReactNode } from 'react';
import { Announcer } from '@artisanpack-ui/react/feedback';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Announcer delay={250} throttle={1000} clearAfter={10000} />
    </>
  );
}
```

The timing props can change after mount; the next message uses the new values.

### Speaking through a ref

`announceRef` receives an `announce(message, politeness?)` function, React's counterpart to `announce()` on the Livewire and Vue components. With `listen="none"`, the Announcer ignores `announce` events and speaks only through this function, for example a second, scoped announcer. Messages said before the Announcer has attached are kept and read once it has.

```tsx
import { useRef } from 'react';
import { Announcer, type AnnounceFunction } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

export function Counter() {
  const announce = useRef<AnnounceFunction>(null);

  return (
    <>
      <Button onClick={() => announce.current?.('Three listings selected.')}>Select all</Button>
      <Announcer listen="none" announceRef={announce} />
    </>
  );
}
```

`listen` is read when the Announcer mounts. With several Announcers listening on one page, the first one attached reads each event and the others ignore it.

### Portal

On the client, the regions move to the end of `document.body` (a React portal), marked `data-live-announcer`, so a modal [Dialog](../layout/dialog.md) or [Drawer](../layout/drawer.md) that hides the rest of the page with `aria-hidden` never silences them. The server renders them in place, and the move happens after hydration. `portal={false}` keeps them where you render them.

## Props

| Prop          | Type                                     | Default    | Description                                                                                                                |
| ------------- | ---------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| `delay`       | `number`                                 | `150`      | Messages arriving within this many ms of each other are read as one utterance; a message repeated in that window once.     |
| `throttle`    | `number`                                 | `0`        | The least time between two utterances of the same politeness, in ms. What arrives meanwhile is read together afterwards.   |
| `clearAfter`  | `number`                                 | `7000`     | Empties the region this many ms after speaking. `0` keeps the text.                                                        |
| `listen`      | `'window' \| 'none'`                     | `'window'` | `window` hears `announce` events from anywhere on the page; `none` speaks only through `announceRef`. Read once, at mount. |
| `announceRef` | `Ref<AnnounceFunction>`                  | —          | Receives the `announce(message, politeness?)` function.                                                                    |
| `portal`      | `boolean`                                | `true`     | Moves the regions to the end of `document.body` on the client, so a modal's `aria-hidden` never hides them.                |
| `classes`     | `Partial<Record<AnnouncerPart, string>>` | —          | Extra classes per [part](#parts). `classes.root` merges with `className`.                                                  |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. The ref points at the root wherever it renders, in place or in the portal. The Announcer takes no `children`: the controller writes the regions' text, never React, so a re-render can't empty a region mid-sentence.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-announcer` class, which hides it visually, and every part carries `data-scope="announcer"` and a `data-part` attribute.

| Part        | Element | Description                                                                      |
| ----------- | ------- | -------------------------------------------------------------------------------- |
| `root`      | `div`   | The announcer, `.apui-announcer`, marked `data-live-announcer`.                  |
| `polite`    | `div`   | The polite region: `role="status"`, `aria-live="polite"`, `aria-atomic="true"`.  |
| `assertive` | `div`   | The assertive region, for errors: `aria-live="assertive"`, `aria-atomic="true"`. |

## Functions

### announceFrom

```ts
function announceFrom(
  target: EventTarget,
  message: string,
  politeness?: AnnouncerPoliteness,
): boolean;
```

Asks the page's Announcer to read `message`: dispatches a bubbling, cancelable `announce` event, with `detail: { message, politeness }`, from `target` (an element, or `window`).

| Parameter    | Type                      | Description                                                     |
| ------------ | ------------------------- | --------------------------------------------------------------- |
| `target`     | `EventTarget`             | Where the event starts. Use the element the message is about.   |
| `message`    | `string`                  | A whole, translated sentence. Empty messages are ignored.       |
| `politeness` | `'polite' \| 'assertive'` | `'polite'` by default. `'assertive'` is only for urgent errors. |

Returns `true` when an Announcer heard the message (it calls `preventDefault()` on events it speaks). Components with a fallback region of their own, such as SaveStatus, write there only when this returns `false`, so a page never has two regions saying the same thing.

```tsx
import { announceFrom } from '@artisanpack-ui/react/feedback';

export function announceFilterAdded(chip: HTMLElement, label: string) {
  announceFrom(chip, `Filter added: ${label}.`);
}
```

It's re-exported from `@artisanpack-ui/behavior`. Translate the message before you send it; see [Translating your own text](../../translations.md#translating-your-own-text).

## Types

```ts
import type {
  AnnounceFunction,
  AnnouncerListen,
  AnnouncerPart,
  AnnouncerPoliteness,
  AnnouncerProps,
} from '@artisanpack-ui/react/feedback';
```

| Type                  | Description                                                                        |
| --------------------- | ---------------------------------------------------------------------------------- |
| `AnnouncerProps`      | The component's props.                                                             |
| `AnnouncerPart`       | `'root' \| 'polite' \| 'assertive'`                                                |
| `AnnouncerListen`     | `'window' \| 'none'`                                                               |
| `AnnounceFunction`    | `(message: string, politeness?: AnnouncerPoliteness) => void`, from `announceRef`. |
| `AnnouncerPoliteness` | `'polite' \| 'assertive'`                                                          |

## Accessibility

The Announcer is visually hidden, never focusable, and has no keyboard behavior.

- Use one Announcer per page. Widgets dispatch `announce` events and never carry a live region of their own.
- Both regions are in the page, empty, from the first render, so the first message is read.
- The polite region is `role="status"` with `aria-atomic="true"`. The assertive region is `aria-live="assertive"` and is only for errors.
- Messages arriving together are read as one utterance, each once, and the regions empty `clearAfter` ms after speaking.
- Your app decides what's worth saying: a filter change once, a ticking number only on a meaningful change and at most once a minute, a status change once each. Offer a "Read summary" button for the rest.
- Every message should be a whole, translated sentence.

## Related

- [Announcer in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/announcer): anatomy, tokens and live examples.
- [SaveStatus](save-status.md) and [LiveIndicator](live-indicator.md), which announce through it.
- [ReportShell](../layout/report-shell.md), which renders one for you.
- [Toast](toast.md) for visible, timed notifications.
