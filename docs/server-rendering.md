---
title: Server Rendering
menu_order: 61
---

# Server Rendering

The components render on the server (Next.js, Remix, Astro, Inertia's server-side rendering) and are built to hydrate on the client without mismatches.

## What renders where

- **IDs** come from React's `useId()`, so the IDs that link labels, hints, errors and ARIA attributes match between the server and the client.
- **Overlay parts rendered in a portal** render nothing on the server and during hydration, and appear once the component has mounted on the client. That covers the panels of Dialog, Drawer, Popover, Tooltip, DropdownMenu, UserMenu, Spotlight, Combobox, DatePicker, ColorPicker, ImageGallery and FilterChip, GlobalBar's filter panels and narrow-bar sheet, SummaryCallout's Explain popover, the menu of a ThemeToggle with `variant="menu"`, and the Toaster region. The components that take a `portal` prop render in place on both when it's off.
- **The Announcer's live regions** render in place on the server and during hydration, then move to `document.body` once it has mounted (with `portal`, the default).
- **Content that depends on the browser renders after mount:** Outline built from `target` (pass `items` to render it on the server), SaveStatus's and LiveIndicator's relative times ("Saved" without a time, then "Saved 2 minutes ago"), and TruncateMiddle's truncation, which needs the element's measured width. The first client render matches the server's, so hydration doesn't mismatch.
- **The theme** is an attribute on `<html>`, so it's applied by the [theme script](theming.md) before the first paint, not by React. Nothing in the server output depends on the visitor's theme.

## Next.js App Router

Every module in `@artisanpack-ui/react` and `@artisanpack-ui/react-laravel` starts with a `'use client'` directive, so you can import the components straight into Server Components, layouts and pages included. They render as client components inside the server tree. Props you pass from a Server Component have to be serializable, so pass callbacks such as `onValueChange` from a client component of your own.

`ThemeScript` goes in the root layout:

```tsx
// app/layout.tsx
import '@artisanpack-ui/css';
import { ThemeScript } from '@artisanpack-ui/react/utility';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

The script sets `data-theme` on `<html>` before React hydrates, so `suppressHydrationWarning` on `<html>` keeps React from warning about the attribute it didn't render.

## Inertia

With Inertia's server-side rendering, the components need nothing extra. The `<head>` is your Blade root view; see [Laravel and Inertia](laravel-inertia.md) for the theme script there.
