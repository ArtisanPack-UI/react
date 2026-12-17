---
title: File
menu_order: 100
meta_description: The React File component. A drop zone over a native file input, with the chosen files listed with size, progress, errors and remove.
---

# File

Uploads files by dropping or browsing. A native file input sits transparent over a drop zone, and the chosen files are listed under it with their size, upload progress, errors and a remove button. Use it for attachments, photos and imports.

```ts
import { File } from '@artisanpack-ui/react/form';
// or
import { File } from '@artisanpack-ui/react';
```

`File` shadows the browser's `File` global in a module that imports it. Where you need both, import the component under another name: `import { File as FileUpload } from '@artisanpack-ui/react/form';`.

## Usage

```tsx
import { File as FileUpload } from '@artisanpack-ui/react/form';

export function Photos() {
  return (
    <FileUpload
      label="Photos"
      name="photos[]"
      multiple
      accept="image/*"
      hint="PNG or JPG, up to 10 MB each."
    />
  );
}
```

Dropping files on the zone drops them on the native input, so the browser handles both dropping and browsing, and the chosen files are submitted with a native form. Without `value`, the component lists the files that were chosen.

### Validating and controlling the list

Pass `value` to control the list, and `onValueChange` to hear the chosen files. Choosing again replaces the list, as the native input does. `maxSize` is emitted as `data-max-size` but isn't enforced: check sizes in `onValueChange` and show an `error`. State the limits in the `hint` before upload, and don't reject a whole batch for one bad file.

```tsx
import { useState } from 'react';
import { File as FileUpload, type FileItem } from '@artisanpack-ui/react/form';

const MAX_SIZE = 10_000_000;

export function Documents() {
  const [files, setFiles] = useState<FileItem[]>([]);

  const choose = (chosen: FileItem[]) => {
    setFiles(
      chosen.map((file) =>
        (file.size ?? 0) > MAX_SIZE
          ? { name: file.name, size: file.size, error: 'Larger than 10 MB.' }
          : file,
      ),
    );
  };

  return (
    <FileUpload
      label="Documents"
      multiple
      maxSize={MAX_SIZE}
      hint="PDF, up to 10 MB each."
      accept="application/pdf"
      value={files}
      onValueChange={choose}
    />
  );
}
```

### Upload progress and stored files

A listed file is a browser `File` or an entry: `{ name, size?, progress?, error? }`. Use entries for files that are uploading or already stored. `progress` (0 to 100) shows a progress bar in place of the size, and `error` marks the row and replaces the size with the message.

```tsx
import { File as FileUpload } from '@artisanpack-ui/react/form';

export function Attachments() {
  return (
    <FileUpload
      label="Attachments"
      variant="compact"
      value={[
        { name: 'lease.pdf', size: 2_400_000 },
        { name: 'floor-plan.png', progress: 45 },
        { name: 'id-scan.heic', error: 'This file type isn’t supported.' },
      ]}
      onRemove={(file) => console.log('Remove', file.name)}
    />
  );
}
```

### Removing files

Each row has a remove button named after its file. Pressing it calls `onRemove` with the file and its index, then `onValueChange` with the list without it. Where the browser allows it, the native input's file list is updated too, so a form submits only the files that are left.

### Variants and states

`variant="compact"` renders a compact row instead of the large centered drop zone. `title` changes the drop zone's main line. `hint`, `error`, `invalid`, `disabled` and `required` work as on [Input](input.md); `disabled` also disables the remove buttons.

## Props

| Prop            | Type                                      | Default                       | Description                                                                                                      |
| --------------- | ----------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `label`         | `ReactNode`                               | —                             | The visible label, for the input. Without it, the title names the input.                                         |
| `title`         | `string`                                  | `'Drop files here or browse'` | The drop zone's main line.                                                                                       |
| `hint`          | `ReactNode`                               | —                             | The limits under the title, linked with `aria-describedby`.                                                      |
| `error`         | `string`                                  | —                             | Validation message. Marks the field invalid and is linked with `aria-describedby`.                               |
| `invalid`       | `boolean`                                 | `false`                       | Marks the field invalid without a message.                                                                       |
| `disabled`      | `boolean`                                 | `false`                       | Disables the input and the remove buttons.                                                                       |
| `required`      | `boolean`                                 | `false`                       | Sets `required` on the input and shows the required mark.                                                        |
| `accept`        | `string`                                  | —                             | The accepted types, such as `image/*` or `.pdf`.                                                                 |
| `multiple`      | `boolean`                                 | `false`                       | Allows several files.                                                                                            |
| `maxSize`       | `number`                                  | —                             | The largest file in bytes, emitted as `data-max-size`. Not enforced: validate in `onValueChange`.                |
| `variant`       | `'dropzone' \| 'compact'`                 | `'dropzone'`                  | A large centered drop zone, or a compact row. Emitted as `data-variant`.                                         |
| `value`         | `FileItem[]`                              | —                             | The files to list (controlled). Without it, the chosen files are listed.                                         |
| `onValueChange` | `(files: FileItem[]) => void`             | —                             | Called with the chosen files, or the list after a removal.                                                       |
| `onRemove`      | `(file: FileItem, index: number) => void` | —                             | Called with a file whose remove button was pressed, before `onValueChange`.                                      |
| `removeLabel`   | `string`                                  | `'Remove :name'`              | The remove buttons' name; `:name` is the file's name.                                                            |
| `classes`       | `Partial<Record<FilePart, string>>`       | —                             | Extra classes per [part](#parts), such as `{ dropzone: 'min-h-48' }`. `classes.root` is merged with `className`. |

`className` goes to the root `<div>`. Every other native attribute, including `id`, `name`, `capture`, `aria-*`, `data-*` and listeners such as `onChange`, goes to the native `<input type="file">`, and so does the `ref`. An `id` you pass becomes the input's id, and the other ids are built from it (`<id>-title`, `<id>-hint`, `<id>-error`). Your own `aria-describedby` is kept and added after the hint and error.

## Controlled and uncontrolled

| Value prop | Default prop | Change callback | Payload      |
| ---------- | ------------ | --------------- | ------------ |
| `value`    | —            | `onValueChange` | `FileItem[]` |

Without `value`, the component lists the files chosen in the input; there's no default list. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback        | Payload                           | Description                                       |
| --------------- | --------------------------------- | ------------------------------------------------- |
| `onValueChange` | `FileItem[]`                      | Files were chosen or dropped, or one was removed. |
| `onRemove`      | `(file: FileItem, index: number)` | A file's remove button was pressed.               |

The native `onChange` still fires on the input, before `onValueChange`.

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-file` class, and every other part carries a `data-part` attribute you can also target in CSS.

| Part       | Element    | Description                                                                                           |
| ---------- | ---------- | ----------------------------------------------------------------------------------------------------- |
| `root`     | `div`      | The field, `.apui-file`. Carries `data-variant`, `data-max-size`, `data-invalid` and `data-disabled`. |
| `label`    | `label`    | The visible label.                                                                                    |
| `required` | `span`     | The `*` mark inside the label. `aria-hidden`.                                                         |
| `dropzone` | `div`      | The drop zone. Carries `data-state="drag"` while files are dragged over it.                           |
| `control`  | `input`    | The native file input, transparent over the drop zone.                                                |
| `icon`     | `span`     | The upload icon. `aria-hidden`.                                                                       |
| `title`    | `p`        | The drop zone's main line.                                                                            |
| `hint`     | `p`        | The limits.                                                                                           |
| `list`     | `ul`       | The listed files. Only rendered when there are any.                                                   |
| `item`     | `li`       | One file. Carries `data-state="error"` when it has an error.                                          |
| `thumb`    | `span`     | The file or error icon. `aria-hidden`.                                                                |
| `name`     | `span`     | The file name.                                                                                        |
| `meta`     | `span`     | The size, or the file's error.                                                                        |
| `progress` | `progress` | The upload progress, named by the file name.                                                          |
| `actions`  | `span`     | Holds the remove button, a [Button](button.md).                                                       |
| `error`    | `p`        | The field's error message, with an alert icon.                                                        |

## Functions

### formatFileSize

```ts
function formatFileSize(bytes: number): string;
```

Formats a size in bytes the way the list shows it: decimal units (B, KB, MB, GB, TB, 1000 apart) with one decimal place, and whole bytes under 1 KB.

| Parameter | Type     | Description        |
| --------- | -------- | ------------------ |
| `bytes`   | `number` | The size in bytes. |

Returns the size as text, such as `'2.4 MB'`.

```tsx
import { formatFileSize } from '@artisanpack-ui/react/form';

formatFileSize(512); // '512 B'
formatFileSize(2_400_000); // '2.4 MB'
```

## Constants

### FILE_DEFAULT_TITLE

```ts
const FILE_DEFAULT_TITLE: 'Drop files here or browse';
```

The English drop zone title. Pass `title` to change it.

### FILE_DEFAULT_REMOVE_LABEL

```ts
const FILE_DEFAULT_REMOVE_LABEL: 'Remove :name';
```

The English remove button name, with `:name` for the file's name. Pass `removeLabel` to change it.

```tsx
import { FILE_DEFAULT_REMOVE_LABEL, FILE_DEFAULT_TITLE } from '@artisanpack-ui/react/form';

console.log(FILE_DEFAULT_TITLE, FILE_DEFAULT_REMOVE_LABEL);
```

## Translated text

| Prop          | Default English             |
| ------------- | --------------------------- |
| `title`       | `Drop files here or browse` |
| `removeLabel` | `Remove :name`              |

A prop wins over the catalogue; without it, a [`TranslationProvider`](../../translations.md) translates the text app-wide. Sizes use English unit symbols.

## Types

```ts
import type { FileEntry, FileItem, FilePart, FileProps } from '@artisanpack-ui/react/form';
```

| Type        | Description                                                                                               |
| ----------- | --------------------------------------------------------------------------------------------------------- |
| `FileProps` | The component's props, including the native `<input>` attributes.                                         |
| `FileItem`  | One listed file: a browser `File` or a `FileEntry`.                                                       |
| `FileEntry` | A file that isn't a browser `File`: `{ name: string; size?: number; progress?: number; error?: string }`. |
| `FilePart`  | The part names in the [Parts](#parts) table.                                                              |

## Accessibility

| Keys              | Action                                            |
| ----------------- | ------------------------------------------------- |
| `Tab`             | Moves to the file input, then each remove button. |
| `Enter` / `Space` | Opens the file dialog, or removes a file.         |

- The native `<input type="file">` stays in the DOM, transparent over the drop zone, so it's keyboard and screen reader operable; drag and drop is an enhancement the platform supplies.
- The label (or, without one, the title) names the input, and the hint and error describe it with `aria-describedby`.
- Each remove button is named with its file's name ("Remove lease.pdf").
- Progress is a native `<progress>` element; a file's error shows in its text, not by color alone.
- Shows a visible focus ring on the drop zone while the input has `:focus-visible`.

## Related

- [File in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/file): anatomy, tokens and live examples.
- [Input](input.md) for the shared field anatomy.
- [Progress](../data/progress.md) for progress outside a file list.
- [ImageGallery](../data/image-gallery.md) to show uploaded images.
