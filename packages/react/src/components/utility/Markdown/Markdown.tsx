/**
 * @module Markdown
 *
 * The design-system Markdown (#65): GitHub-flavored Markdown in the shared
 * `.apui-prose` styles, rendering the `.apui-markdown` markup contract from
 * `@artisanpack-ui/css`. The HTML comes from the behavior package's
 * `renderMarkdown`, the same HTML Livewire writes with league/commonmark:
 * raw HTML is escaped (or, with `sanitize={false}`, filtered to formatting
 * tags) and unsafe link and image URLs are dropped. `mode="write"` or
 * `"split"` adds Write, Preview and Split tabs over a Textarea, with a
 * formatting toolbar and keyboard shortcuts run by the engine's Markdown
 * toolbar helpers (#157); in split mode the source and the preview scroll
 * together.
 *
 * @packageDocumentation
 */

import {
  linkMarkdownScroll,
  markdownEditorKeydown,
  markdownShortcutAria,
  markdownShortcutKeys,
  markdownToolbarKeydown,
  MARKDOWN_TOOLBAR_COMMANDS,
  renderMarkdown,
  resolveMarkdownShortcuts,
  resolveMarkdownToolbar,
  runMarkdownCommand,
  syncRovingTabIndex,
  type MarkdownCommand,
  type MarkdownKeydownOptions,
  type MarkdownMode,
  type MarkdownScrollLink,
  type MarkdownShortcuts,
  type MarkdownToolbarItem,
} from '@artisanpack-ui/behavior';
import { tooltipKeys, useApplePlatform, useTooltip } from '@artisanpack-ui/behavior/react';
import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { useTranslator } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { mergePartProps } from '../../../internal/merge';
import { cx, type PartClasses } from '../../../internal/parts';
import { Portal } from '../../../internal/portal';
import { Textarea } from '../../form/Textarea/Textarea';
import { Tabs } from '../../layout/Tabs/Tabs';

/** `useLayoutEffect` in the browser, `useEffect` on the server (no SSR warning on React 18). */
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type { MarkdownCommand, MarkdownMode, MarkdownShortcuts, MarkdownToolbarItem };

/** The parts a {@link Markdown} accepts extra classes for. */
export type MarkdownPart =
  | 'root'
  | 'editor'
  | 'preview'
  | 'split'
  | 'toolbar'
  | 'button'
  | 'divider';

const BUTTON = '[data-part="button"]';

/** Props for a toolbar {@link MarkdownButton}. */
interface MarkdownButtonProps {
  command: MarkdownCommand;
  label: string;
  /** The shortcut in effect, or `null` when it's off. */
  shortcut: string | null;
  apple: boolean;
  tabIndex: number;
  className?: string;
  onRun: (command: MarkdownCommand) => void;
}

/**
 * A toolbar button with its Tooltip (the label and the shortcut's keys). It
 * runs the tooltip machine itself rather than through `<Tooltip>`, whose
 * trigger props would rename the button's markdown part.
 */
function MarkdownButton({
  command,
  label,
  shortcut,
  apple,
  tabIndex,
  className,
  onRun,
}: MarkdownButtonProps) {
  const api = useTooltip({ placement: 'top' });
  const keys = shortcut ? tooltipKeys(markdownShortcutKeys(shortcut, apple).join('+')) : [];
  const own = {
    type: 'button' as const,
    'aria-label': label,
    'aria-keyshortcuts': markdownShortcutAria(shortcut),
    tabIndex,
    className,
    // The source keeps focus and its selection, and an on-screen keyboard stays up.
    onPointerDown: (event: { preventDefault(): void }) => event.preventDefault(),
    onMouseDown: (event: { preventDefault(): void }) => event.preventDefault(),
    onClick: () => onRun(command),
  };
  return (
    <>
      <button
        {...mergePartProps(own, api.getTriggerProps())}
        data-scope="markdown"
        data-part="button"
        data-command={command}
      >
        <IconSvg name={MARKDOWN_TOOLBAR_COMMANDS[command].icon} />
      </button>
      <Portal enabled>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()} className="apui-tooltip" data-size="md">
            <span {...api.getArrowProps()} aria-hidden="true" />
            {label}
            {keys.map((key, index) => (
              <kbd key={index} data-scope="tooltip" data-part="kbd">
                {key}
              </kbd>
            ))}
          </div>
        </div>
      </Portal>
    </>
  );
}

/** Props for the {@link Markdown} component. Native `<div>` attributes go to the root. */
export interface MarkdownProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'dangerouslySetInnerHTML'
> {
  /**
   * The Markdown. In write and split modes, the Textarea's value: with
   * `onSourceChange` too it's controlled (an edit shows once the parent
   * passes it back), else the editor starts from it and keeps its own draft.
   */
  source?: string;
  /** Called with the new source as it's edited. Without it the editor keeps its own draft. */
  onSourceChange?: (source: string) => void;
  /**
   * `preview` renders the Markdown only; `write` and `split` add Write,
   * Preview and Split tabs over the source, opening on that tab. Emitted as
   * `data-mode`. @defaultValue `'preview'`
   */
  mode?: MarkdownMode;
  /**
   * Escape raw HTML (the default). `false` keeps the allowlisted formatting
   * tags with safe attributes and escapes every other tag; script-capable
   * markup never renders. @defaultValue `true`
   */
  sanitize?: boolean;
  /** Names the mode tabs; translate it. @defaultValue `'Markdown mode'` */
  tabsLabel?: string;
  /** The Write tab; translate it. @defaultValue `'Write'` */
  writeLabel?: string;
  /** The Preview tab; translate it. @defaultValue `'Preview'` */
  previewLabel?: string;
  /** The Split tab; translate it. @defaultValue `'Split'` */
  splitLabel?: string;
  /** Names the source Textarea; translate it. @defaultValue `'Markdown source'` */
  editorLabel?: string;
  /** Names the preview region in write and split modes; translate it. @defaultValue `'Rendered preview'` */
  outputLabel?: string;
  /**
   * The formatting toolbar over the source in write and split modes: a list
   * of commands with `'|'` dividers, or `false` (or `'none'`) for none.
   * Leave it unset for the default (heading2, heading3 | bold, italic |
   * bulletList, orderedList, taskList | quote, code, link).
   */
  toolbar?: readonly (MarkdownToolbarItem | string)[] | false | 'none';
  /**
   * Changes the toolbar's shortcuts, by command and `focusToolbar`, merged
   * over the defaults: modifiers and a key joined with `+`, where `mod` is ⌘
   * on Apple platforms and Ctrl elsewhere. `false` turns one off.
   */
  shortcuts?: MarkdownShortcuts;
  /**
   * Renders the built toolbar somewhere else, such as docked above the
   * on-screen keyboard. Its shortcuts and roving focus still apply.
   */
  renderToolbar?: (toolbar: ReactNode) => ReactNode;
  /** Names the toolbar; translate it. @defaultValue `'Formatting'` */
  toolbarLabel?: string;
  /** The Heading 2 button's name and tooltip; translate it. @defaultValue `'Heading 2'` */
  heading2Label?: string;
  /** The Heading 3 button's name and tooltip; translate it. @defaultValue `'Heading 3'` */
  heading3Label?: string;
  /** The Bold button's name and tooltip; translate it. @defaultValue `'Bold'` */
  boldLabel?: string;
  /** The Italic button's name and tooltip; translate it. @defaultValue `'Italic'` */
  italicLabel?: string;
  /** The Bulleted list button's name and tooltip; translate it. @defaultValue `'Bulleted list'` */
  bulletListLabel?: string;
  /** The Numbered list button's name and tooltip; translate it. @defaultValue `'Numbered list'` */
  orderedListLabel?: string;
  /** The Checklist button's name and tooltip; translate it. @defaultValue `'Checklist'` */
  taskListLabel?: string;
  /** The Quote button's name and tooltip; translate it. @defaultValue `'Quote'` */
  quoteLabel?: string;
  /** The Code button's name and tooltip; translate it. @defaultValue `'Code'` */
  codeLabel?: string;
  /** The Link button's name and tooltip; translate it. @defaultValue `'Link'` */
  linkLabel?: string;
  /** The placeholder URL a new link gets, selected so typing replaces it; translate it. @defaultValue `'url'` */
  linkUrlLabel?: string;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<MarkdownPart>;
}

/**
 * Renders Markdown, and optionally edits it.
 *
 * @example
 * ```tsx
 * <Markdown source={notes} />
 * <Markdown source={notes} onSourceChange={setNotes} mode="split" />
 * ```
 */
export const Markdown = forwardRef<HTMLDivElement, MarkdownProps>(
  (
    {
      source: sourceProp,
      onSourceChange,
      mode = 'preview',
      sanitize = true,
      tabsLabel: tabsLabelProp,
      writeLabel: writeLabelProp,
      previewLabel: previewLabelProp,
      splitLabel: splitLabelProp,
      editorLabel: editorLabelProp,
      outputLabel: outputLabelProp,
      toolbar: toolbarProp,
      shortcuts: shortcutsProp,
      renderToolbar,
      toolbarLabel: toolbarLabelProp,
      heading2Label,
      heading3Label,
      boldLabel,
      italicLabel,
      bulletListLabel,
      orderedListLabel,
      taskListLabel,
      quoteLabel,
      codeLabel,
      linkLabel,
      linkUrlLabel,
      classes = {},
      className,
      ...rest
    },
    ref,
  ) => {
    const { t } = useTranslator();
    const tabsLabel = tabsLabelProp ?? t('Markdown mode');
    const writeLabel = writeLabelProp ?? t('Write');
    const previewLabel = previewLabelProp ?? t('Preview');
    const splitLabel = splitLabelProp ?? t('Split');
    const editorLabel = editorLabelProp ?? t('Markdown source');
    const outputLabel = outputLabelProp ?? t('Rendered preview');
    const toolbarLabel = toolbarLabelProp ?? t('Formatting');
    const commandLabels: Record<MarkdownCommand, string> = {
      heading2: heading2Label ?? t('Heading 2'),
      heading3: heading3Label ?? t('Heading 3'),
      bold: boldLabel ?? t('Bold'),
      italic: italicLabel ?? t('Italic'),
      bulletList: bulletListLabel ?? t('Bulleted list'),
      orderedList: orderedListLabel ?? t('Numbered list'),
      taskList: taskListLabel ?? t('Checklist'),
      quote: quoteLabel ?? t('Quote'),
      code: codeLabel ?? t('Code'),
      link: linkLabel ?? t('Link'),
    };
    const linkUrl = linkUrlLabel ?? t('url');
    const apple = useApplePlatform();
    const id = useId();
    const sourceId = `${id}-source`;
    const source = sourceProp ?? '';
    const editing = mode === 'write' || mode === 'split';
    // A parent that passes source and onSourceChange owns the value, so an
    // edit it rejects never shows; otherwise the editor keeps a draft.
    const controlled = sourceProp !== undefined && onSourceChange !== undefined;
    const [draft, setDraft] = useState(source);
    const [view, setView] = useState<MarkdownMode>(mode);
    // A new source or mode from the parent replaces the draft or the tab.
    const [synced, setSynced] = useState({ source, mode });
    if (synced.source !== source || synced.mode !== mode) {
      setSynced({ source, mode });
      if (synced.source !== source) setDraft(source);
      if (synced.mode !== mode) setView(mode);
    }

    // The draft follows a new source, so it's what every mode shows: an edit
    // made in write mode still shows when the parent switches to preview.
    const text = controlled ? source : draft;
    // Nothing shows the HTML while only the Write tab does, so typing there doesn't render.
    const rendering = !editing || view !== 'write';
    const html = useMemo(
      () => ({ __html: rendering ? renderMarkdown(text, { sanitize }) : '' }),
      [rendering, text, sanitize],
    );

    const items = useMemo(
      () =>
        resolveMarkdownToolbar(
          toolbarProp === undefined ? undefined : (toolbarProp as readonly string[] | false),
        ),
      [toolbarProp],
    );
    const shortcuts = useMemo(() => resolveMarkdownShortcuts(shortcutsProp), [shortcutsProp]);
    const keys: MarkdownKeydownOptions = { shortcuts, linkUrl, apple };
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const toolbarRef = useRef<HTMLDivElement>(null);
    const previewRef = useRef<HTMLDivElement>(null);
    const scrollLink = useRef<MarkdownScrollLink | undefined>(undefined);
    // The value the native input listener just reported, so React's onChange
    // for the same edit (dispatched in the same task) isn't reported twice.
    // Cleared after the task, so a later identical edit is reported again.
    const nativeReport = useRef<string | null>(null);
    // A controlled edit the parent rejects may not re-render (the draft didn't
    // change); bumping forces the render that puts the source back.
    const [, reconcile] = useReducer((count: number) => count + 1, 0);
    const changeRef = useRef<(next: string) => void>(() => {});
    const showsSource = editing && view !== 'preview';

    const change = (next: string) => {
      setDraft(next);
      onSourceChange?.(next);
    };

    const reactChange = (next: string) => {
      if (nativeReport.current === next) return;
      change(next);
    };

    // The native input listener reports through this render's handler.
    useEffect(() => {
      changeRef.current = change;
    });

    // A controlled Textarea shows the parent's source, even after an edit the
    // parent rejected that React's own value tracking missed (a toolbar edit
    // the browser couldn't insert, so the value was set directly).
    useIsomorphicLayoutEffect(() => {
      const textarea = textareaRef.current;
      if (controlled && textarea && textarea.value !== text) textarea.value = text;
    });

    // Toolbar edits go through insertText (or set the value where the browser
    // can't) and fire a native input event, which React's onChange may not
    // see: report the Textarea's value from that event.
    useEffect(() => {
      const textarea = textareaRef.current;
      if (!showsSource || !textarea) return undefined;
      const onInput = () => {
        const value = textarea.value;
        nativeReport.current = value;
        queueMicrotask(() => {
          nativeReport.current = null;
        });
        changeRef.current(value);
        reconcile();
      };
      textarea.addEventListener('input', onInput);
      return () => textarea.removeEventListener('input', onInput);
    }, [showsSource, view]);

    useEffect(() => {
      if (toolbarRef.current) syncRovingTabIndex(toolbarRef.current, BUTTON);
    }, [items, view, showsSource]);

    // Split mode scrolls the source and the preview together.
    useEffect(() => {
      if (!editing || view !== 'split') return undefined;
      const source = textareaRef.current;
      const preview = previewRef.current;
      if (!source || !preview) return undefined;
      const link = linkMarkdownScroll(source, preview);
      scrollLink.current = link;
      return () => {
        link();
        scrollLink.current = undefined;
      };
    }, [editing, view]);

    // An edit changes the preview's height: level it with the source.
    useEffect(() => {
      scrollLink.current?.sync();
    }, [html]);

    if (!editing) {
      return (
        <div
          {...rest}
          ref={ref}
          className={cx('apui-markdown', 'apui-prose', classes.root, className)}
          data-mode="preview"
          dangerouslySetInnerHTML={html}
        />
      );
    }

    const run = (command: MarkdownCommand) => {
      const textarea = textareaRef.current;
      if (textarea) runMarkdownCommand(textarea, command, keys);
    };

    const editorKeydown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
      markdownEditorKeydown(event.nativeEvent, event.currentTarget, toolbarRef.current, keys);
    };

    const toolbarKeydown = (event: KeyboardEvent<HTMLDivElement>) => {
      markdownToolbarKeydown(event.nativeEvent, event.currentTarget, textareaRef.current, keys);
    };

    // The first button holds the toolbar's one tab stop until the roving focus moves it.
    const firstButton = items.findIndex((item) => item !== '|');
    const toolbarNode =
      items.length > 0 ? (
        <div
          ref={toolbarRef}
          data-scope="markdown"
          data-part="toolbar"
          role="toolbar"
          aria-label={toolbarLabel}
          aria-controls={sourceId}
          className={classes.toolbar}
          onKeyDown={toolbarKeydown}
        >
          {items.map((item, index) => {
            if (item === '|') {
              return (
                <span
                  key={`divider-${index}`}
                  data-scope="markdown"
                  data-part="divider"
                  role="separator"
                  aria-orientation="vertical"
                  className={classes.divider}
                />
              );
            }
            return (
              <MarkdownButton
                key={`${item}-${index}`}
                command={item}
                label={commandLabels[item]}
                shortcut={shortcuts[item]}
                apple={apple}
                tabIndex={index === firstButton ? 0 : -1}
                className={classes.button}
                onRun={run}
              />
            );
          })}
        </div>
      ) : null;
    const toolbar = toolbarNode && renderToolbar ? renderToolbar(toolbarNode) : toolbarNode;

    const editor = (
      <div data-scope="markdown" data-part="editor" className={classes.editor}>
        <Textarea
          ref={textareaRef}
          id={sourceId}
          aria-label={editorLabel}
          dir="auto"
          value={text}
          onValueChange={reactChange}
          onKeyDown={editorKeydown}
          rows={12}
        />
      </div>
    );

    const preview = (
      <div
        ref={previewRef}
        data-scope="markdown"
        data-part="preview"
        role="region"
        aria-label={outputLabel}
        // In split mode the preview scrolls inside the row, so keyboard users
        // need a stop to scroll it (WCAG 2.1.1).
        tabIndex={view === 'split' ? 0 : undefined}
        className={cx('apui-prose', classes.preview)}
        dangerouslySetInnerHTML={html}
      />
    );

    // Only the selected tab's panel holds content, so the source has one
    // Textarea; the toolbar leads the write and split panels, after the tabs.
    return (
      <div
        {...rest}
        ref={ref}
        className={cx('apui-markdown', classes.root, className)}
        data-mode={mode}
      >
        <Tabs
          size="sm"
          label={tabsLabel}
          value={view}
          onValueChange={(next) => setView(next as MarkdownMode)}
          tabs={[
            {
              value: 'write',
              label: writeLabel,
              content:
                view === 'write' ? (
                  <>
                    {toolbar}
                    {editor}
                  </>
                ) : null,
            },
            { value: 'preview', label: previewLabel, content: view === 'preview' ? preview : null },
            {
              value: 'split',
              label: splitLabel,
              content:
                view === 'split' ? (
                  <>
                    {toolbar}
                    <div data-scope="markdown" data-part="split" className={classes.split}>
                      {editor}
                      {preview}
                    </div>
                  </>
                ) : null,
            },
          ]}
        />
      </div>
    );
  },
);

Markdown.displayName = 'Markdown';
