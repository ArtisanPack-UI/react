---
title: SaveStatus
menu_order: 80
meta_description: The React SaveStatus component. An autosave indicator for saving, saved, offline, error and conflict states, with relative time and announcements.
---

# SaveStatus

An autosave indicator for a page header, toolbar or status bar. Idle, saving, saved (with how long ago), offline (with changes waiting), error and conflict each show as an icon and text. It announces changes of meaning, not every save, through the page's [Announcer](announcer.md).

**Since:** 2.2.

```ts
import { SaveStatus } from '@artisanpack-ui/react/feedback';
// or
import { SaveStatus } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Announcer, SaveStatus, type SaveStatusState } from '@artisanpack-ui/react/feedback';
import { Textarea } from '@artisanpack-ui/react/form';

export function NoteEditor() {
  const [status, setStatus] = useState<SaveStatusState>('idle');
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  async function save(body: string) {
    setStatus('saving');
    try {
      const response = await fetch('/api/notes/42', { method: 'PUT', body });
      if (!response.ok) throw new Error(response.statusText);
      setSavedAt(new Date());
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  }

  return (
    <>
      <SaveStatus status={status} savedAt={savedAt} />
      <Textarea label="Note" onValueChange={(body) => void save(body)} />
      <Announcer />
    </>
  );
}
```

You own the state: set `status` from your save code. Render one [Announcer](announcer.md) per page so the announcements are heard; SaveStatus has a fallback region for pages without one.

### States

| State      | Icon             | Text                                                        |
| ---------- | ---------------- | ----------------------------------------------------------- |
| `idle`     | `cloud-check`    | "All changes saved". Nothing changed since the page loaded. |
| `saving`   | `loader-circle`  | "Saving…". The icon spins, except under reduced motion.     |
| `saved`    | `check`          | "Saved", or "Saved 2 minutes ago" with `savedAt`.           |
| `offline`  | `cloud-off`      | "Offline", or "Offline · 3 changes waiting" with `queued`.  |
| `error`    | `circle-alert`   | "Couldn't save".                                            |
| `conflict` | `triangle-alert` | "Changed elsewhere". Someone else changed it.               |

An unknown status reads as `idle`. Color only reinforces the state: warning for offline, error for error and conflict, success for the saved check.

### Saved time

`savedAt` is when the last save finished: a `Date`, epoch milliseconds or an ISO 8601 string. `saved` then reads how long ago, "just now" under 45 seconds, then minutes, hours, days and so on, kept current every 30 seconds. `locale` sets the language of the time and the count; it defaults to the [`TranslationProvider`](../../translations.md)'s locale, else the browser's.

The first render, on the server too, shows `saved` without the time. The time shows after mount, so hydration never mismatches.

### Offline queue and messages

`queued` is how many changes are waiting while offline. `message` replaces the text of `saved`, `offline`, `error` or `conflict`, such as why a save failed, and is announced in its place. It doesn't apply to `idle` or `saving`.

```tsx
import { SaveStatus } from '@artisanpack-ui/react/feedback';

export function Statuses() {
  return (
    <>
      <SaveStatus status="offline" queued={3} />
      <SaveStatus status="error" message="Couldn't save: the note is over 10,000 characters." />
      <SaveStatus status="conflict" size="sm" />
    </>
  );
}
```

### Announcements

Announcements go to the page's Announcer as a bubbling `announce` event. `idle` and `saving` are never announced, and neither is the state SaveStatus mounts with. Other states are announced when their message differs from the last one announced, so "Saved" is said once while someone types, and again after an error, offline or conflict announcement. Announcements leave out the relative time and the queued count, and are at least `throttle` ms apart (2000 by default); a newer one replaces one that's waiting.

The visually hidden `announcer` part is the fallback region. It's filled only when no Announcer heard the event, and empties after 5 seconds, so a page never has two regions saying the same thing.

## Props

| Prop       | Type                                                                  | Default  | Description                                                                                                               |
| ---------- | --------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------- |
| `status`   | `'idle' \| 'saving' \| 'saved' \| 'offline' \| 'error' \| 'conflict'` | `'idle'` | The save's state. Emitted as `data-state`.                                                                                |
| `savedAt`  | `Date \| number \| string \| null`                                    | —        | When the last save finished. `saved` then reads how long ago. Emitted as `data-saved-at` (ISO).                           |
| `queued`   | `number`                                                              | `0`      | How many changes are waiting while offline. Emitted as `data-queued` when above 0.                                        |
| `message`  | `string \| null`                                                      | —        | Replaces the text of `saved`, `offline`, `error` or `conflict`, and is announced in its place. Emitted as `data-message`. |
| `size`     | `'sm' \| 'md'`                                                        | `'md'`   | `md` beside page titles and in toolbars, `sm` in status bars. Emitted as `data-size`.                                     |
| `locale`   | `string`                                                              | —        | BCP 47 locale for the relative time and the count. Defaults to the provider's locale, else the browser's.                 |
| `throttle` | `number`                                                              | `2000`   | The minimum time between two announcements, in ms.                                                                        |
| `strings`  | `SaveStatusStrings`                                                   | —        | Replacement text by name; see [Translated text](#translated-text). Keys you leave out keep their translated defaults.     |
| `classes`  | `Partial<Record<SaveStatusPart, string>>`                             | —        | Extra classes per [part](#parts). `classes.root` merges with `className`.                                                 |

`className`, `style`, `ref` and every other native `<span>` attribute go to the root. SaveStatus takes no `children`; the text comes from the state.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-save-status` class, and every part carries `data-scope="save-status"` and a `data-part` attribute you can also target in CSS.

| Part        | Element | Description                                                                                      |
| ----------- | ------- | ------------------------------------------------------------------------------------------------ |
| `root`      | `span`  | The indicator, `.apui-save-status`, with `data-state`.                                           |
| `icon`      | `span`  | The state's icon. `aria-hidden`.                                                                 |
| `label`     | `span`  | The visible text. Not a live region, so the ticking time isn't read out.                         |
| `announcer` | `span`  | The fallback live region, `role="status"`, visually hidden. Filled only when no Announcer heard. |

## Translated text

Every built-in string has a name. Pass replacements through `strings`; `{time}` is the relative time and `{count}` the changes waiting.

| Name        | Default English                     |
| ----------- | ----------------------------------- |
| `idle`      | `All changes saved`                 |
| `saving`    | `Saving…`                           |
| `saved`     | `Saved`                             |
| `savedAt`   | `Saved {time}`                      |
| `justNow`   | `just now`                          |
| `offline`   | `Offline`                           |
| `queuedOne` | `Offline · {count} change waiting`  |
| `queued`    | `Offline · {count} changes waiting` |
| `error`     | `Couldn't save`                     |
| `conflict`  | `Changed elsewhere`                 |

`queuedZero`, `queuedTwo`, `queuedFew` and `queuedMany` hold the other plural forms for languages that need them; each falls back to `queued`. [`TranslationProvider`](../../translations.md) translates the defaults app-wide, and picks the queued form by the catalogue's own plural rules (see [Placeholders and plurals](../../translations.md#placeholders-and-plurals)). A string you pass in `strings` wins over the catalogue.

## Types

```ts
import type {
  SaveStatusPart,
  SaveStatusProps,
  SaveStatusSize,
  SaveStatusState,
  SaveStatusStrings,
  SaveStatusTime,
} from '@artisanpack-ui/react/feedback';
```

| Type                | Description                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `SaveStatusProps`   | The component's props.                                                                                              |
| `SaveStatusState`   | `'idle' \| 'saving' \| 'saved' \| 'offline' \| 'error' \| 'conflict'`                                               |
| `SaveStatusSize`    | `'sm' \| 'md'`                                                                                                      |
| `SaveStatusStrings` | Replacement strings, by the names in [Translated text](#translated-text) plus the extra plural forms, all optional. |
| `SaveStatusTime`    | `Date \| number \| string \| null \| undefined`                                                                     |
| `SaveStatusPart`    | `'root' \| 'icon' \| 'label' \| 'announcer'`                                                                        |

## Accessibility

SaveStatus isn't focusable and has no keyboard behavior.

- Every state has its own icon and text; color only reinforces it.
- Announcements go to the page's [Announcer](announcer.md). The `announcer` part is a fallback `role="status"` region, used only when no Announcer heard the event.
- `idle`, `saving` and the state it mounts with are never announced. "Saved" is said once while someone types.
- Announcements leave out the relative time and the queued count, and are at least `throttle` ms apart. The fallback region empties after 5 seconds.
- The saving icon stops spinning under reduced motion.
- Text keeps a 4.5:1 contrast ratio on every surface in every theme.

## Related

- [SaveStatus in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/save-status): anatomy, tokens and live examples.
- [Announcer](announcer.md), which reads its announcements.
- [PageHeader](../layout/page-header.md), whose `meta` is a common place for it.
- [LiveIndicator](live-indicator.md) for views that update on their own.
