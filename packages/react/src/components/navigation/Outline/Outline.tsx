/**
 * @module Outline
 *
 * The design-system Outline (#144, D-060): an "On this page" outline for a
 * long document. It links to the document's sections, nested by heading level,
 * and marks the section being read as the reader scrolls. Renders the
 * `.apui-outline` markup contract styled by `@artisanpack-ui/css`; parts are
 * scoped `outline`.
 *
 * Built on `useOutline` from `@artisanpack-ui/behavior/react`, which builds
 * the tree from `items` or from the headings of `target`, follows the scroll,
 * and jumps: smoothly (instantly under reduced motion), moving focus to the
 * heading and recording its id in the URL. Modified clicks keep the browser's
 * meaning. A list from `items` renders on the server; one from `target`
 * renders after mount, since the headings only exist in the browser's DOM.
 *
 * @packageDocumentation
 */

import { forwardRef, useId, type HTMLAttributes, type MouseEvent } from 'react';
import { outlineIdsFor, type OutlineLayout, type OutlineNode } from '@artisanpack-ui/behavior';
import {
  useOutline,
  type OutlineTarget,
  type UseOutlineResult,
} from '@artisanpack-ui/behavior/react';

import { useTranslator } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { cx, type PartClasses } from '../../../internal/parts';

export type { OutlineLayout, OutlineNode } from '@artisanpack-ui/behavior';
export type { OutlineTarget } from '@artisanpack-ui/behavior/react';

/** One {@link Outline} entry: the heading's id, its text and its level (1 to 6). */
export interface OutlineEntry {
  /** The heading's id. A leading `#` is dropped. */
  id: string;
  /** The link's text. */
  label: string;
  /** The heading's level, 1 to 6. Defaults to `minLevel`. */
  level?: number;
}

/** The parts an {@link Outline} accepts extra classes for. */
export type OutlinePart =
  | 'root'
  | 'title'
  | 'trigger'
  | 'icon'
  | 'content'
  | 'list'
  | 'item'
  | 'link';

/** Props for the {@link Outline} component. Native `<nav>` attributes go to the root. */
export interface OutlineProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'> {
  /**
   * The entries as data, in reading order. Entries outside `minLevel` and
   * `maxLevel`, without an id or label, or repeating an id are dropped. Wins
   * over `target`.
   */
  items?: readonly OutlineEntry[];
  /**
   * The container whose headings to list: a ref, an element or a CSS
   * selector. Headings inside an Outline, hidden ones and ones marked
   * `data-outline-ignore` are skipped; `data-outline-label` replaces a
   * heading's text. A heading without an id gets one from its text. The list
   * renders after mount and is built again when the content changes.
   */
  target?: OutlineTarget;
  /** The shallowest heading level listed. `2` leaves out the page's h1 title. @defaultValue `2` */
  minLevel?: number;
  /** The deepest heading level listed. @defaultValue `3` */
  maxLevel?: number;
  /**
   * `panel`: a title over the list, for a sidebar. `collapsible`: a bordered
   * panel whose title is a button that shows and hides the list, for narrow
   * widths; a jump closes it. Emitted as `data-layout`. @defaultValue `'panel'`
   */
  layout?: OutlineLayout;
  /** Whether a collapsible outline shows its list (controlled). Pair with `onOpenChange`. */
  open?: boolean;
  /** Whether a collapsible outline starts open when `open` isn't controlled. @defaultValue `false` */
  defaultOpen?: boolean;
  /**
   * Called when the trigger opens or closes a collapsible outline, or a jump
   * closes it. Setting `open` doesn't call it.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Space kept clear above a heading, in px, such as a sticky header's
   * height: the reading line, and where a jump lands. `0` uses the headings'
   * own `scroll-margin-top` for jumps. @defaultValue `0`
   */
  offset?: number;
  /**
   * Put before every id Outline gives a target's headings, such as
   * `user-content-`, so text people write can't take an id the app uses.
   * @defaultValue `''`
   */
  idPrefix?: string;
  /** The visible title, which also names the navigation landmark. A blank one keeps the default. @defaultValue `'On this page'`, translated */
  title?: string;
  /**
   * Keeps a panel's title for screen readers only. The collapsible layout
   * always shows it: it's the button's text. @defaultValue `false`
   */
  hideTitle?: boolean;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<OutlinePart>;
}

interface ListProps {
  nodes: readonly OutlineNode[];
  outline: UseOutlineResult;
  click: (event: MouseEvent<HTMLAnchorElement>, id: string) => void;
  classes: PartClasses<OutlinePart>;
}

/** One level of entries; nested levels sit inside their parent's item. */
function OutlineList({ nodes, outline, click, classes }: ListProps) {
  return (
    <ul className={classes.list} data-scope="outline" data-part="list">
      {nodes.map((node) => (
        <li
          key={node.id}
          className={classes.item}
          data-scope="outline"
          data-part="item"
          data-level={node.level}
        >
          <a
            className={classes.link}
            data-scope="outline"
            data-part="link"
            href={`#${node.id}`}
            aria-current={outline.isCurrent(node.id) ? 'location' : undefined}
            onClick={(event) => click(event, node.id)}
          >
            {node.label}
          </a>
          {node.children.length > 0 ? (
            <OutlineList nodes={node.children} outline={outline} click={click} classes={classes} />
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/**
 * An "On this page" outline of a document's sections.
 *
 * @example
 * ```tsx
 * const article = useRef<HTMLElement>(null);
 * <article ref={article}>…</article>
 * <Outline target={article} offset={64} idPrefix="user-content-" />
 * ```
 */
export const Outline = forwardRef<HTMLElement, OutlineProps>(
  (
    {
      items,
      target,
      minLevel,
      maxLevel,
      layout,
      open,
      defaultOpen,
      onOpenChange,
      offset,
      idPrefix,
      title,
      hideTitle = false,
      classes = {},
      className,
      hidden,
      ...rest
    },
    ref,
  ) => {
    const { t } = useTranslator();
    const controlled = open !== undefined;
    const ids = outlineIdsFor(useId());
    const outline = useOutline({
      items,
      target,
      minLevel,
      maxLevel,
      offset,
      idPrefix,
      layout,
      open,
      defaultOpen,
      // A controlled outline asks its parent itself, from the `open` it was
      // given: the hook would read a request the parent turned down as the
      // current value and skip the next one (design-system#219).
      onOpenChange: controlled ? undefined : onOpenChange,
    });
    const collapsible = outline.layout === 'collapsible';
    const toggle = controlled ? () => onOpenChange?.(!open) : outline.toggle;
    const click = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
      outline.click(event, id);
      // The hook prevents the default only for a jump it made.
      if (controlled && collapsible && open && event.defaultPrevented) onOpenChange?.(false);
    };
    const heading = title?.trim() ? title : t('On this page');

    return (
      <nav
        {...rest}
        ref={ref}
        className={cx('apui-outline', classes.root, className)}
        data-scope="outline"
        data-part="root"
        data-layout={outline.layout}
        data-state={collapsible ? (outline.open ? 'open' : 'closed') : undefined}
        aria-labelledby={ids.title}
        hidden={hidden || outline.tree.length === 0 || undefined}
      >
        {collapsible ? (
          <button
            type="button"
            className={classes.trigger}
            data-scope="outline"
            data-part="trigger"
            aria-expanded={outline.open}
            aria-controls={ids.content}
            onClick={toggle}
          >
            <span className={classes.title} data-scope="outline" data-part="title" id={ids.title}>
              {heading}
            </span>
            <span className={classes.icon} data-scope="outline" data-part="icon" aria-hidden="true">
              <IconSvg name="chevron-down" />
            </span>
          </button>
        ) : (
          <p
            className={cx(hideTitle && 'apui-sr-only', classes.title)}
            data-scope="outline"
            data-part="title"
            id={ids.title}
          >
            {heading}
          </p>
        )}
        <div
          className={classes.content}
          data-scope="outline"
          data-part="content"
          id={ids.content}
          hidden={!outline.open || undefined}
        >
          {outline.tree.length > 0 ? (
            <OutlineList nodes={outline.tree} outline={outline} click={click} classes={classes} />
          ) : null}
        </div>
      </nav>
    );
  },
);

Outline.displayName = 'Outline';
