import { createRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  SummaryCallout,
  type SummaryCalloutProps,
} from '../../components/data/SummaryCallout/SummaryCallout';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof SummaryCalloutProps)[] = [
  'variant',
  'state',
  'caption',
  'explain',
  'open',
  'defaultOpen',
  'aiLabel',
  'aiDescription',
  'explainLabel',
  'explainTitle',
  'writingLabel',
  'classes',
];

const q = (container: HTMLElement | Document, part: string) =>
  container.querySelector<HTMLElement>(`[data-scope="summary-callout"][data-part="${part}"]`);

const rootOf = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.apui-summary-callout')!;

const figures = (
  <ul>
    <li>Sessions: 24,615 against 22,418 (+9.8%).</li>
  </ul>
);

describe('SummaryCallout', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(SummaryCallout, 'SummaryCallout', {
      declared: { props: declaredProps, events: ['onOpenChange'] },
      // React's uncontrolled counterpart of open, not in the shared API.
      ignoreDeclared: ['defaultOpen'],
      // The Explain button's text and the popover's title show only with
      // explain, the writing status only while writing; the tests below
      // cover each.
      ignoreEffects: ['explainLabel', 'explainTitle', 'writingLabel'],
    });
  });

  it('renders a plain sentence with its caption and no AI label', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <SummaryCallout ref={ref} caption="Summary from the numbers below" className="extra">
        Sessions up <mark>9.8%</mark> on the previous 28 days.
      </SummaryCallout>,
    );
    const root = rootOf(container);
    expect(ref.current).toBe(root);
    expect(root.className).toBe('apui-summary-callout extra');
    expect(root.getAttribute('data-variant')).toBe('plain');
    expect(root.getAttribute('data-state')).toBe('ready');
    expect(root.hasAttribute('aria-busy')).toBe(false);
    expect(q(container, 'aiLabel')).toBeNull();
    const text = q(container, 'text')!;
    expect(text.tagName).toBe('P');
    expect(text.querySelector('mark')!.textContent).toBe('9.8%');
    expect(q(container, 'caption')!.textContent).toBe('Summary from the numbers below');
    expect(q(container, 'explainTrigger')).toBeNull();
    expect(q(container, 'explain')).toBeNull();
  });

  it('leads the ai variant with the AI badge and its hidden description', () => {
    const { container } = render(<SummaryCallout variant="ai">Sessions are up.</SummaryCallout>);
    expect(rootOf(container).getAttribute('data-variant')).toBe('ai');
    const label = q(container, 'aiLabel')!;
    expect(label.classList.contains('apui-badge')).toBe(true);
    expect(label.getAttribute('data-variant')).toBe('soft');
    expect(label.getAttribute('data-color')).toBe('secondary');
    expect(label.getAttribute('data-size')).toBe('sm');
    expect(label.querySelector('svg')).not.toBeNull();
    expect(label.querySelector('.apui-sr-only')!.textContent).toBe(' Written by AI');
    expect(label.textContent).toBe('AI Written by AI');
    expect(q(container, 'meta')).toBeNull();
  });

  it('uses aiLabel and aiDescription', () => {
    const { container } = render(
      <SummaryCallout variant="ai" aiLabel="IA" aiDescription="Escrito por IA">
        x
      </SummaryCallout>,
    );
    expect(q(container, 'aiLabel')!.textContent).toBe('IA Escrito por IA');
  });

  it('shows skeleton lines and the status while writing, and is busy', () => {
    const { container } = render(
      <SummaryCallout variant="ai" state="writing" caption="Written by AI" explain={figures}>
        Not yet
      </SummaryCallout>,
    );
    const root = rootOf(container);
    expect(root.getAttribute('data-state')).toBe('writing');
    expect(root.getAttribute('aria-busy')).toBe('true');
    expect(q(container, 'text')).toBeNull();
    const placeholder = q(container, 'placeholder')!;
    expect(placeholder.getAttribute('aria-hidden')).toBe('true');
    expect(placeholder.querySelectorAll('.apui-skeleton')).toHaveLength(2);
    const status = q(container, 'status')!;
    expect(status.textContent).toBe('Writing summary…');
    expect(status.querySelector('.apui-loading')!.getAttribute('aria-hidden')).toBe('true');
    // The AI label still leads; Explain and the caption wait for the sentence.
    expect(q(container, 'aiLabel')).not.toBeNull();
    expect(q(container, 'explainTrigger')).toBeNull();
    expect(q(container, 'caption')).toBeNull();
    // Never a live region: the page's Announcer reads the sentence.
    expect(root.querySelector('[role="status"], [aria-live]')).toBeNull();
  });

  it('uses writingLabel', () => {
    const { container } = render(<SummaryCallout state="writing" writingLabel="Drafting…" />);
    expect(q(container, 'status')!.textContent).toBe('Drafting…');
  });

  it('opens the Explain popover from its button, and reports each change', async () => {
    const onOpenChange = vi.fn();
    const { container } = render(
      <SummaryCallout
        variant="ai"
        explain={figures}
        explainLabel="Why?"
        explainTitle="Behind this sentence"
        onOpenChange={onOpenChange}
      >
        Sessions are up <mark>10%</mark>.
      </SummaryCallout>,
    );
    const trigger = q(container, 'explainTrigger')!;
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger.classList.contains('apui-button')).toBe(true);
    expect(trigger.getAttribute('data-variant')).toBe('ghost');
    expect(trigger.getAttribute('data-color')).toBe('primary');
    expect(trigger.getAttribute('data-size')).toBe('xs');
    expect(trigger.textContent).toBe('Why?');
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    const panel = q(container, 'explain')!;
    expect(trigger.getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.classList.contains('apui-popover')).toBe(true);
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.hidden).toBe(true);

    await act(async () => {
      fireEvent.click(trigger);
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(panel.hidden).toBe(false);
    expect(screen.getByRole('dialog', { name: 'Behind this sentence' })).toBe(panel);
    expect(panel.textContent).toContain('Sessions: 24,615');

    await act(async () => {
      fireEvent.keyDown(panel, { key: 'Escape' });
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('follows a controlled open without calling onOpenChange for it', async () => {
    const onOpenChange = vi.fn();
    function Controlled() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setOpen(false)}>
            close
          </button>
          <SummaryCallout explain={figures} open={open} onOpenChange={onOpenChange}>
            x
          </SummaryCallout>
        </>
      );
    }
    const { container } = render(<Controlled />);
    expect(q(container, 'explain')!.hidden).toBe(false);
    expect(q(container, 'explainTrigger')!.getAttribute('aria-expanded')).toBe('true');
    await act(async () => {
      fireEvent.click(screen.getByText('close'));
    });
    expect(q(container, 'explain')!.hidden).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('starts open with defaultOpen', () => {
    const { container } = render(
      <SummaryCallout explain={figures} defaultOpen>
        x
      </SummaryCallout>,
    );
    expect(q(container, 'explain')!.hidden).toBe(false);
  });

  it('shows the Explain controls when told to open without explain content', () => {
    const { container } = render(<SummaryCallout open>x</SummaryCallout>);
    expect(q(container, 'explainTrigger')!.getAttribute('aria-expanded')).toBe('true');
    expect(q(container, 'explain')!.querySelector('[data-part="body"]')).toBeNull();
  });

  it('shows the Explain controls with defaultOpen and no explain content', () => {
    const { container } = render(<SummaryCallout defaultOpen>x</SummaryCallout>);
    expect(q(container, 'explainTrigger')!.getAttribute('aria-expanded')).toBe('true');
    expect(q(container, 'explain')!.hidden).toBe(false);
  });

  it('closes the Explain popover when a new sentence starts writing', async () => {
    const onOpenChange = vi.fn();
    const { container, rerender } = render(
      <SummaryCallout explain={figures} defaultOpen onOpenChange={onOpenChange}>
        x
      </SummaryCallout>,
    );
    await act(async () => {
      rerender(
        <SummaryCallout explain={figures} defaultOpen state="writing" onOpenChange={onOpenChange}>
          x
        </SummaryCallout>,
      );
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await act(async () => {
      rerender(
        <SummaryCallout explain={figures} defaultOpen onOpenChange={onOpenChange}>
          y
        </SummaryCallout>,
      );
    });
    expect(q(container, 'explainTrigger')!.getAttribute('aria-expanded')).toBe('false');
    expect(q(container, 'explain')!.hidden).toBe(true);
  });

  it('keeps the same panel mounted while a controlled open stays true through writing', async () => {
    const view = (state: 'ready' | 'writing') => (
      <SummaryCallout explain={figures} open state={state}>
        x
      </SummaryCallout>
    );
    const { container, rerender } = render(view('ready'));
    const panel = q(container, 'explain')!;
    await act(async () => {
      rerender(view('writing'));
    });
    expect(q(container, 'explain')).toBe(panel);
    expect((panel.parentElement as HTMLElement).hidden).toBe(true);
    await act(async () => {
      rerender(view('ready'));
    });
    expect(q(container, 'explain')).toBe(panel);
    expect((panel.parentElement as HTMLElement).hidden).toBe(false);
    expect(panel.hidden).toBe(false);
  });

  it('renders the Explain panel in the server markup', () => {
    const html = renderToStaticMarkup(
      <SummaryCallout variant="ai" explain="Sessions: 24,615" open>
        x
      </SummaryCallout>,
    );
    const host = document.createElement('div');
    host.innerHTML = html;
    expect(q(host, 'explain')!.textContent).toContain('How this summary was written');
    expect(q(host, 'explain')!.textContent).toContain('Sessions: 24,615');
  });

  it('escapes AI text: segments render as text, never as markup', () => {
    const segments = [
      { text: 'Sessions rose ' },
      { text: '<img src=x onerror="alert(1)">10%', mark: true },
      { text: ' from <script>alert(2)</script> search.' },
    ];
    const { container } = render(
      <SummaryCallout variant="ai">
        {segments.map((segment, index) =>
          segment.mark ? <mark key={index}>{segment.text}</mark> : segment.text,
        )}
      </SummaryCallout>,
    );
    const text = q(container, 'text')!;
    expect(text.querySelector('img, script')).toBeNull();
    expect(text.querySelectorAll('mark')).toHaveLength(1);
    expect(text.querySelector('mark')!.textContent).toBe('<img src=x onerror="alert(1)">10%');
    expect(text.textContent).toContain('<script>alert(2)</script>');
  });

  it('translates the built-in labels', () => {
    const { container } = render(
      <TranslationProvider
        locale="es"
        messages={{
          AI: 'IA',
          'Written by AI': 'Escrito por IA',
          Explain: 'Explicar',
          'How this summary was written': 'Cómo se escribió este resumen',
        }}
      >
        <SummaryCallout variant="ai" explain={figures}>
          x
        </SummaryCallout>
      </TranslationProvider>,
    );
    expect(q(container, 'aiLabel')!.textContent).toBe('IA Escrito por IA');
    expect(q(container, 'explainTrigger')!.textContent).toBe('Explicar');
    expect(q(container, 'explain')!.querySelector('h3')!.textContent).toBe(
      'Cómo se escribió este resumen',
    );
  });

  it('applies classes per part', () => {
    const { container } = render(
      <SummaryCallout
        explain={figures}
        caption="c"
        classes={{ root: 'r', body: 'b', text: 't', meta: 'm', caption: 'c', explain: 'e' }}
      >
        x
      </SummaryCallout>,
    );
    expect(rootOf(container).className).toBe('apui-summary-callout r');
    expect(q(container, 'body')!.className).toBe('b');
    expect(q(container, 'text')!.className).toBe('t');
    expect(q(container, 'meta')!.className).toBe('m');
    expect(q(container, 'caption')!.className).toBe('c');
    expect(q(container, 'explain')!.className).toBe('apui-popover e');
  });
});
