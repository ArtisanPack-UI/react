---
title: ImageSlider
menu_order: 120
meta_description: The React ImageSlider component. One large image per view with glass captions, a counter, dots, thumbnails, loop and autoplay.
---

# ImageSlider

Shows one large image per view, such as a hero slideshow or a product's photos. It renders a `<div class="apui-image-slider">` region with a fixed-ratio frame, a glass caption over each image, a counter, previous and next buttons, position dots, and optional autoplay and thumbnails. For a row of cards, use [Carousel](carousel.md).

```ts
import { ImageSlider } from '@artisanpack-ui/react/data';
// or
import { ImageSlider } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { ImageSlider, type ImageSliderImage } from '@artisanpack-ui/react/data';

const slides: ImageSliderImage[] = [
  {
    src: '/img/lake.jpg',
    alt: 'A lake at sunrise',
    caption: 'Lakeside',
    description: 'Quiet cabins on the water.',
  },
  { src: '/img/city.jpg', alt: 'A city skyline at night', caption: 'Downtown' },
  { src: '/img/forest.jpg', alt: 'A trail through tall pines' },
];

export function Destinations() {
  return <ImageSlider images={slides} label="Featured destinations" />;
}
```

Every image needs `alt`. `caption` and `description` show on a glass card over the image's foot. Image URLs with an unsafe scheme (anything but relative, `http`, `https`, `blob` or a `data:image/` URL) are dropped. Images after the first load lazily.

### Aspect ratio

`aspectRatio` sets the frame's ratio, in any form CSS takes.

```tsx
import { ImageSlider } from '@artisanpack-ui/react/data';

export function ProductPhotos() {
  return (
    <ImageSlider
      aspectRatio="4 / 3"
      label="Product photos"
      images={[
        { src: '/img/mug-front.jpg', alt: 'A white mug, front' },
        { src: '/img/mug-side.jpg', alt: 'A white mug, side' },
      ]}
    />
  );
}
```

### Thumbnails

`thumbnails` adds a strip of thumbnail buttons under the frame.

```tsx
import { ImageSlider } from '@artisanpack-ui/react/data';

export function WithThumbnails() {
  return (
    <ImageSlider
      thumbnails
      aspectRatio="16 / 9"
      images={[
        { src: '/img/room-1.jpg', alt: 'The living room' },
        { src: '/img/room-2.jpg', alt: 'The kitchen' },
        { src: '/img/room-3.jpg', alt: 'The bedroom' },
      ]}
    />
  );
}
```

### Loop and autoplay

ImageSlider loops by default: next on the last slide shows the first. Set `loop={false}` to stop at the ends. `autoplay` advances every `interval` milliseconds and adds a pause button. Autoplay pauses while the pointer or focus is on the slider, and starts paused when the user prefers reduced motion (the button still starts it).

```tsx
import { ImageSlider, type ImageSliderImage } from '@artisanpack-ui/react/data';

const slides: ImageSliderImage[] = [
  { src: '/img/lake.jpg', alt: 'A lake at sunrise' },
  { src: '/img/city.jpg', alt: 'A city skyline at night' },
];

export function Rotating() {
  return (
    <>
      <ImageSlider images={slides} autoplay interval={6000} label="Highlights" />
      <ImageSlider images={slides} loop={false} label="Gallery" />
    </>
  );
}
```

### Controlling the slide

The slider tracks its slide on its own, starting at `defaultIndex`. To control it, pass `index` with `onIndexChange` and write the new slide back.

```tsx
import { useState } from 'react';
import { ImageSlider, type ImageSliderImage } from '@artisanpack-ui/react/data';

const slides: ImageSliderImage[] = [
  { src: '/img/lake.jpg', alt: 'A lake at sunrise' },
  { src: '/img/city.jpg', alt: 'A city skyline at night' },
];

export function ControlledSlider() {
  const [shown, setShown] = useState(0);

  return <ImageSlider images={slides} index={shown} onIndexChange={setShown} />;
}
```

## Props

| Prop             | Type                                       | Default                              | Description                                                                                         |
| ---------------- | ------------------------------------------ | ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `images`         | `ImageSliderImage[]`                       | —                                    | Required. The slides, in order. See [Image shape](#image-shape).                                    |
| `aspectRatio`    | `string`                                   | `'21 / 9'`                           | The frame's aspect ratio, as CSS takes it. Set as the `--apui-_image-slider-ratio` custom property. |
| `index`          | `number`                                   | —                                    | The slide shown, 0-based (controlled). Pair it with `onIndexChange`.                                |
| `defaultIndex`   | `number`                                   | `0`                                  | The initial slide of an uncontrolled slider.                                                        |
| `onIndexChange`  | `(index: number) => void`                  | —                                    | Called when the slider moves to another slide. See [Callbacks](#callbacks).                         |
| `loop`           | `boolean`                                  | `true`                               | Wraps from the last slide to the first and back.                                                    |
| `autoplay`       | `boolean`                                  | `false`                              | Advances every `interval` ms, with a pause button.                                                  |
| `interval`       | `number`                                   | `5000`                               | Milliseconds between slides while autoplay runs.                                                    |
| `thumbnails`     | `boolean`                                  | `false`                              | Shows a strip of thumbnails under the frame.                                                        |
| `label`          | `string`                                   | `'Photos'`, translated               | Names the slider region.                                                                            |
| `previousLabel`  | `string`                                   | `'Previous photo'`, translated       | The previous button's accessible name.                                                              |
| `nextLabel`      | `string`                                   | `'Next photo'`, translated           | The next button's accessible name.                                                                  |
| `indicatorLabel` | `string`                                   | `'Photo {index}'`, translated        | A dot's accessible name. `{index}` is replaced.                                                     |
| `slideLabel`     | `string`                                   | `'{index} of {count}'`, translated   | A slide's accessible name. `{index}` and `{count}` are replaced.                                    |
| `counterLabel`   | `string`                                   | `'{index} / {count}'`, translated    | The visible counter text.                                                                           |
| `playLabel`      | `string`                                   | `'Start slide rotation'`, translated | The autoplay button's name while paused.                                                            |
| `pauseLabel`     | `string`                                   | `'Stop slide rotation'`, translated  | The autoplay button's name while playing.                                                           |
| `classes`        | `Partial<Record<ImageSliderPart, string>>` | —                                    | Extra classes per [part](#parts). `classes.root` is merged with `className`.                        |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root `<div>`, merged with the carousel's own props. Name the region with `label`: a passed `aria-label` is replaced by it.

### Image shape

| Key           | Type        | Description                                            |
| ------------- | ----------- | ------------------------------------------------------ |
| `src`         | `string`    | Required. The image's URL. Unsafe schemes are dropped. |
| `alt`         | `string`    | Describes the image. Every image needs it.             |
| `caption`     | `ReactNode` | The glass caption's title.                             |
| `description` | `ReactNode` | The caption's supporting text.                         |

## Controlled and uncontrolled

| State       | Controlled | Uncontrolled   | Change callback | Payload  |
| ----------- | ---------- | -------------- | --------------- | -------- |
| Slide shown | `index`    | `defaultIndex` | `onIndexChange` | `number` |

## Callbacks

| Callback        | Payload         | Description                                                                                                 |
| --------------- | --------------- | ----------------------------------------------------------------------------------------------------------- |
| `onIndexChange` | `index: number` | The slide changed, from a button, a dot, a thumbnail, a swipe or autoplay. Setting `index` doesn't call it. |

DOM listeners pass through to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-image-slider` class, and every part carries `data-scope="image-slider"` and a `data-part` attribute you can also target in CSS. The carousel's parts use kebab-case there, such as `data-part="item-group"` for `itemGroup` and `data-part="prev-trigger"` for `prevTrigger`.

| Part              | Element  | Description                                                                  |
| ----------------- | -------- | ---------------------------------------------------------------------------- |
| `root`            | `div`    | The region, `.apui-image-slider`.                                            |
| `viewport`        | `div`    | The frame. Holds the slides and the overlay controls.                        |
| `itemGroup`       | `div`    | The track, a polite live region.                                             |
| `item`            | `div`    | One slide, a group named by `slideLabel`.                                    |
| `image`           | `img`    | A slide's image.                                                             |
| `caption`         | `div`    | The glass caption card. Only rendered with a caption or description.         |
| `title`           | `p`      | The caption's title.                                                         |
| `description`     | `p`      | The caption's supporting text.                                               |
| `progressText`    | `span`   | The counter, such as "2 / 5".                                                |
| `prevTrigger`     | `button` | The previous button, a [Button](../form/button.md).                          |
| `nextTrigger`     | `button` | The next button, a Button.                                                   |
| `indicatorGroup`  | `div`    | The dots.                                                                    |
| `indicator`       | `button` | One dot. The current one has `aria-current`.                                 |
| `autoplayTrigger` | `button` | The pause and play button. Only rendered with `autoplay`.                    |
| `thumbs`          | `div`    | The thumbnail strip. Only rendered with `thumbnails`.                        |
| `thumb`           | `button` | One thumbnail, named by its image's alt. The current one has `aria-current`. |

## Translated text

These defaults go through the [`TranslationProvider`](../../translations.md), so a catalogue translates them app-wide. The props win over the catalogue.

| Prop             | Default English        |
| ---------------- | ---------------------- |
| `label`          | "Photos"               |
| `previousLabel`  | "Previous photo"       |
| `nextLabel`      | "Next photo"           |
| `indicatorLabel` | "Photo {index}"        |
| `slideLabel`     | "{index} of {count}"   |
| `counterLabel`   | "{index} / {count}"    |
| `playLabel`      | "Start slide rotation" |
| `pauseLabel`     | "Stop slide rotation"  |

## Types

```ts
import type {
  ImageSliderImage,
  ImageSliderPart,
  ImageSliderProps,
} from '@artisanpack-ui/react/data';
```

| Type               | Description                                  |
| ------------------ | -------------------------------------------- |
| `ImageSliderProps` | The component's props.                       |
| `ImageSliderImage` | One slide. See [Image shape](#image-shape).  |
| `ImageSliderPart`  | The 16 part names listed in [Parts](#parts). |

## Accessibility

| Keys                      | Action                                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `Tab`, `Shift+Tab`        | Move between the previous and next buttons, the dots, the autoplay button and the thumbnails.                             |
| `Enter`, `Space`          | On a button, dot or thumbnail: shows its slide, or pauses and resumes autoplay.                                           |
| `ArrowRight`, `ArrowLeft` | On the dots: show the next or previous slide. They follow the text direction, so in RTL `ArrowLeft` shows the next slide. |
| `Home`, `End`             | On the dots: show the first or last slide.                                                                                |

- The root is a region with `aria-roledescription="carousel"`, named by `label`.
- Each slide is a group with `aria-roledescription="slide"`, named by its position. Slides out of view are hidden from assistive technology.
- The track is a polite live region, turned off while autoplay runs, so moves are announced.
- Every image needs `alt` text. Keep captions as text, never baked into the image.
- The buttons and dots have translatable accessible names. The current dot carries `aria-current`.
- Autoplay has a pause button and stops while the pointer or focus is on the slider.
- The glass caption falls back to the raised surface under reduced transparency and in high contrast. The previous and next icons mirror in RTL.

## Related

- [ImageSlider in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/image-slider): anatomy, tokens and live examples.
- [Carousel](carousel.md) for a row of cards.
- [ImageGallery](image-gallery.md) for a grid with a lightbox.
- [Translations](../../translations.md) for the default labels.
