---
title: SummaryCallout
menu_order: 180
meta_description: The React SummaryCallout component. One sentence that answers the page's question, rule-based or AI-written, with marked figures and an Explain popover.
---

# SummaryCallout

One sentence that answers the page's question, placed before any chart, with the figures it turns on in `<mark>`. It renders a `<div class="apui-summary-callout">`. The `plain` variant is a rule-based sentence. The `ai` variant leads with an AI label and can offer an Explain button that opens a popover with the figures behind the sentence.

**Since:** 2.2.

```ts
import { SummaryCallout } from '@artisanpack-ui/react/data';
// or
import { SummaryCallout } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { SummaryCallout } from '@artisanpack-ui/react/data';

export function TrafficSummary() {
  return (
    <SummaryCallout caption="Summary from the numbers below">
      Sessions up <mark>9.8%</mark> on the previous 28 days (24,615), mostly from{' '}
      <mark>Organic search</mark> (+1,430).
    </SummaryCallout>
  );
}
```

`children` are the sentence, rendered in a `<p>`. Wrap each figure or name it turns on in a `<mark>`. `caption` adds a line under it that says where the sentence came from.

### AI-written sentences

`variant="ai"` leads with an "AI" badge (with hidden "Written by AI" text). Use it for every sentence an AI wrote, and never mix AI and rule-based text in one callout.

> **Note:** AI output is untrusted, because visitor data reaches the prompt. Never render it as HTML (no `dangerouslySetInnerHTML`): have the model return the sentence as text segments and render each as text, wrapping the figures in `<mark>` yourself, as below and as the [AI example](https://docs.artisanpackui.dev/documentation/design-system/components/summary-callout) does. React escapes text children.

```tsx
import { SummaryCallout } from '@artisanpack-ui/react/data';

interface Segment {
  text: string;
  mark?: boolean;
}

export function AiSummary({ segments }: { segments: Segment[] }) {
  return (
    <SummaryCallout
      variant="ai"
      caption="Written by AI from this report's totals. No visitor-level data is sent."
    >
      {segments.map((segment, index) =>
        segment.mark ? <mark key={index}>{segment.text}</mark> : segment.text,
      )}
    </SummaryCallout>
  );
}
```

### Explain

`explain` takes the popover's content: every figure the sentence uses, so each claim can be checked, plus a note or actions. Setting it shows the Explain button. The popover is a non-modal dialog titled "How this summary was written" (`explainTitle`). It renders in place, after the meta row, so it ships in the server render.

```tsx
import { SummaryCallout } from '@artisanpack-ui/react/data';

const figures = [
  'Sessions: 24,615 against 22,418 in the previous 28 days (+9.8%).',
  'Organic search: +1,430 sessions, the largest change of any channel.',
];

export function ExplainedSummary() {
  return (
    <SummaryCallout
      variant="ai"
      caption="Written by AI from this report's totals."
      explain={
        <ul>
          {figures.map((figure) => (
            <li key={figure}>{figure}</li>
          ))}
        </ul>
      }
    >
      Sessions are up <mark>10%</mark>, mostly from <mark>organic search</mark>.
    </SummaryCallout>
  );
}
```

### Writing state

While the AI writes, `state="writing"` shows two skeleton lines in place of the sentence and "Writing summary…" with a spinner, and sets `aria-busy` on the root. The caption and the Explain button are hidden, and an open popover closes. The callout never announces itself: when the sentence lands, have the page's [Announcer](../feedback/announcer.md) read it.

```tsx
import { SummaryCallout } from '@artisanpack-ui/react/data';

export function PendingSummary({ text }: { text: string | null }) {
  return (
    <SummaryCallout variant="ai" state={text === null ? 'writing' : 'ready'}>
      {text}
    </SummaryCallout>
  );
}
```

### Controlling the popover

The Explain popover works on its own. Pass `open` and `onOpenChange` to control it, or `defaultOpen` to start it open.

```tsx
import { useState } from 'react';
import { SummaryCallout } from '@artisanpack-ui/react/data';

export function ControlledExplain() {
  const [open, setOpen] = useState(false);

  return (
    <SummaryCallout
      variant="ai"
      open={open}
      onOpenChange={setOpen}
      explain={<p>Sessions: 24,615 against 22,418 in the previous 28 days.</p>}
    >
      Sessions are up <mark>10%</mark>.
    </SummaryCallout>
  );
}
```

## Props

| Prop            | Type                                          | Default                                      | Description                                                                                                                                |
| --------------- | --------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `children`      | `ReactNode`                                   | —                                            | The sentence. Wrap each figure in a `<mark>`. Pass AI output as text children only, never as HTML.                                         |
| `variant`       | `'ai' \| 'plain'`                             | `'plain'`                                    | `ai`: written by AI, led by the AI label. `plain`: a rule-based sentence with no label. Emitted as `data-variant`.                         |
| `state`         | `'ready' \| 'writing'`                        | `'ready'`                                    | `writing`: skeleton lines in place of the sentence, `writingLabel` beside a spinner, and `aria-busy` on the root. Emitted as `data-state`. |
| `caption`       | `ReactNode`                                   | —                                            | The line under the sentence: where it came from. Hidden while writing.                                                                     |
| `explain`       | `ReactNode`                                   | —                                            | The Explain popover's content. Set, it shows the Explain button.                                                                           |
| `open`          | `boolean`                                     | —                                            | Whether the Explain popover is open (controlled). Pair it with `onOpenChange`.                                                             |
| `defaultOpen`   | `boolean`                                     | `false`                                      | The initial state of an uncontrolled popover.                                                                                              |
| `onOpenChange`  | `(open: boolean) => void`                     | —                                            | Called when the popover opens or closes. See [Callbacks](#callbacks).                                                                      |
| `aiLabel`       | `string`                                      | `'AI'`, translated                           | The AI label's text, in the `ai` variant.                                                                                                  |
| `aiDescription` | `string`                                      | `'Written by AI'`, translated                | Hidden text after the AI label.                                                                                                            |
| `explainLabel`  | `string`                                      | `'Explain'`, translated                      | The Explain button's text.                                                                                                                 |
| `explainTitle`  | `string`                                      | `'How this summary was written'`, translated | The popover's title, which names it.                                                                                                       |
| `writingLabel`  | `string`                                      | `'Writing summary…'`, translated             | The status while writing.                                                                                                                  |
| `classes`       | `Partial<Record<SummaryCalloutPart, string>>` | —                                            | Extra classes per [part](#parts). `classes.root` is merged with `className`.                                                               |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root.

## Controlled and uncontrolled

| State                | Controlled | Uncontrolled  | Change callback | Payload   |
| -------------------- | ---------- | ------------- | --------------- | --------- |
| Explain popover open | `open`     | `defaultOpen` | `onOpenChange`  | `boolean` |

## Callbacks

| Callback       | Payload         | Description                                                                                                           |
| -------------- | --------------- | --------------------------------------------------------------------------------------------------------------------- |
| `onOpenChange` | `open: boolean` | The Explain popover opened or closed itself: the button, `Escape` or a click outside. Setting `open` doesn't call it. |

DOM listeners pass through to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-summary-callout` class, and every other part carries `data-scope="summary-callout"` and a `data-part` attribute you can also target in CSS.

| Part             | Element  | Description                                                                                         |
| ---------------- | -------- | --------------------------------------------------------------------------------------------------- |
| `root`           | `div`    | The callout, `.apui-summary-callout`.                                                               |
| `body`           | `div`    | The AI label and the sentence.                                                                      |
| `aiLabel`        | `span`   | The AI label, a soft secondary [Badge](badge.md) with the sparkles icon. `ai` variant only.         |
| `text`           | `p`      | The sentence. Not rendered while writing.                                                           |
| `placeholder`    | `div`    | The two skeleton lines while writing. `aria-hidden`.                                                |
| `meta`           | `div`    | The Explain button, the caption and the writing status. Only rendered with one of them.             |
| `explainTrigger` | `button` | The Explain button, a ghost [Button](../form/button.md).                                            |
| `caption`        | `span`   | The caption.                                                                                        |
| `status`         | `span`   | The spinner and `writingLabel` while writing.                                                       |
| `explain`        | `div`    | The popover panel, `.apui-popover`, with its title and the `explain` content. Hidden while writing. |

## Translated text

These defaults go through the [`TranslationProvider`](../../translations.md), so a catalogue translates them app-wide. The props win over the catalogue.

| Prop            | Default English                |
| --------------- | ------------------------------ |
| `aiLabel`       | "AI"                           |
| `aiDescription` | "Written by AI"                |
| `explainLabel`  | "Explain"                      |
| `explainTitle`  | "How this summary was written" |
| `writingLabel`  | "Writing summary…"             |

## Types

```ts
import type {
  SummaryCalloutPart,
  SummaryCalloutProps,
  SummaryCalloutState,
  SummaryCalloutVariant,
} from '@artisanpack-ui/react/data';
```

| Type                    | Description                                  |
| ----------------------- | -------------------------------------------- |
| `SummaryCalloutProps`   | The component's props.                       |
| `SummaryCalloutVariant` | `'ai' \| 'plain'`                            |
| `SummaryCalloutState`   | `'ready' \| 'writing'`                       |
| `SummaryCalloutPart`    | The 10 part names listed in [Parts](#parts). |

## Accessibility

| Keys             | Action                                                            |
| ---------------- | ----------------------------------------------------------------- |
| `Enter`, `Space` | On the Explain button: opens the popover and moves focus into it. |
| `Escape`         | Closes the popover and returns focus to the Explain button.       |

- The AI label is text ("AI") with hidden `aiDescription`, never an icon alone. AI and plain sentences are never mixed in one callout.
- Emphasis is semibold as well as tinted, so it never relies on color. In forced colors it uses `Mark` and `MarkText`.
- While writing, the root is `aria-busy`, the skeleton is hidden from screen readers, and the status is visible text. The callout never announces itself: use the page's [Announcer](../feedback/announcer.md) to read the new sentence.
- The Explain button carries `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`. The popover is a non-modal dialog named by `explainTitle`.
- Explain should list every figure the sentence uses, so each claim can be checked.
- Text keeps 4.5:1: the sentence on the surface, the emphasis on its tint, and the caption in muted text.

## Related

- [SummaryCallout in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/summary-callout): anatomy, tokens and live examples.
- [Announcer](../feedback/announcer.md) to read the sentence when it lands.
- [Popover](../layout/popover.md) for other anchored panels.
- [Skeleton](../feedback/skeleton.md), used while writing.
- [AI](../ai.md) for the AI settings and usage components.
- [Translations](../../translations.md) for the default labels.
