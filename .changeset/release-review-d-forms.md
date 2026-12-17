---
'@artisanpack-ui/react': patch
---

Fix ConditionBuilder errors and server rendering, and stop disabled fields from submitting.

- **ConditionBuilder:** a resubmission that fails with the same messages as before now shows them again, after the user edited the fields. A new `errors` object shows its messages again; the re-render that follows an edit in the builder doesn't bring back the message the edit just hid, while rows the parent only cloned (for example on Save) don't count as an edit. Passing `undefined` clears the messages.
- **ConditionBuilder:** rows created on render (padding to `min`, or rows without an id) now get the same ids on the server and in the browser, so server-rendered pages hydrate without a mismatch. Those ids never repeat an id a row already has, so raising `min` after storing padded rows doesn't give two rows the same id.
- **Combobox and DatePicker:** a disabled Combobox or DatePicker no longer submits its value, like a native disabled field. A readonly one still does.
- **SegmentedControl:** the docs now say the group is always named by `label`; use `hideLabel` rather than `aria-label` to hide it.
