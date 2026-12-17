---
'@artisanpack-ui/react': minor
---

Add the design system 1.1 Outline, SaveStatus and SegmentedControl, the glass-subtle and glass-strong surfaces, and Table's `rowLabel` in the parity contract.

- **Outline (new, `/navigation`):** an "On this page" outline for a long document, built on `useOutline`. Its links are nested by heading level, and the section being read gets `aria-current="location"` as the reader scrolls. The list comes from `items`, which renders on the server, or from the headings of `target` (a ref, an element or a selector), which renders after mount and is built again when the content changes. A jump scrolls (instantly under reduced motion), moves focus to the heading and records its id in the URL. Modified clicks keep the browser's meaning. `layout="collapsible"` puts the list behind a title button that a jump closes: controlled with `open` and `onOpenChange`, or uncontrolled with `defaultOpen`. Also takes `minLevel`, `maxLevel`, `offset`, `idPrefix`, `title` and `hideTitle` (#144).
- **SaveStatus (new, `/feedback`):** an autosave indicator built on `useSaveStatus`. It shows idle, saving, saved ("Saved 2 minutes ago"), offline ("Offline · 3 changes waiting"), error and conflict, each as an icon and text. Changes of meaning, not every save, go to the page's Announcer, with a visually hidden fallback region. The first render, and the server's, shows "Saved" without the time, so hydration never mismatches. Also takes `message`, `size`, `locale`, `throttle` and `strings` (#145).
- **SegmentedControl (new, `/form`):** chooses one setting from a few short options as joined segments. It's a `radiogroup` of native radios, so it's one tab stop, its arrow keys follow the text direction and skip disabled segments, and its value submits with a form. Options are strings or `{ value, label, icon, disabled }`. Controlled with `value` and `onValueChange`, or uncontrolled with `defaultValue`. Also takes `hideLabel`, `hint`, `error`, `invalid`, `disabled`, `required`, `size`, `fullWidth` and `name`. Other input attributes land on every radio (#148).
- **Glass levels:** Card, Dialog (and Modal), Drawer, DropdownMenu, UserMenu, Navbar, Alert, Table, Toast and the toaster's `surface` option accept `glass-subtle` (chrome over imagery) and `glass-strong` (overlays) beside `glass`, emitted as `data-surface` (#147).
- **Table:** `rowLabel` is now checked against the design-system manifest like every other prop (#146).

Every built-in label is translatable, in every shipped catalogue.
