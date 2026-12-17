---
title: Feedback
menu_order: 50
meta_description: The React feedback components. Alerts, toasts, loading and empty states, the page announcer and autosave status.
---

# Feedback

The feedback components tell people what's happening: messages, toasts, loading, empty and error states, live and save status, and the page's announcer for screen readers. Import them from the `@artisanpack-ui/react/feedback` subpath, or from the package root. Progress and ProgressRadial are in [Data](data.md).

```ts
import { Alert, EmptyState, Toaster, toast } from '@artisanpack-ui/react/feedback';
```

## Components

- [Alert](feedback/alert.md): inline status messages with colors, variants, glass surfaces, actions and a dismiss button.
- [Announcer](feedback/announcer.md): the page's one live region, plus `announceFrom()` for reading status changes as whole sentences.
- [EmptyState](feedback/empty-state.md): explains why a list or page is empty and what to do next.
- [ErrorState](feedback/error-state.md): explains what failed and how to recover, with variants, a status numeral and focus handling.
- [LiveIndicator](feedback/live-indicator.md): a dot and one line for a view that updates on its own, with relative time and announcements.
- [Loading](feedback/loading.md): a spinner or dots status region with a label, a show delay and an overlay mode.
- [RestrictedValue](feedback/restricted-value.md): says a value is hidden from this viewer and what would show it, as a pill or a notice.
- [SaveStatus](feedback/save-status.md): the autosave indicator for saving, saved, offline, error and conflict states.
- [Skeleton](feedback/skeleton.md): placeholder blocks, text lines and circles that match the layout while content loads.
- [Toast](feedback/toast.md): timed, stacked notifications from data, with `Toast`, `Toaster`, `toast` and `createToaster`.

The deprecated `ErrorDisplay`, `ToastProvider`, `ToastMessage` and `useToast` are covered in [Deprecated components](deprecated.md).

## Shared behavior

### What gets announced

Alert, Toast and ErrorState are announced by screen readers: an `error` Alert or Toast has `role="alert"`, other colors `role="status"`, and ErrorState is always `role="alert"`. EmptyState has no live role.

SaveStatus and LiveIndicator have no live region of their own. They send their announcements to the page's [Announcer](feedback/announcer.md) through a bubbling `announce` event, so render one Announcer per page ([ReportShell](layout/report-shell.md) has one built in). SaveStatus falls back to a region of its own on a page without an Announcer; LiveIndicator doesn't.

### Refs, classes and parts

Every feedback component except Toaster forwards its ref to its root, and `className`, `style` and native attributes go to the root. `classes` adds classes per part, and every part carries `data-scope` and `data-part`.

### Translated text

Alert, Toast, Loading, RestrictedValue, LiveIndicator and SaveStatus have built-in text. The [TranslationProvider](../translations.md) translates it, and each string also has a prop that wins over it.

## Related

- [Components](../components.md) for the React conventions and the full component list.
- [Hooks and Utilities](../utilities.md#toasts) for creating toasts from anywhere.
