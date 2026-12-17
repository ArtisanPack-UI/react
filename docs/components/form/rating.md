---
title: Rating
menu_order: 190
meta_description: The React Rating component. Shows a star score with half stars and a review count, or collects one with native radios.
---

# Rating

A star score. Read-only, it shows a score as one image with a text alternative, half stars and an optional review count. As an input, it collects a score with native radios, one per star. Use it for reviews and feedback.

```ts
import { Rating } from '@artisanpack-ui/react/form';
// or
import { Rating } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Rating } from '@artisanpack-ui/react/form';

export function RateTheViewing() {
  const [score, setScore] = useState<number | null>(null);

  return <Rating label="Rate the viewing" value={score} onValueChange={setScore} />;
}
```

### Showing a score

`readonly` shows the score instead of collecting it. The stars round to the nearest half, and the value text rounds to one decimal. `count` adds the number of reviews.

```tsx
import { Rating } from '@artisanpack-ui/react/form';

export function ListingScore() {
  return <Rating readonly value={4.2} count={17} />;
}
```

This renders the stars, "4.2" and "(17 reviews)". The count uses the singular "(1 review)" for one.

### Number of stars

`max` sets the number of stars. It defaults to `5`.

```tsx
import { Rating } from '@artisanpack-ui/react/form';

export function DifficultyRating() {
  return <Rating label="Rate the difficulty" max={10} />;
}
```

### Changing the labels

`valueLabel` is the read-only text alternative and each radio's name. It takes `:value` and `:max` placeholders and defaults to the translated ":value out of :max". `countLabel` is the count text with a `:count` placeholder. A `countLabel` you pass is used for every count, so it doesn't change for one.

```tsx
import { Rating } from '@artisanpack-ui/react/form';

export function FrenchScore() {
  return (
    <Rating
      readonly
      value={4.5}
      count={12}
      valueLabel=":value sur :max"
      countLabel="(:count avis)"
    />
  );
}
```

### Sizes and disabled

```tsx
import { Rating } from '@artisanpack-ui/react/form';

export function RatingStates() {
  return (
    <>
      <Rating label="Rating" size="sm" />
      <Rating label="Rating" size="lg" />
      <Rating label="Rating" defaultValue={3} disabled />
    </>
  );
}
```

## Props

| Prop            | Type                                  | Default                | Description                                                                                            |
| --------------- | ------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `value`         | `number \| null`                      | —                      | The score (controlled). Read-only, it rounds to the nearest half star. `null` checks no star.          |
| `defaultValue`  | `number`                              | —                      | The initial score of an uncontrolled input.                                                            |
| `onValueChange` | `(value: number) => void`             | —                      | Called with the chosen score.                                                                          |
| `max`           | `number`                              | `5`                    | The number of stars.                                                                                   |
| `readonly`      | `boolean`                             | `false`                | Shows the score instead of collecting it.                                                              |
| `disabled`      | `boolean`                             | `false`                | Disables the radios.                                                                                   |
| `size`          | `'sm' \| 'md' \| 'lg'`                | `'md'`                 | Star size. Emitted as `data-size`.                                                                     |
| `count`         | `number`                              | —                      | The number of reviews, shown after the value.                                                          |
| `label`         | `string`                              | —                      | The input's accessible name, such as "Rate the viewing". Not used when read-only.                      |
| `valueLabel`    | `string`                              | `':value out of :max'` | The read-only text alternative and each radio's name, with `:value` and `:max`. Translated by default. |
| `countLabel`    | `string`                              | `'(:count reviews)'`   | The count text, with `:count`. Without it, "(:count review)" is used for one.                          |
| `name`          | `string`                              | the rating's id        | The radios' shared name. Pass it to submit the score with a form.                                      |
| `classes`       | `Partial<Record<RatingPart, string>>` | —                      | Extra classes per [part](#parts). `classes.root` is merged with `className`.                           |

`className`, the `ref` and every other attribute (`id`, `data-*`, listeners) go to the root `<div>`. Rating sets the root's `role` and `aria-label` itself. Each radio's id is the rating's id plus the star number, such as `review-3`.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload  |
| ---------- | -------------- | --------------- | -------- |
| `value`    | `defaultValue` | `onValueChange` | `number` |

Read-only, Rating only shows `value` (or `defaultValue`). Uncontrolled radios don't follow a form reset; control the value if your form resets.

## Callbacks

| Callback        | Payload  | Description                                   |
| --------------- | -------- | --------------------------------------------- |
| `onValueChange` | `number` | A star was chosen. The payload is its number. |

Listeners you pass, such as `onChange` and `onFocus`, go to the root, where radio events bubble to them.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-rating` class and the other parts carry a `data-part` attribute (with `data-scope="rating"`), so you can also target them in CSS.

| Part      | Element | Description                                                                                                                                                         |
| --------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `root`    | `div`   | The rating, `.apui-rating`. `role="img"` when read-only, else `role="radiogroup"`. Carries `data-size`, `data-disabled`, and `data-readonly` or `data-interactive`. |
| `item`    | `label` | One star as an input, wrapping its radio. Not rendered when read-only.                                                                                              |
| `control` | `input` | A native radio. Not rendered when read-only.                                                                                                                        |
| `star`    | `span`  | A drawn star. `aria-hidden`. Read-only, it carries `data-filled` or `data-half`.                                                                                    |
| `half`    | `span`  | The half-star overlay inside a star.                                                                                                                                |
| `value`   | `span`  | The numeric score. `aria-hidden`. Rendered when there's a score.                                                                                                    |
| `count`   | `span`  | The review count. `aria-hidden` when read-only, since the image already carries the score.                                                                          |

## Constants

### RATING_DEFAULT_VALUE_LABEL

```ts
const RATING_DEFAULT_VALUE_LABEL = ':value out of :max';
```

The English default for `valueLabel`. Use it as the translation key, or as a base for your own text.

## Translated text

| Prop         | Default English                        |
| ------------ | -------------------------------------- |
| `valueLabel` | `:value out of :max`                   |
| `countLabel` | `(:count review)` / `(:count reviews)` |

`valueLabel` is looked up through [`TranslationProvider`](../../translations.md) when you don't pass it, so one catalogue translates every Rating.

> **Note:** The default count text isn't translated yet: without `countLabel`, Rating shows the English "(:count review)" or "(:count reviews)". Pass `countLabel` in other languages.

## Types

```ts
import type { RatingPart, RatingProps, RatingSize } from '@artisanpack-ui/react/form';
```

| Type          | Description                                                               |
| ------------- | ------------------------------------------------------------------------- |
| `RatingProps` | The component's props, including the root `<div>` attributes.             |
| `RatingSize`  | `'sm' \| 'md' \| 'lg'`                                                    |
| `RatingPart`  | `'root' \| 'item' \| 'control' \| 'star' \| 'half' \| 'value' \| 'count'` |

## Accessibility

| Keys                     | Action                                                 |
| ------------------------ | ------------------------------------------------------ |
| `Tab`                    | Moves focus to the checked star, or the first.         |
| `ArrowRight`, `ArrowUp`  | Raises the score by one, following the text direction. |
| `ArrowLeft`, `ArrowDown` | Lowers the score by one, following the text direction. |
| `Space`                  | Chooses the focused star.                              |

- Read-only, the root is `role="img"` with the value label, such as "4.2 out of 5". The stars are decorative.
- As an input, the root is `role="radiogroup"` named by `label`, and each radio is named by the value label, such as "3 out of 5". Always pass `label` for an input.
- Disabled sets `aria-disabled` on the radiogroup and `disabled` on each radio.
- The stars run in the inline direction and mirror under right-to-left layouts. The half star fills from the start side.
- The filled stars follow the native `:checked` state.
- The numeric value shows next to the stars, so color is never the only cue.
- Shows a visible focus ring on the star whose radio has `:focus-visible`.

## Related

- [Rating in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/rating): anatomy, tokens and live examples.
- [RadioGroup](radio-group.md) for choosing one option by name.
- [Range](range.md) for picking a value on a scale.
