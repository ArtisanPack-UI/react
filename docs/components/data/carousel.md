---
title: Carousel
menu_order: 40
meta_description: The React Carousel component. Scroll-snapped slides with buttons, dots, several per view, loop and autoplay, with every prop and part.
---

# Carousel

Shows a row of slides one view at a time, with previous and next buttons and a dot per position. It renders a `<div class="apui-carousel">` region on the behavior engine's carousel (the same one [ImageSlider](image-slider.md) runs on). Each slide is a [Card](../layout/card.md) by default, or whatever `renderSlide` draws. Use it for featured items you can browse in place; for a full-width image slideshow, use ImageSlider.

```ts
import { Carousel } from '@artisanpack-ui/react/data';
// or
import { Carousel } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Carousel, type CarouselSlide } from '@artisanpack-ui/react/data';

const properties: CarouselSlide[] = [
  {
    id: 'oak',
    image: '/img/oak.jpg',
    alt: 'Brick house with an oak tree',
    title: 'Oak Street',
    description: '3 bedrooms',
    href: '/homes/oak',
  },
  {
    id: 'pine',
    image: '/img/pine.jpg',
    alt: 'Cabin among pines',
    title: 'Pine Lane',
    description: '2 bedrooms',
    href: '/homes/pine',
  },
  {
    id: 'elm',
    image: '/img/elm.jpg',
    alt: 'White house on a corner',
    title: 'Elm Court',
    description: '4 bedrooms',
    href: '/homes/elm',
  },
];

export function Featured() {
  return <Carousel title="Featured properties" slides={properties} />;
}
```

Each slide becomes a Card from its `image`, `alt`, `title`, `description` and `href`. Give every image an `alt`.

### Title and buttons

With `title`, the carousel renders a header with the heading (an `h3` by default, set with `headingLevel`) and outline previous and next buttons beside it. Without a title, soft buttons overlay the slides.

### Several slides per view

`perView` shows that many slides at once (a whole number), with the next one peeking. The dots then step by page, not by slide.

```tsx
import { Carousel, type CarouselSlide } from '@artisanpack-ui/react/data';

export function Listings({ slides }: { slides: CarouselSlide[] }) {
  return <Carousel title="New listings" perView={3} slides={slides} />;
}
```

### Custom slides

`renderSlide` draws each slide's content and receives the slide and its index. `slides` can be any type; the Carousel is generic over it. Give each slide a distinct `id` so a reordered list keeps each slide's own state; without distinct ids, slides are keyed by position.

```tsx
import { Carousel } from '@artisanpack-ui/react/data';
import { Card } from '@artisanpack-ui/react/layout';

interface Quote {
  id: number;
  text: string;
  author: string;
}

const quotes: Quote[] = [
  { id: 1, text: 'Sold in a week.', author: 'Dana' },
  { id: 2, text: 'Smooth from start to finish.', author: 'Lee' },
];

export function Testimonials() {
  return (
    <Carousel
      label="Customer notes"
      slides={quotes}
      renderSlide={(quote) => (
        <Card>
          <p>{quote.text}</p>
          <p>{quote.author}</p>
        </Card>
      )}
    />
  );
}
```

A slide's `content` key also replaces the Card, as in 2.x. Prefer `renderSlide`.

### Loop and autoplay

`loop` wraps from the last position to the first and back. `autoplay` advances every `interval` milliseconds and adds a pause button. Autoplay pauses on hover and focus, and starts paused when the user prefers reduced motion.

```tsx
import { Carousel, type CarouselSlide } from '@artisanpack-ui/react/data';

export function Promotions({ slides }: { slides: CarouselSlide[] }) {
  return <Carousel label="Promotions" slides={slides} loop autoplay interval={7000} />;
}
```

### Controlled position

`index` with `onIndexChange` controls the shown position (0-based). `defaultIndex` sets where an uncontrolled carousel starts.

```tsx
import { useState } from 'react';
import { Carousel, type CarouselSlide } from '@artisanpack-ui/react/data';

export function Steps({ slides }: { slides: CarouselSlide[] }) {
  const [index, setIndex] = useState(0);

  return (
    <>
      <Carousel label="Tour" slides={slides} index={index} onIndexChange={setIndex} />
      <p>
        Position {index + 1} of {slides.length}
      </p>
    </>
  );
}
```

## Props

| Prop             | Type                                         | Default                  | Description                                                                                      |
| ---------------- | -------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------ |
| `slides`         | `Slide[]`                                    | —                        | Required. The slides, in order. `CarouselSlide` objects by default; any type with `renderSlide`. |
| `perView`        | `number`                                     | `1`                      | Slides in view at once, a whole number. Above 1 the next one peeks.                              |
| `index`          | `number`                                     | —                        | The position shown, 0-based (controlled). Pair it with `onIndexChange`.                          |
| `defaultIndex`   | `number`                                     | `0`                      | The starting position of an uncontrolled carousel.                                               |
| `loop`           | `boolean`                                    | `false`                  | Wraps from the last position to the first and back.                                              |
| `autoplay`       | `boolean`                                    | `false`                  | Advances every `interval` ms, with a pause button.                                               |
| `interval`       | `number`                                     | `5000`                   | Milliseconds between slides while autoplay runs.                                                 |
| `title`          | `string`                                     | —                        | A heading in the header, with the buttons beside it. Without it the buttons overlay the slides.  |
| `headingLevel`   | `number`                                     | `3`                      | The title's heading level, clamped to 2–6.                                                       |
| `label`          | `string`                                     | —                        | Names the region. Falls back to a passed `aria-label`, then `title`, then `'Carousel'`.          |
| `renderSlide`    | `(slide: Slide, index: number) => ReactNode` | —                        | Renders one slide's content. Without it each slide is a Card.                                    |
| `previousLabel`  | `string`                                     | `'Previous slide'`       | The previous button's accessible name.                                                           |
| `nextLabel`      | `string`                                     | `'Next slide'`           | The next button's accessible name.                                                               |
| `indicatorLabel` | `string`                                     | `'Go to slide {index}'`  | A dot's accessible name. `{index}` is replaced.                                                  |
| `slideLabel`     | `string`                                     | `'{index} of {count}'`   | A slide's accessible name. `{index}` and `{count}` are replaced.                                 |
| `playLabel`      | `string`                                     | `'Start slide rotation'` | The autoplay button's name while paused.                                                         |
| `pauseLabel`     | `string`                                     | `'Stop slide rotation'`  | The autoplay button's name while playing.                                                        |
| `onIndexChange`  | `(index: number) => void`                    | —                        | See [Callbacks](#callbacks).                                                                     |
| `classes`        | `Partial<Record<CarouselPart, string>>`      | —                        | Extra classes per [part](#parts). `classes.root` is merged with `className`.                     |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. The native `title` attribute is replaced by the `title` prop. Your `style` is merged over the carousel's own layout variables.

## Controlled and uncontrolled

| Value    | Controlled prop | Default prop   | Change callback | Payload  |
| -------- | --------------- | -------------- | --------------- | -------- |
| Position | `index`         | `defaultIndex` | `onIndexChange` | `number` |

## Callbacks

| Callback        | Payload         | Description                                                                                                     |
| --------------- | --------------- | --------------------------------------------------------------------------------------------------------------- |
| `onIndexChange` | `index: number` | The carousel moved to another position (buttons, dots, keys, swipe, autoplay). Setting `index` doesn't call it. |

DOM listeners pass through to the root `<div>` and run alongside the carousel's own.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-carousel` class, and every other part carries a `data-part` attribute you can also target in CSS. Multi-word parts are kebab-case there, such as `itemGroup` as `data-part="item-group"`.

| Part              | Element   | Description                                                                          |
| ----------------- | --------- | ------------------------------------------------------------------------------------ |
| `root`            | `div`     | The carousel region, `.apui-carousel`.                                               |
| `autoplayTrigger` | `button`  | The play and pause button. Only rendered with `autoplay`. First in the Tab order.    |
| `header`          | `div`     | The title and buttons. Only rendered with `title`.                                   |
| `title`           | `h2`–`h6` | The heading, at `headingLevel`.                                                      |
| `viewport`        | `div`     | Clips the track.                                                                     |
| `itemGroup`       | `div`     | The scroll-snapped track. Focusable, and a polite live region while not autoplaying. |
| `item`            | `div`     | One slide, a group named "n of N".                                                   |
| `prevTrigger`     | `button`  | The previous button, a `Button`.                                                     |
| `nextTrigger`     | `button`  | The next button, a `Button`.                                                         |
| `indicatorGroup`  | `div`     | The dots. Only rendered with more than one position.                                 |
| `indicator`       | `button`  | One dot.                                                                             |

## Translated text

| Text                         | Default English        | Override         |
| ---------------------------- | ---------------------- | ---------------- |
| The region's name            | `Carousel`             | `label`          |
| The previous button          | `Previous slide`       | `previousLabel`  |
| The next button              | `Next slide`           | `nextLabel`      |
| A dot                        | `Go to slide {index}`  | `indicatorLabel` |
| A slide                      | `{index} of {count}`   | `slideLabel`     |
| The autoplay button, paused  | `Start slide rotation` | `playLabel`      |
| The autoplay button, playing | `Stop slide rotation`  | `pauseLabel`     |

[`TranslationProvider`](../../translations.md) translates the defaults app-wide. A prop you pass wins over the catalogue.

## Types

```ts
import type { CarouselPart, CarouselProps, CarouselSlide } from '@artisanpack-ui/react/data';
```

| Type            | Description                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------- |
| `CarouselProps` | The component's props, generic over the slide type: `CarouselProps<Slide = CarouselSlide>`.                   |
| `CarouselSlide` | A default slide: `id`, `image`, `alt`, `title`, `description`, `href`, the 2.x `content`, and any other keys. |
| `CarouselPart`  | The 11 part names listed in [Parts](#parts).                                                                  |

## Accessibility

| Keys                      | Action                                                                                                                     |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `Tab`, `Shift+Tab`        | Move between the autoplay button, the previous and next buttons, the track and the dots.                                   |
| `Enter`, `Space`          | On a button or dot: shows its position, or pauses and resumes autoplay.                                                    |
| `ArrowRight`, `ArrowLeft` | On the dots: show the next or previous position. They follow the text direction, so in RTL `ArrowLeft` shows the next one. |
| `Home`, `End`             | On the dots: show the first or last position.                                                                              |

- The root is a region with `aria-roledescription="carousel"`, named by `label`, a passed `aria-label`, the title, or "Carousel".
- Each slide is a group with `aria-roledescription="slide"`, named "n of N". Slides out of view are hidden from assistive technology.
- The track is a polite live region, turned off while autoplay runs, so moves are announced.
- The buttons and dots have translatable accessible names. The current dot carries `aria-current`.
- Autoplay never runs without a visible pause button, which comes first in the Tab order. It pauses on hover and focus, and starts paused under `prefers-reduced-motion`.
- Give each slide image an `alt`. The previous and next icons mirror in RTL.

## Related

- [Carousel in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/carousel): anatomy, tokens and live examples.
- [ImageSlider](image-slider.md) for a full-width image slideshow.
- [ImageGallery](image-gallery.md) for a grid of images with a lightbox.
- [Card](../layout/card.md), the default slide.
