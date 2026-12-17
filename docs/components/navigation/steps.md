---
title: Steps
menu_order: 90
meta_description: The React Steps component. Progress through a sequence from data or Step children, with states, icons, vertical layout and clickable completed steps.
---

# Steps

Shows progress through a sequence, such as a checkout or a setup wizard. It renders an ordered list: steps before the current one are complete, the current one is marked, and the rest are upcoming. Completed steps can be buttons that go back.

```ts
import { Step, Steps } from '@artisanpack-ui/react/navigation';
// or
import { Step, Steps } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Step, Steps } from '@artisanpack-ui/react/navigation';

export function CheckoutProgress() {
  return (
    <Steps value={2} label="Checkout">
      <Step title="Cart" />
      <Step title="Shipping" />
      <Step title="Payment" />
      <Step title="Review" />
    </Steps>
  );
}
```

`value` is the current step, from 1. Steps are numbered by their position.

### Steps from data

Pass the steps as `steps` instead of `Step` children. Data steps render before any children.

```tsx
import { Steps, type StepItem } from '@artisanpack-ui/react/navigation';

const steps: StepItem[] = [
  { title: 'Account', description: 'Your name and email' },
  { title: 'Workspace', description: 'Name and invite your team' },
  { title: 'Billing', description: 'Choose a plan' },
];

export function SetupProgress() {
  return <Steps steps={steps} value={1} label="Setup" />;
}
```

### States and icons

A step's own `state` wins over `value`: `complete`, `current`, `upcoming` or `error`. Complete steps show a check and error steps an x, each with visually hidden text ("Completed", "Error"). `icon` replaces the marker's number or check with an icon from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons).

```tsx
import { Step, Steps } from '@artisanpack-ui/react/navigation';

export function ImportProgress() {
  return (
    <Steps label="Import">
      <Step title="Upload" state="complete" icon="upload" />
      <Step title="Map columns" state="error" description="2 columns couldn't be matched" />
      <Step title="Import" state="upcoming" />
    </Steps>
  );
}
```

### Vertical

`orientation="vertical"` stacks the steps in a column, with room for longer descriptions.

```tsx
import { Step, Steps } from '@artisanpack-ui/react/navigation';

export function OnboardingChecklist() {
  return (
    <Steps orientation="vertical" value={2} label="Onboarding">
      <Step title="Connect your site" description="Add the tracking snippet to your pages." />
      <Step title="Invite your team" description="Teammates see the same reports you do." />
      <Step title="Set a goal" description="Track sign-ups, purchases or any event." />
    </Steps>
  );
}
```

### Going back

With `clickable`, completed steps' titles become buttons that call `onValueChange` with the step's number. Upcoming steps can't be reached.

```tsx
import { useState } from 'react';
import { Step, Steps } from '@artisanpack-ui/react/navigation';

export function Wizard() {
  const [step, setStep] = useState(3);
  return (
    <Steps value={step} clickable onValueChange={setStep} label="New listing">
      <Step title="Details" />
      <Step title="Photos" />
      <Step title="Pricing" />
    </Steps>
  );
}
```

Steps doesn't keep the current step itself: update `value` from `onValueChange`.

## Props

| Prop            | Type                                 | Default                   | Description                                                                                                                            |
| --------------- | ------------------------------------ | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `steps`         | `StepItem[]`                         | —                         | The steps as data, rendering the same steps as `Step` children. Rendered before `children`.                                            |
| `value`         | `number`                             | —                         | The current step, from 1. Steps before it are complete, after it upcoming. Without it, every step without its own `state` is upcoming. |
| `orientation`   | `'horizontal' \| 'vertical'`         | `'horizontal'`            | A row, or a column with room for longer descriptions. Emitted as `data-orientation`.                                                   |
| `clickable`     | `boolean`                            | `false`                   | Completed steps' titles become buttons that call `onValueChange`.                                                                      |
| `label`         | `string`                             | —                         | The list's accessible name.                                                                                                            |
| `completeLabel` | `string`                             | `'Completed'`, translated | Hidden text in a complete step's marker.                                                                                               |
| `errorLabel`    | `string`                             | `'Error'`, translated     | Hidden text in an error step's marker.                                                                                                 |
| `classes`       | `Partial<Record<StepsPart, string>>` | —                         | Extra classes per [part](#parts), its steps' included. `classes.root` merges with `className`.                                         |
| `onValueChange` | `(value: number) => void`            | —                         | A completed step was chosen while `clickable`. See [Callbacks](#callbacks).                                                            |
| `children`      | `ReactNode`                          | —                         | `Step` elements, numbered after the data steps.                                                                                        |

Each `StepItem` takes `title` (`ReactNode`, required), `description` (`ReactNode`), `state` (`StepState`) and `icon` (`string`), as on `Step`.

`className` and every other native attribute go to the root `<ol>`, except `onChange`, which Steps doesn't take. The ref points at the `<ol>`.

## Callbacks

| Callback        | Payload         | Description                                                                                                       |
| --------------- | --------------- | ----------------------------------------------------------------------------------------------------------------- |
| `onValueChange` | `value: number` | A completed step's title was clicked while `clickable`, with that step's number. Setting `value` doesn't call it. |

## Parts

Pass extra classes to a part with `classes` on `Steps`. Every part except `root` carries `data-scope="steps"` and a `data-part` attribute you can also target in CSS. The root carries the `.apui-steps` class and `data-orientation`.

| Part          | Element            | Description                                                              |
| ------------- | ------------------ | ------------------------------------------------------------------------ |
| `root`        | `ol`               | The list, `.apui-steps`.                                                 |
| `step`        | `li`               | One step, with `data-state`. The current step has `aria-current="step"`. |
| `marker`      | `span`             | The number, check, x or icon, with the hidden state text.                |
| `title`       | `span` or `button` | The step's name. A button on a completed step while `clickable`.         |
| `connector`   | `span`             | The line to the next step. `aria-hidden`.                                |
| `description` | `span`             | Supporting text under the title. Only rendered with a description.       |

## Step

One step of a `Steps`, as a direct child. It's numbered by its position among the parent's steps.

### Step props

| Prop          | Type        | Default | Description                                                     |
| ------------- | ----------- | ------- | --------------------------------------------------------------- |
| `title`       | `ReactNode` | —       | The step's name. `children` override it.                        |
| `description` | `ReactNode` | —       | Supporting text under the title.                                |
| `state`       | `StepState` | —       | The step's own state. Without it, the parent's `value` decides. |
| `icon`        | `string`    | —       | An icon name that replaces the marker's number or check.        |
| `children`    | `ReactNode` | —       | The step's name. Replaces `title`.                              |

`className` and every other native `<li>` attribute go to the step's `<li>`. The ref points at the `<li>`.

## Translated text

| Prop            | Default English |
| --------------- | --------------- |
| `completeLabel` | `Completed`     |
| `errorLabel`    | `Error`         |

The props win. Without them, the defaults go through the catalogue, so [`TranslationProvider`](../../translations.md) translates them app-wide.

## Types

```ts
import type {
  StepItem,
  StepProps,
  StepState,
  StepsOrientation,
  StepsPart,
  StepsProps,
} from '@artisanpack-ui/react/navigation';
```

| Type               | Description                                                                  |
| ------------------ | ---------------------------------------------------------------------------- |
| `StepsProps`       | The component's props.                                                       |
| `StepProps`        | Step's props.                                                                |
| `StepItem`         | One step in `steps`: `title`, `description`, `state`, `icon`.                |
| `StepState`        | `'complete' \| 'current' \| 'upcoming' \| 'error'`. Emitted as `data-state`. |
| `StepsOrientation` | `'horizontal' \| 'vertical'`                                                 |
| `StepsPart`        | `'root' \| 'step' \| 'marker' \| 'title' \| 'connector' \| 'description'`    |

## Accessibility

| Keys              | Action                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------- |
| `Tab`             | Moves through the completed steps' buttons, when `clickable`. Otherwise Steps has no stops. |
| `Enter` / `Space` | Goes back to the focused completed step.                                                    |

- An ordered list, so the count and position are announced. Name it with `label`.
- The current step has `aria-current="step"`.
- Complete and error steps carry visually hidden text (`completeLabel`, `errorLabel`), not only an icon.
- Markers and connectors meet 3:1 against the surface; titles and descriptions 4.5:1.
- Only completed steps are buttons when `clickable`. Upcoming steps can't be reached.
- A visible focus ring shows on `:focus-visible`.

## Related

- [Steps in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/steps): anatomy, tokens and live examples.
- [Progress](../data/progress.md) for progress as a bar.
- [Tabs](../layout/tabs.md) for switching between views freely.
- [Form](../form/form-component.md) for the fields of each step.
