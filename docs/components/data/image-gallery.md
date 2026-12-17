---
title: ImageGallery
menu_order: 110
meta_description: The React ImageGallery component. A grid of images that opens an accessible lightbox with a counter, captions, thumbnails and downloads.
---

# ImageGallery

A grid of images that opens a lightbox. It renders a `<div class="apui-image-gallery">` with a `<figure>` per image. Each image is a button that opens the lightbox on it: a dialog with the image, a counter and caption, previous and next buttons, and a strip of thumbnails. Use it for photo sets such as product or listing photos.

```ts
import { ImageGallery } from '@artisanpack-ui/react/data';
// or
import { ImageGallery } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { ImageGallery, type ImageGalleryImage } from '@artisanpack-ui/react/data';

const photos: ImageGalleryImage[] = [
  { src: '/img/cabin-front.jpg', alt: 'The cabin from the lake shore', caption: 'Front' },
  { src: '/img/cabin-kitchen.jpg', alt: 'A kitchen with wood counters', caption: 'Kitchen' },
  { src: '/img/cabin-bedroom.jpg', alt: 'A bedroom with a queen bed' },
  { src: '/img/cabin-deck.jpg', alt: 'A deck facing the water' },
];

export function CabinPhotos() {
  return <ImageGallery images={photos} />;
}
```

Every image needs `alt`. A `caption` shows under the grid image and after the counter in the lightbox's title, but it doesn't replace `alt`. Image URLs with an unsafe scheme (anything but relative, `http`, `https`, `blob` or a `data:image/` URL) are dropped. Grid and thumbnail images load lazily.

### Columns and a featured image

`columns` sets the grid's column count. `featured` makes the first image span two columns and two rows.

```tsx
import { ImageGallery } from '@artisanpack-ui/react/data';

export function FeaturedPhotos() {
  return (
    <ImageGallery
      columns={3}
      featured
      images={[
        { src: '/img/lobby.jpg', alt: 'The lobby with a fireplace' },
        { src: '/img/pool.jpg', alt: 'An outdoor pool at dusk' },
        { src: '/img/suite.jpg', alt: 'A suite with a city view' },
      ]}
    />
  );
}
```

### Without a lightbox

With `lightbox={false}`, the images render as plain figures and nothing opens.

```tsx
import { ImageGallery } from '@artisanpack-ui/react/data';

export function PlainGrid() {
  return (
    <ImageGallery
      lightbox={false}
      images={[
        { src: '/img/a.jpg', alt: 'A red barn in a field' },
        { src: '/img/b.jpg', alt: 'A tractor at sunset' },
      ]}
    />
  );
}
```

### Downloads

`downloadable` adds a download link for the image shown to the lightbox's bar.

```tsx
import { ImageGallery } from '@artisanpack-ui/react/data';

export function DownloadablePhotos() {
  return (
    <ImageGallery
      downloadable
      images={[
        { src: '/img/plan-1.png', alt: 'The ground floor plan' },
        { src: '/img/plan-2.png', alt: 'The first floor plan' },
      ]}
    />
  );
}
```

### Controlling the lightbox

The lightbox works on its own. To control it, pass `open` with `onOpenChange`, and `index` with `onIndexChange`. A controlled prop shows only what you pass, so write the new value back in the callback.

```tsx
import { useState } from 'react';
import { Button } from '@artisanpack-ui/react/form';
import { ImageGallery, type ImageGalleryImage } from '@artisanpack-ui/react/data';

const photos: ImageGalleryImage[] = [
  { src: '/img/cabin-front.jpg', alt: 'The cabin from the lake shore' },
  { src: '/img/cabin-kitchen.jpg', alt: 'A kitchen with wood counters' },
  { src: '/img/cabin-bedroom.jpg', alt: 'A bedroom with a queen bed' },
];

export function ControlledGallery() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(0);

  return (
    <>
      <Button
        onClick={() => {
          setShown(2);
          setOpen(true);
        }}
      >
        View the bedroom
      </Button>
      <ImageGallery
        images={photos}
        open={open}
        onOpenChange={setOpen}
        index={shown}
        onIndexChange={setShown}
      />
    </>
  );
}
```

### Modal and portal

By default the lightbox is modal (it traps focus, locks scroll and hides the page behind it) and renders at the end of `document.body` through a React portal. With `portal` on, the lightbox renders only on the client, after hydration. `portal={false}` renders it in place, in the server render too. `modal={false}` drops the focus trap and scroll lock.

## Props

| Prop            | Type                                        | Default                           | Description                                                                                |
| --------------- | ------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------ |
| `images`        | `ImageGalleryImage[]`                       | —                                 | Required. The images, in order. See [Image shape](#image-shape).                           |
| `columns`       | `number`                                    | `4`                               | How many columns the grid has. Set as the `--apui-_image-gallery-columns` custom property. |
| `featured`      | `boolean`                                   | `false`                           | The first image spans two columns and two rows. Emitted as `data-featured`.                |
| `lightbox`      | `boolean`                                   | `true`                            | Each image is a button that opens the lightbox. Off renders a plain grid.                  |
| `open`          | `boolean`                                   | —                                 | Whether the lightbox is open (controlled). Pair it with `onOpenChange`.                    |
| `defaultOpen`   | `boolean`                                   | `false`                           | The initial state of an uncontrolled lightbox.                                             |
| `onOpenChange`  | `(open: boolean) => void`                   | —                                 | Called when the lightbox opens or closes itself. See [Callbacks](#callbacks).              |
| `index`         | `number`                                    | —                                 | The image the lightbox shows, 0-based (controlled). Pair it with `onIndexChange`.          |
| `defaultIndex`  | `number`                                    | `0`                               | The initial image of an uncontrolled lightbox.                                             |
| `onIndexChange` | `(index: number) => void`                   | —                                 | Called when the lightbox shows another image.                                              |
| `downloadable`  | `boolean`                                   | `false`                           | Adds a download link for the image shown to the lightbox's bar.                            |
| `modal`         | `boolean`                                   | `true`                            | Traps focus, locks scroll and hides the page behind the lightbox.                          |
| `portal`        | `boolean`                                   | `true`                            | Renders the lightbox at the end of the body, through a React portal.                       |
| `closeLabel`    | `string`                                    | `'Close'`, translated             | The close button's accessible name.                                                        |
| `previousLabel` | `string`                                    | `'Previous photo'`, translated    | The previous button's accessible name.                                                     |
| `nextLabel`     | `string`                                    | `'Next photo'`, translated        | The next button's accessible name.                                                         |
| `downloadLabel` | `string`                                    | `'Download'`, translated          | The download link's accessible name.                                                       |
| `counterLabel`  | `string`                                    | `'{index} / {count}'`, translated | The counter in the lightbox's title. `{index}` (1-based) and `{count}` are replaced.       |
| `thumbsLabel`   | `string`                                    | `'Photos'`, translated            | Names the thumbnail strip.                                                                 |
| `classes`       | `Partial<Record<ImageGalleryPart, string>>` | —                                 | Extra classes per [part](#parts). `classes.root` is merged with `className`.               |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root `<div>`. The lightbox is portalled, so it isn't inside the root.

### Image shape

| Key       | Type        | Description                                                               |
| --------- | ----------- | ------------------------------------------------------------------------- |
| `src`     | `string`    | Required. The image's URL. Unsafe schemes are dropped.                    |
| `alt`     | `string`    | Describes the image. Every image needs it. A caption doesn't replace it.  |
| `caption` | `ReactNode` | Visible text under the grid image, and after the counter in the lightbox. |

## Controlled and uncontrolled

| State         | Controlled | Uncontrolled   | Change callback | Payload   |
| ------------- | ---------- | -------------- | --------------- | --------- |
| Lightbox open | `open`     | `defaultOpen`  | `onOpenChange`  | `boolean` |
| Image shown   | `index`    | `defaultIndex` | `onIndexChange` | `number`  |

## Callbacks

| Callback        | Payload         | Description                                                                                                                                     |
| --------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `onOpenChange`  | `open: boolean` | The lightbox opened or closed itself: a grid image, `Escape`, the backdrop or the close button. Setting `open` doesn't call it.                 |
| `onIndexChange` | `index: number` | The lightbox showed another image: a grid image, the previous and next buttons, a thumbnail or the arrow keys. Setting `index` doesn't call it. |

DOM listeners pass through to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-image-gallery` class and the lightbox panel `.apui-lightbox`. Every part carries `data-scope="image-gallery"` and a `data-part` attribute you can also target in CSS. The lightbox's trigger parts use kebab-case there: `closeTrigger` is `data-part="close-trigger"`, `prevTrigger` is `prev-trigger` and `nextTrigger` is `next-trigger`.

| Part           | Element      | Description                                                                          |
| -------------- | ------------ | ------------------------------------------------------------------------------------ |
| `root`         | `div`        | The gallery, `.apui-image-gallery`.                                                  |
| `grid`         | `div`        | The grid of images.                                                                  |
| `item`         | `figure`     | One image and its caption.                                                           |
| `trigger`      | `button`     | The button around a grid image, named by its alt. Only rendered with `lightbox`.     |
| `image`        | `img`        | A grid image, or the lightbox's large image.                                         |
| `caption`      | `figcaption` | A grid image's caption.                                                              |
| `backdrop`     | `div`        | The dark layer behind the lightbox.                                                  |
| `positioner`   | `div`        | Centers the lightbox panel.                                                          |
| `content`      | `div`        | The lightbox panel, `.apui-lightbox`, the dialog.                                    |
| `bar`          | `div`        | The title, the download link and the close button.                                   |
| `title`        | `h2`         | The counter and caption. Names the dialog and is a polite live region.               |
| `download`     | `a`          | The download link, a [Button](../form/button.md). Only rendered with `downloadable`. |
| `closeTrigger` | `button`     | The close button, a Button.                                                          |
| `stage`        | `div`        | The large image and the previous and next buttons.                                   |
| `prevTrigger`  | `button`     | The previous button, a Button. Disabled with fewer than two images.                  |
| `nextTrigger`  | `button`     | The next button, a Button. Disabled with fewer than two images.                      |
| `thumbs`       | `div`        | The thumbnail strip, a group named by `thumbsLabel`.                                 |
| `thumb`        | `button`     | One thumbnail. The one shown carries `aria-current`.                                 |

## Translated text

These defaults go through the [`TranslationProvider`](../../translations.md), so a catalogue translates them app-wide. The props win over the catalogue.

| Prop            | Default English     |
| --------------- | ------------------- |
| `closeLabel`    | "Close"             |
| `previousLabel` | "Previous photo"    |
| `nextLabel`     | "Next photo"        |
| `downloadLabel` | "Download"          |
| `counterLabel`  | "{index} / {count}" |
| `thumbsLabel`   | "Photos"            |

## Types

```ts
import type {
  ImageGalleryImage,
  ImageGalleryPart,
  ImageGalleryProps,
} from '@artisanpack-ui/react/data';
```

| Type                | Description                                  |
| ------------------- | -------------------------------------------- |
| `ImageGalleryProps` | The component's props.                       |
| `ImageGalleryImage` | One image. See [Image shape](#image-shape).  |
| `ImageGalleryPart`  | The 18 part names listed in [Parts](#parts). |

## Accessibility

| Keys                      | Action                                                                                                                                  |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `Enter`, `Space`          | On an image, opens the lightbox on it.                                                                                                  |
| `ArrowRight`, `ArrowLeft` | In the lightbox: show the next or previous image, wrapping. They follow the text direction, so in RTL `ArrowLeft` shows the next image. |
| `Home`, `End`             | In the lightbox: show the first or last image.                                                                                          |
| `Escape`                  | Closes the lightbox and returns focus to the image that opened it.                                                                      |
| `Tab`, `Shift+Tab`        | Move between the lightbox's buttons. Focus stays in it while it's modal.                                                                |

- Every image needs `alt` text. A grid image's button is named by it and carries `aria-haspopup="dialog"`, and the lightbox shows the same alt.
- The lightbox is a dialog named by its title: the counter and caption, announced as they change.
- Focus moves into the lightbox on open, is trapped there while `modal`, and returns to the image that opened it.
- The previous, next, close and download buttons have translatable accessible names.
- The thumbnail shown carries `aria-current` and a ring, not opacity alone.
- Keep captions as text, never baked into images. The previous and next icons mirror in RTL.

## Related

- [ImageGallery in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/image-gallery): anatomy, tokens and live examples.
- [ImageSlider](image-slider.md) for a full-width slideshow.
- [Carousel](carousel.md) for a row of cards.
- [Dialog](../layout/dialog.md) for other modal content.
- [Translations](../../translations.md) for the default labels.
