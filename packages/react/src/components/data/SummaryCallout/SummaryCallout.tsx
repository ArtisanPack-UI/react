/**
 * @module SummaryCallout
 *
 * The design-system SummaryCallout (#178, G21, D-077): one sentence that
 * answers the page's question, before any chart, with the figures it turns
 * on in `<mark>`. Renders the `.apui-summary-callout` markup contract styled
 * by `@artisanpack-ui/css`; parts are scoped `summary-callout`.
 *
 * The `ai` variant leads with an AI label (a soft secondary Badge with the
 * sparkles icon and hidden "Written by AI") and can offer an Explain button
 * opening a Popover with the figures behind the sentence. `plain` is a
 * rule-based sentence with no label. AI and plain text are never mixed.
 * While the AI writes (`state="writing"`), skeleton lines take the
 * sentence's place, "Writing summary…" shows, and the root is `aria-busy`.
 * The callout never announces itself: the page's Announcer reads the
 * sentence once it lands.
 *
 * **Security.** AI output is untrusted: visitor data reaches the prompt.
 * Never render it as HTML (no `dangerouslySetInnerHTML`). Have the AI return
 * the sentence as text segments, render each as a React text child, which
 * escapes it, and add the `<mark>`s yourself.
 *
 * The Explain panel renders in place, after the meta row, so it ships in the
 * server render; it is positioned over the page while open.
 *
 * @packageDocumentation
 */

import { usePopover } from '@artisanpack-ui/behavior/react';
import { forwardRef, useEffect, type HTMLAttributes, type ReactNode } from 'react';

import { useTranslator } from '../../../i18n/translator';
import { cx, hasContent, type PartClasses } from '../../../internal/parts';
import { Skeleton } from '../../feedback/Skeleton/Skeleton';
import { Button } from '../../form/Button/Button';
import { Badge } from '../Badge/Badge';

/** Who wrote a {@link SummaryCallout}'s sentence. */
export type SummaryCalloutVariant = 'ai' | 'plain';

/** Whether a {@link SummaryCallout}'s sentence is there yet. */
export type SummaryCalloutState = 'ready' | 'writing';

/** The parts a {@link SummaryCallout} accepts extra classes for. */
export type SummaryCalloutPart =
  | 'root'
  | 'body'
  | 'aiLabel'
  | 'text'
  | 'placeholder'
  | 'meta'
  | 'explainTrigger'
  | 'caption'
  | 'status'
  | 'explain';

/** Props for the {@link SummaryCallout} component. Native `<div>` attributes go to the root. */
export interface SummaryCalloutProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * `ai`: written by AI, so it always leads with the AI label. `plain`: a
   * rule-based sentence, with no label. Never put AI text in the plain
   * variant. Emitted as `data-variant`. @defaultValue `'plain'`
   */
  variant?: SummaryCalloutVariant;
  /**
   * `writing`: skeleton lines in place of the sentence, `writingLabel`
   * beside a spinner, and `aria-busy` on the root. Emitted as `data-state`.
   * @defaultValue `'ready'`
   */
  state?: SummaryCalloutState;
  /** The line under the sentence: where it came from. */
  caption?: ReactNode;
  /**
   * The Explain popover's content: the figures the sentence used, a note
   * and actions. Set, it shows the Explain button.
   */
  explain?: ReactNode;
  /** Whether the Explain popover is open (controlled). Pair it with `onOpenChange`. */
  open?: boolean;
  /** The initial state of an uncontrolled Explain popover. @defaultValue `false` */
  defaultOpen?: boolean;
  /**
   * Called when the Explain popover opens or closes itself: the button,
   * Escape or an outside click. Setting `open` doesn't call it.
   */
  onOpenChange?: (open: boolean) => void;
  /** The AI label's text, in the ai variant. @defaultValue `'AI'` (translated) */
  aiLabel?: string;
  /** Hidden text after the AI label. @defaultValue `'Written by AI'` (translated) */
  aiDescription?: string;
  /** The Explain button's text. @defaultValue `'Explain'` (translated) */
  explainLabel?: string;
  /** The Explain popover's title, which names it. @defaultValue `'How this summary was written'` (translated) */
  explainTitle?: string;
  /** The status while writing. @defaultValue `'Writing summary…'` (translated) */
  writingLabel?: string;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<SummaryCalloutPart>;
  /**
   * The sentence. Wrap each figure or name it turns on in a `<mark>`. Pass
   * AI output as text children only, never as HTML.
   */
  children?: ReactNode;
}

/** An extra-small spinner, hidden from assistive technology (the status text carries it). */
function Spinner() {
  return (
    <span
      className="apui-loading"
      data-variant="spinner"
      data-size="xs"
      data-color="primary"
      aria-hidden="true"
    >
      <span data-scope="loading" data-part="indicator" />
    </span>
  );
}

/**
 * One sentence that answers the page's question.
 *
 * @example
 * ```tsx
 * // segments: [{ text: 'Sessions are up ' }, { text: '10%', mark: true }, …] from the AI
 * <SummaryCallout variant="ai" caption="Written by AI from this report's totals." explain={figures}>
 *   {segments.map((segment, index) =>
 *     segment.mark ? <mark key={index}>{segment.text}</mark> : segment.text,
 *   )}
 * </SummaryCallout>
 * ```
 */
export const SummaryCallout = forwardRef<HTMLDivElement, SummaryCalloutProps>(
  (
    {
      variant = 'plain',
      state = 'ready',
      caption,
      explain,
      open,
      defaultOpen,
      onOpenChange,
      aiLabel: aiLabelProp,
      aiDescription: aiDescriptionProp,
      explainLabel: explainLabelProp,
      explainTitle: explainTitleProp,
      writingLabel: writingLabelProp,
      classes = {},
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const { t } = useTranslator();
    const writing = state === 'writing';

    const api = usePopover({
      open,
      defaultOpen,
      placement: 'bottom',
      portalled: false,
      onOpenChange: ({ open: next }) => onOpenChange?.(next),
    });

    // The Explain controls show with content to explain, or while the popover is open.
    const explains = !writing && (hasContent(explain) || api.open);
    // The panel stays mounted while open, so the popover never watches a removed node.
    const panelMounted = explains || api.open;

    // A new sentence is on its way: the explanation no longer fits, so the popover closes.
    const { open: isOpen, setOpen } = api;
    useEffect(() => {
      if (writing && isOpen) setOpen(false);
    }, [writing, isOpen, setOpen]);

    const part = (name: SummaryCalloutPart) => ({
      'data-scope': 'summary-callout',
      'data-part': name,
      className: classes[name],
    });

    return (
      <div
        {...rest}
        ref={ref}
        className={cx('apui-summary-callout', classes.root, className)}
        data-variant={variant}
        data-state={state}
        aria-busy={writing ? true : undefined}
      >
        <div {...part('body')}>
          {variant === 'ai' ? (
            <Badge
              {...part('aiLabel')}
              variant="soft"
              color="secondary"
              size="sm"
              leadingIcon="sparkles"
            >
              {aiLabelProp ?? t('AI')}
              <span className="apui-sr-only"> {aiDescriptionProp ?? t('Written by AI')}</span>
            </Badge>
          ) : null}
          {writing ? (
            <div {...part('placeholder')} aria-hidden="true">
              <Skeleton shape="text" />
              <Skeleton shape="text" />
            </div>
          ) : (
            <p {...part('text')}>{children}</p>
          )}
        </div>
        {writing || explains || hasContent(caption) ? (
          <div {...part('meta')}>
            {explains ? (
              <Button
                {...(api.getTriggerProps() as Record<string, unknown>)}
                {...part('explainTrigger')}
                variant="ghost"
                color="primary"
                size="xs"
                leadingIcon="info"
              >
                {explainLabelProp ?? t('Explain')}
              </Button>
            ) : null}
            {!writing && hasContent(caption) ? <span {...part('caption')}>{caption}</span> : null}
            {writing ? (
              <span {...part('status')}>
                <Spinner />
                {writingLabelProp ?? t('Writing summary…')}
              </span>
            ) : null}
          </div>
        ) : null}
        {panelMounted ? (
          <div {...api.getPositionerProps()} hidden={writing || undefined}>
            <div
              {...api.getContentProps()}
              {...part('explain')}
              className={cx('apui-popover', classes.explain)}
            >
              <span {...api.getArrowProps()} aria-hidden="true" />
              <h3 {...api.getTitleProps()}>
                {explainTitleProp ?? t('How this summary was written')}
              </h3>
              {hasContent(explain) ? (
                <div data-scope="popover" data-part="body">
                  {explain}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    );
  },
);

SummaryCallout.displayName = 'SummaryCallout';
