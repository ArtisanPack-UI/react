/**
 * @module DashboardGrid/context
 *
 * What a {@link DashboardGrid} shares with the DashboardWidgets inside it:
 * edit mode, each widget's place and size, and the translated strings. Kept
 * apart from both components so neither imports the other.
 *
 * @internal
 */

import {
  DASHBOARD_SIZES,
  type DashboardGridStrings,
  type DashboardSize,
} from '@artisanpack-ui/behavior';
import { createContext, type CSSProperties } from 'react';

import type { TranslateFunction } from '../../../i18n/translator';

/** Every {@link DashboardGridStrings} key, filled. */
export type DashboardGridStringSet = Required<DashboardGridStrings>;

/**
 * The grid's built-in strings through a translate function. The English text
 * is the behavior engine's `DASHBOARD_GRID_STRINGS`; `{name}` and the other
 * placeholders are left for the engine to fill.
 */
export function dashboardGridStrings(t: TranslateFunction): DashboardGridStringSet {
  return {
    grip: t('Move {name}'),
    remove: t('Remove {name}'),
    instructions: t(
      'Press Space or Enter, or click, to pick up. Arrow keys move, Shift and arrow keys resize, Space or Enter drops, Escape cancels, Delete removes. Or click where it should go.',
    ),
    sizeButton: t('Change size of {name}, now {size}'),
    grabbed: t('{name} picked up, row {row}, column {column}.'),
    grabbedOrder: t('{name} picked up, position {position} of {count}.'),
    moved: t('{name}, row {row}, column {column}.'),
    movedOrder: t('{name}, position {position} of {count}.'),
    resized: t('{name}, {size}, {columns} by {rows}.'),
    limit: t("{name} can't go further."),
    dropped: t('{name} dropped, row {row}, column {column}.'),
    droppedOrder: t('{name} dropped, position {position} of {count}.'),
    cancelled: t('{name} is back where it was.'),
    removed: t('{name} removed.'),
  };
}

/** The default sizes (S 3×2, M 4×4, L 6×4, XL 12×4) with translated labels. */
export function dashboardDefaultSizes(t: TranslateFunction): DashboardSize[] {
  const labels: Record<string, string> = {
    s: t('Small'),
    m: t('Medium'),
    l: t('Large'),
    xl: t('Extra large'),
  };
  return DASHBOARD_SIZES.map((size) => ({ ...size, label: labels[size.name] ?? size.label }));
}

/** What a DashboardWidget reads from the grid it's in. */
export interface DashboardGridContextValue {
  /** Whether the grid is in edit mode. */
  editing: boolean;
  /** The id of the grid's visually hidden grip instructions. */
  instructionsId: string;
  /** The grid's sizes, smallest first. */
  sizes: readonly DashboardSize[];
  /** The grid's strings, translated and merged with its `strings`. */
  strings: DashboardGridStringSet;
  /** A widget's position, as the custom properties the CSS reads. */
  itemStyle: (id: string) => CSSProperties;
  /** The named size a widget has in the layout, if any. */
  sizeOf: (id: string) => string | undefined;
  /**
   * Set for the children the grid renders after its list: a widget there
   * (not in the layout, or a second one with an id) renders nothing.
   */
  outside?: boolean;
}

/** The enclosing DashboardGrid, or `null` for a widget rendered on its own. */
export const DashboardGridContext = createContext<DashboardGridContextValue | null>(null);
