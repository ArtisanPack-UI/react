---
'@artisanpack-ui/react': minor
---

Follow the design system 1.1 additions to PageHeader, Markdown and Chart, and add FunnelChart.

- **PageHeader:** a `media` prop renders an avatar, logo or icon tile before the title (#122).
- **Markdown:** write and split modes get a formatting toolbar with tooltips and roving focus, keyboard shortcuts you can remap or turn off (`shortcuts`), a `toolbar` prop for a custom set or none, `renderToolbar` to dock it elsewhere, translatable button labels, and split panes that scroll together (#123).
- **Chart:** draws a comparison series, annotations, data gaps, a still-processing tail, unusual days with their usual range, ranked horizontal bars with an Other row, and the heatmap (#124). It also draws a histogram's threshold and band, pattern fills, direct labels, and marks that filter the page when clicked (#126). New props: `locale`, `labelEvery`, `orientation`, `limit`, `other`, `annotations`, `gaps`, `processing`, `anomalies`, `expected`, `patterns`, `directLabels`, `dimension`, `selected`, `threshold`, `band` and `strings`. New callbacks: `onAnnotationSelect`, `onAnomalySelect` and `onMarkSelect`. Table values sit in a `<bdi>`, so signs read correctly in RTL.
- **FunnelChart (new):** shows where people drop off between the steps of a flow. It renders as step rows, stepped bars or small multiples by group, with `onDropOffSelect`, `onCoverageSelect` and `onGroupSelect` (#125).

Upgrade `@artisanpack-ui/css` to 1.1 alongside this release: the new components and the `glass-subtle`/`glass-strong` surfaces are styled only from 1.1. `@artisanpack-ui/behavior` 1.1 is installed for you.
