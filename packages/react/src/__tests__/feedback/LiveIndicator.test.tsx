import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANNOUNCE_EVENT } from '@artisanpack-ui/behavior';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  LiveIndicator,
  type LiveIndicatorProps,
} from '../../components/feedback/LiveIndicator/LiveIndicator';
import { TranslationProvider } from '../../i18n/translator';
import ar from '../../../lang/ar.json';
import ja from '../../../lang/ja.json';
import zhCN from '../../../lang/zh_CN.json';

const declaredProps: (keyof LiveIndicatorProps)[] = [
  'state',
  'updatedAt',
  'retryIn',
  'size',
  'locale',
  'announce',
  'strings',
  'classes',
];

const NOW = Date.UTC(2026, 11, 14, 19, 46, 5);

const part = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLElement>(`[data-scope="live-indicator"][data-part="${name}"]`)!;
const label = (container: HTMLElement) => part(container, 'label').textContent;

const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe('LiveIndicator parity', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(LiveIndicator, 'LiveIndicator', {
      declared: { props: declaredProps, events: [] },
      // The time shows only after mount (so a server render hydrates), and the
      // static render the gate reads is the first one: updatedAt, locale and
      // strings only change that later text. The tests below cover each.
      ignoreEffects: ['updatedAt', 'locale', 'strings'],
    });
  });
});

describe('LiveIndicator', () => {
  let announced: { message: string; politeness?: string }[];
  const listen = (event: Event) => {
    announced.push((event as CustomEvent).detail);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    announced = [];
    window.addEventListener(ANNOUNCE_EVENT, listen);
  });

  afterEach(() => {
    window.removeEventListener(ANNOUNCE_EVENT, listen);
    vi.useRealTimers();
  });

  it('renders the root, dot and label with their attributes', () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(
      <LiveIndicator
        ref={ref}
        id="feed"
        className="extra"
        classes={{ root: 'r', dot: 'd', label: 'l' }}
        updatedAt={NOW - 3_000}
      />,
    );
    const root = part(container, 'root');
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe('SPAN');
    expect(root.id).toBe('feed');
    expect(root.className).toBe('apui-live-indicator r extra');
    expect(root.getAttribute('data-state')).toBe('live');
    expect(root.getAttribute('data-size')).toBe('md');
    expect(root.getAttribute('data-updated-at')).toBe(new Date(NOW - 3_000).toISOString());
    expect(root.hasAttribute('data-retry-in')).toBe(false);
    // Not a live region.
    expect(root.hasAttribute('role')).toBe(false);
    expect(root.hasAttribute('aria-live')).toBe(false);
    const dot = part(container, 'dot');
    expect(dot.getAttribute('aria-hidden')).toBe('true');
    expect(dot.className).toBe('d');
    expect(part(container, 'label').className).toBe('l');
  });

  it('emits size and the retry wait', () => {
    const { container } = render(<LiveIndicator size="sm" state="error" retryIn={10} />);
    const root = part(container, 'root');
    expect(root.getAttribute('data-size')).toBe('sm');
    expect(root.getAttribute('data-retry-in')).toBe('10');
  });

  it.each([
    ['live', undefined, 'Live'],
    ['live', 3_000, 'Live · updated 3s ago'],
    ['live', 1_000, 'Live · updated just now'],
    ['paused', undefined, 'Paused'],
    ['paused', 120_000, 'Paused · updated 2m ago'],
    ['hidden', 3_000, 'Live · paused while this tab is hidden'],
    ['updating', 3_000, 'Live · updating…'],
    ['error', undefined, "Couldn't update"],
    ['error', 45_000, 'Live · last updated 45s ago'],
  ] as const)('reads %s (updated %s ms ago) as "%s"', (state, ago, text) => {
    const { container } = render(
      <LiveIndicator state={state} updatedAt={ago === undefined ? undefined : NOW - ago} />,
    );
    expect(part(container, 'root').getAttribute('data-state')).toBe(state);
    expect(label(container)).toBe(text);
  });

  it('reads an unknown state as live', () => {
    const { container } = render(<LiveIndicator state={'nope' as never} />);
    expect(part(container, 'root').getAttribute('data-state')).toBe('live');
    expect(label(container)).toBe('Live');
  });

  it('ticks every second under a minute, then every 30 seconds', async () => {
    const { container } = render(<LiveIndicator updatedAt={NOW - 3_000} />);
    expect(label(container)).toBe('Live · updated 3s ago');
    await wait(1_000);
    expect(label(container)).toBe('Live · updated 4s ago');
    await wait(55_000);
    expect(label(container)).toBe('Live · updated 59s ago');
    await wait(1_000);
    expect(label(container)).toBe('Live · updated 1m ago');
    await wait(30_000);
    expect(label(container)).toBe('Live · updated 1m ago');
    await wait(30_000);
    expect(label(container)).toBe('Live · updated 2m ago');
  });

  it('shows the state without the time on the server', () => {
    const html = renderToString(<LiveIndicator updatedAt={NOW - 3_000} />);
    expect(html).toContain('>Live</span>');
    expect(html).not.toContain('ago');
  });

  it('announces each pause, failure and resume once, never on load', () => {
    const { rerender } = render(<LiveIndicator state="live" />);
    expect(announced).toEqual([]);
    rerender(<LiveIndicator state="paused" />);
    rerender(<LiveIndicator state="paused" updatedAt={NOW} />);
    expect(announced).toEqual([{ message: 'Live updates paused.', politeness: 'polite' }]);
    rerender(<LiveIndicator state="live" />);
    rerender(<LiveIndicator state="error" retryIn={10} />);
    rerender(<LiveIndicator state="error" retryIn={10} />);
    rerender(<LiveIndicator state="live" />);
    expect(announced.map((detail) => detail.message)).toEqual([
      'Live updates paused.',
      'Live updates resumed.',
      'Live updates failed. Retrying in 10 seconds.',
      'Live updates resumed.',
    ]);
  });

  it('never announces hidden or updating, and hidden is not a change', () => {
    const { rerender } = render(<LiveIndicator state="live" />);
    rerender(<LiveIndicator state="updating" />);
    rerender(<LiveIndicator state="hidden" />);
    rerender(<LiveIndicator state="live" />);
    expect(announced).toEqual([]);
    // A pause the tab was hidden through still announces the resume.
    rerender(<LiveIndicator state="paused" />);
    rerender(<LiveIndicator state="hidden" />);
    rerender(<LiveIndicator state="live" />);
    expect(announced.map((detail) => detail.message)).toEqual([
      'Live updates paused.',
      'Live updates resumed.',
    ]);
  });

  it('reads coming back through updating as the resume', () => {
    const { rerender } = render(<LiveIndicator state="paused" />);
    rerender(<LiveIndicator state="updating" />);
    rerender(<LiveIndicator state="live" />);
    expect(announced.map((detail) => detail.message)).toEqual(['Live updates resumed.']);
  });

  it('uses the singular retry and the no-wait failure', () => {
    const { rerender } = render(<LiveIndicator />);
    rerender(<LiveIndicator state="error" retryIn={1} />);
    rerender(<LiveIndicator state="live" />);
    rerender(<LiveIndicator state="error" />);
    expect(announced.map((detail) => detail.message)).toEqual([
      'Live updates failed. Retrying in 1 second.',
      'Live updates resumed.',
      'Live updates failed.',
    ]);
  });

  it.each([
    [2, 'فشلت التحديثات المباشرة. ستتم إعادة المحاولة خلال ثانيتين.'],
    [5, 'فشلت التحديثات المباشرة. ستتم إعادة المحاولة خلال {seconds} ثوانٍ.'],
    [30, 'فشلت التحديثات المباشرة. ستتم إعادة المحاولة خلال {seconds} ثانية.'],
    [100, 'فشلت التحديثات المباشرة. ستتم إعادة المحاولة خلال {seconds} ثانية.'],
  ])('picks the Arabic catalogue form for a %s-second retry', (seconds, form) => {
    // The digits follow the runtime's Arabic number format (ICU versions differ).
    const text = form.replace('{seconds}', new Intl.NumberFormat('ar').format(seconds));
    const { rerender } = render(
      <TranslationProvider locale="ar" messages={ar}>
        <LiveIndicator state="live" />
      </TranslationProvider>,
    );
    rerender(
      <TranslationProvider locale="ar" messages={ar}>
        <LiveIndicator state="error" retryIn={seconds} />
      </TranslationProvider>,
    );
    expect(announced.map((detail) => detail.message)).toEqual([text]);
  });

  it.each([
    [1, 'فشلت التحديثات المباشرة. ستتم إعادة المحاولة خلال ثانية واحدة.'],
    [5, 'فشلت التحديثات المباشرة. ستتم إعادة المحاولة خلال 5 ثوانٍ.'],
    [11, 'فشلت التحديثات المباشرة. ستتم إعادة المحاولة خلال 11 ثانية.'],
  ])(
    "picks the Arabic retry form by the catalogue's rules under locale en-US (%s s)",
    (seconds, text) => {
      const { rerender } = render(
        <TranslationProvider locale="ar" messages={ar}>
          <LiveIndicator state="live" locale="en-US" />
        </TranslationProvider>,
      );
      rerender(
        <TranslationProvider locale="ar" messages={ar}>
          <LiveIndicator state="error" retryIn={seconds} locale="en-US" />
        </TranslationProvider>,
      );
      expect(announced.map((detail) => detail.message)).toEqual([text]);
    },
  );

  it('picks the English retry form by English rules whatever the locale', () => {
    const { rerender } = render(<LiveIndicator state="live" locale="fr" />);
    rerender(<LiveIndicator state="error" retryIn={0} locale="fr" />);
    expect(announced.map((detail) => detail.message)).toEqual([
      'Live updates failed. Retrying in 0 seconds.',
    ]);
  });

  it.each([
    ['ja', ja, 'ライブ · 更新：たった今'],
    ['zh_CN', zhCN, '实时 · 更新：刚刚'],
  ] as const)('reads "updated just now" naturally in %s', (locale, messages, text) => {
    const { container } = render(
      <TranslationProvider locale={locale} messages={messages}>
        <LiveIndicator updatedAt={NOW - 1_000} />
      </TranslationProvider>,
    );
    expect(label(container)).toBe(text);
  });

  it('bubbles the announcement from its root', () => {
    const seen: EventTarget[] = [];
    const { container, rerender } = render(
      <div onClick={() => {}}>
        <LiveIndicator />
      </div>,
    );
    container.addEventListener(ANNOUNCE_EVENT, (event) => seen.push(event.target!));
    rerender(
      <div onClick={() => {}}>
        <LiveIndicator state="paused" />
      </div>,
    );
    expect(seen).toEqual([part(container, 'root')]);
  });

  it('stays silent with announce off', () => {
    const { rerender } = render(<LiveIndicator announce={false} />);
    rerender(<LiveIndicator announce={false} state="paused" />);
    rerender(<LiveIndicator announce={false} state="error" retryIn={5} />);
    expect(announced).toEqual([]);
  });

  it('takes replacement strings, keeping the rest', () => {
    const { container, rerender } = render(
      <LiveIndicator
        updatedAt={NOW - 3_000}
        strings={{ liveAt: 'Realtime · {time}', announcePaused: 'Realtime paused.' }}
      />,
    );
    expect(label(container)).toBe('Realtime · 3s ago');
    rerender(
      <LiveIndicator
        state="paused"
        strings={{ liveAt: 'Realtime · {time}', announcePaused: 'Realtime paused.' }}
      />,
    );
    expect(label(container)).toBe('Paused');
    expect(announced.map((detail) => detail.message)).toEqual(['Realtime paused.']);
  });

  it('translates its built-in text through the provider', () => {
    const messages = {
      'Live · paused while this tab is hidden': 'En vivo · en pausa con la pestaña oculta',
      'Live updates paused.': 'Actualizaciones en pausa.',
    };
    const { container, rerender } = render(
      <TranslationProvider locale="es" messages={messages}>
        <LiveIndicator state="hidden" />
      </TranslationProvider>,
    );
    expect(label(container)).toBe('En vivo · en pausa con la pestaña oculta');
    rerender(
      <TranslationProvider locale="es" messages={messages}>
        <LiveIndicator state="paused" />
      </TranslationProvider>,
    );
    expect(announced.map((detail) => detail.message)).toEqual(['Actualizaciones en pausa.']);
  });

  it('formats the time in the locale', () => {
    const { container } = render(<LiveIndicator locale="de" updatedAt={NOW - 120_000} />);
    // Intl's narrow German, whose exact form varies with the ICU data.
    expect(label(container)).toMatch(/^Live · updated vor 2\b/);
  });

  it('works in a right-to-left page', () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <LiveIndicator locale="ar" updatedAt={NOW - 3_000} />
      </div>,
    );
    expect(label(container)).toMatch(/^Live · updated /);
    expect(part(container, 'root').hasAttribute('dir')).toBe(false);
  });

  it('stops ticking when unmounted', () => {
    const { unmount } = render(<LiveIndicator updatedAt={NOW - 3_000} />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
