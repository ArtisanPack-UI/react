---
title: InertiaToastProvider
menu_order: 80
meta_description: The React InertiaToastProvider component. Renders a Toaster and shows Laravel's flash messages in it as toasts, once per Inertia visit.
---

# InertiaToastProvider

Renders its children and a design-system [Toaster](../feedback/toast.md), and shows Laravel's `success`, `error`, `warning` and `info` flash messages in it as toasts, each in the toast color of the same name. Put it in your app layout once, so every redirect with a flash message shows a toast.

```ts
import { InertiaToastProvider } from '@artisanpack-ui/react-laravel/feedback';
// or
import { InertiaToastProvider } from '@artisanpack-ui/react-laravel';
```

## Usage

Share the flash messages from Laravel's `HandleInertiaRequests` middleware as `flash`:

```php
public function share(Request $request): array
{
    return [
        ...parent::share($request),
        'flash' => [
            'success' => fn () => $request->session()->get('success'),
            'error' => fn () => $request->session()->get('error'),
            'warning' => fn () => $request->session()->get('warning'),
            'info' => fn () => $request->session()->get('info'),
        ],
    ];
}
```

Render the provider around your layout's content:

```tsx
import type { ReactNode } from 'react';
import { InertiaToastProvider } from '@artisanpack-ui/react-laravel/feedback';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <InertiaToastProvider placement="top-end" duration={5000}>
      <main>{children}</main>
    </InertiaToastProvider>
  );
}
```

Then flash a message on a redirect:

```php
return redirect()->route('dashboard')->with('success', 'Profile updated.');
```

Only those four keys are read, and only string messages that aren't empty. Other flash keys are ignored.

### Once per visit

Each message shows once per Inertia visit. A re-render with the same messages, React Strict Mode running effects twice, or a remount doesn't repeat it. The same message after another visit shows again.

### Your own toasts

Toasts you create with `toast.create()` show in the same region, with the provider's placement and duration:

```tsx
import { Button, toast } from '@artisanpack-ui/react';

export function CopyButton({ text }: { text: string }) {
  return (
    <Button
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        toast.create({ title: 'Copied', color: 'success' });
      }}
    >
      Copy
    </Button>
  );
}
```

### A separate toaster

Pass a `toaster` from `createToaster()` to keep the flash toasts in their own region. Give it a different `placement` from any other Toaster on the page, since the region is keyed by its placement:

```tsx
import type { ReactNode } from 'react';
import { createToaster, Toaster } from '@artisanpack-ui/react';
import { InertiaToastProvider } from '@artisanpack-ui/react-laravel/feedback';

const flashToaster = createToaster();

export function Layout({ children }: { children: ReactNode }) {
  return (
    <InertiaToastProvider toaster={flashToaster} placement="top" duration={8000}>
      <main>{children}</main>
      <Toaster placement="bottom-end" />
    </InertiaToastProvider>
  );
}
```

With a custom toaster, `duration` still applies to the flash toasts, which get it one by one. A `Toaster`'s `duration` only sets the default `toast`'s fallback, so toasts you create on the custom toaster take their duration from `createToaster()` or `create()`.

### Without the provider

Call `useFlashMessages()` in a component and render a `Toaster` yourself. See [Laravel and Inertia](../../laravel-inertia.md#flash-messages).

## Props

InertiaToastProvider takes every [Toaster prop](../feedback/toast.md) and none are omitted. It adds `children` and the deprecated 1.x props.

| Prop         | Type                     | Default                  | Description                                                                                                                                                      |
| ------------ | ------------------------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`   | `ReactNode`              | —                        | The app content, rendered before the toaster.                                                                                                                    |
| `placement`  | `ToastPlacement`         | `'bottom-end'`           | Inherited. Where the region sits: `'top-start' \| 'top' \| 'top-end' \| 'bottom-start' \| 'bottom' \| 'bottom-end'`. Wins over `position`.                       |
| `duration`   | `number`                 | `5000`                   | Inherited. Milliseconds before a toast dismisses itself, paused on hover and focus; `0` keeps them. Also given to each flash toast. Wins over `defaultDuration`. |
| `max`        | `number`                 | `5`                      | Inherited. At most this many show at once; the rest queue.                                                                                                       |
| `gap`        | `number`                 | `8`                      | Inherited. Space between toasts, in px.                                                                                                                          |
| `offsets`    | `string`                 | `'16px'`                 | Inherited. Distance from the viewport edge.                                                                                                                      |
| `toaster`    | `ToasterInstance`        | the default `toast`      | Inherited. The toaster to render and to create the flash toasts in, from `createToaster()`.                                                                      |
| `label`      | `string`                 | `'Notifications'`        | Inherited. The region's accessible name.                                                                                                                         |
| `closeLabel` | `string`                 | `'Dismiss notification'` | Inherited. Each toast's close button's accessible name.                                                                                                          |
| `classes`    | `PartClasses<ToastPart>` | —                        | Inherited. Extra classes for each toast's parts.                                                                                                                 |

`className` and other native attributes go to the Toaster's region `<div>`, not to a wrapper around `children`: InertiaToastProvider renders no element of its own and doesn't forward a ref.

## Parts

InertiaToastProvider renders the Toaster's region and toasts unchanged. Pass extra classes for each toast's parts with `classes`; see [Toast](../feedback/toast.md).

## Translated text

| Prop         | Default English          |
| ------------ | ------------------------ |
| `label`      | `'Notifications'`        |
| `closeLabel` | `'Dismiss notification'` |

`TranslationProvider` translates both app-wide; see [Translations](../../translations.md). The flash messages themselves are shown as sent, so translate them in Laravel with `__()`.

## Deprecated props

| Prop              | Type              | Replacement | Notes                                                                                                                                                                                                                                                                                                                                                |
| ----------------- | ----------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultDuration` | `number`          | `duration`  | Used when `duration` isn't set.                                                                                                                                                                                                                                                                                                                      |
| `position`        | `ToastPosition[]` | `placement` | The 1.x DaisyUI classes (`'toast-start'`, `'toast-center'`, `'toast-end'`, `'toast-top'`, `'toast-middle'`, `'toast-bottom'`). `toast-top` gives a top placement, anything else bottom; `toast-start` gives start, `toast-center` the middle, anything else end. `toast-middle` has no equivalent and gives bottom. Used when `placement` isn't set. |

The `ToastPosition` type isn't exported.

## Types

```ts
import type { InertiaToastProviderProps } from '@artisanpack-ui/react-laravel/feedback';
```

| Type                        | Description                                                                 |
| --------------------------- | --------------------------------------------------------------------------- |
| `InertiaToastProviderProps` | The component's props: `ToasterProps`, `children` and the deprecated props. |

`ToasterProps`, `ToastPlacement` and `ToasterInstance` are exported from `@artisanpack-ui/react/feedback`. The flash types, `FlashMessages`, `FlashType` and `UseFlashMessagesOptions`, are exported from `@artisanpack-ui/react-laravel` (the last two also from `/feedback`); see [Laravel and Inertia](../../laravel-inertia.md#flash-messages).

## Accessibility

| Keys     | Action                                               |
| -------- | ---------------------------------------------------- |
| `Alt+T`  | Moves focus to the toaster's region.                 |
| `Tab`    | Moves through the toasts' actions and close buttons. |
| `Escape` | On a toast, dismisses it.                            |

- The toaster is a labeled region, named by `label`, with `aria-live="polite"`. An `error` toast has `role="alert"` and is announced at once.
- A toast shouldn't be the only place an error is reported. For a failed form submit, Laravel's validation errors still show on the fields; use an [Alert](../feedback/alert.md) for other blocking errors.
- Toasts dismiss themselves after `duration`, paused on hover and focus. For messages a reader needs time for, raise `duration` or set `0` to keep them until dismissed.
- Each toast's close button is named by `closeLabel`.
- Color isn't the only signal: each toast color has its own icon.
- Render one provider per page. A second Toaster for the same toaster renders nothing while the first is mounted.

## Related

- [Toast in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/toast): anatomy, tokens and live examples.
- [Toast](../feedback/toast.md) for `Toaster`, `toast` and `createToaster`.
- [Laravel and Inertia](../../laravel-inertia.md#flash-messages) for `useFlashMessages` and `FLASH_TYPES`.
- [AppLayout](app-layout.md), where the provider usually goes.
