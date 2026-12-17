import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  EventLog,
  type EventLogEntry,
  type EventLogProps,
} from '../../components/data/EventLog/EventLog';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof EventLogProps)[] = [
  'entries',
  'cap',
  'interval',
  'groupAbove',
  'groupWindow',
  'highlight',
  'paused',
  'defaultPaused',
  'locale',
  'timeZone',
  'strings',
  'classes',
];

const NOW = Date.parse('2026-12-14T19:46:10Z');

const entry = (id: string, offset = 0, extra: Partial<EventLogEntry> = {}): EventLogEntry => ({
  id,
  time: NOW + offset,
  type: 'pageview',
  label: 'Page view',
  target: `/page-${id}`,
  meta: ['US', 'Desktop'],
  icon: 'eye',
  ...extra,
});

const q = (container: HTMLElement, part: string) =>
  container.querySelector<HTMLElement>(`[data-scope="event-log"][data-part="${part}"]`)!;
const ids = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>('[data-part="item"]')].map((li) => li.dataset.id);
const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe('EventLog parity', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(EventLog, 'EventLog', {
      declared: { props: declaredProps, events: ['onPausedChange'] },
      ignoreDeclared: ['defaultPaused'],
      // The controller applies these after mount (timing, the cap on later
      // rows), and the sampled strings name no string; nothing in the first
      // markup changes. The tests below cover each.
      ignoreEffects: ['cap', 'interval', 'groupAbove', 'groupWindow', 'highlight', 'strings'],
    });
  });
});

describe('EventLog', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the shell and the first rows exactly as given', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <EventLog
        ref={ref}
        entries={[entry('a', -2000), entry('b', -1000, { type: 'goal', label: 'Goal' })]}
        locale="en-US"
        timeZone="America/Chicago"
        classes={{ root: 'r', list: 'l', pauseTrigger: 'p' }}
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.className).toBe('apui-event-log r');
    expect(root.hasAttribute('data-paused')).toBe(false);
    const list = q(container, 'list');
    expect(list.tagName).toBe('OL');
    expect(list.className).toBe('l');
    expect(list.getAttribute('aria-label')).toBe('Recent events, newest first');
    expect(list.hasAttribute('role')).toBe(false);
    expect(list.hasAttribute('aria-live')).toBe(false);
    // Newest first, shown at once, not marked new.
    expect(ids(container)).toEqual(['b', 'a']);
    const first = list.firstElementChild as HTMLElement;
    expect(first.dataset.kind).toBe('event');
    expect(first.dataset.type).toBe('goal');
    expect(first.hasAttribute('data-new')).toBe(false);
    expect(first.querySelector('time')!.getAttribute('datetime')).toBe(
      new Date(NOW - 1000).toISOString(),
    );
    expect(first.querySelector('time')!.textContent).toBe('1:46:09 PM');
    expect(first.querySelector('[data-part="target"]')!.tagName).toBe('BDI');
    expect(first.querySelector('[data-part="meta"]')!.textContent).toBe('US · Desktop');
    expect(q(container, 'empty').hidden).toBe(true);
    expect(q(container, 'newTrigger').hidden).toBe(true);
    expect(q(container, 'pauseTrigger').className).toBe('apui-button p');
    expect(q(container, 'pauseLabel').textContent).toBe('Pause updates');
  });

  it('renders the same first rows on the server, and the empty state without entries', () => {
    const html = renderToString(<EventLog entries={[entry('a')]} />);
    expect(html).toContain('data-id="a"');
    const { container } = render(<EventLog />);
    expect(q(container, 'empty').hidden).toBe(false);
    expect(q(container, 'empty').textContent).toBe(
      'No events yet. New ones appear here as they happen.',
    );
    expect(q(container, 'status').textContent).toBe('Waiting for events');
  });

  it('lets new rows in together, at most once per interval, newest first', () => {
    const { container, rerender } = render(<EventLog entries={[entry('a', -5000)]} />);
    rerender(<EventLog entries={[entry('a', -5000), entry('b', -3000), entry('c', -2000)]} />);
    wait(1000);
    expect(ids(container)).toEqual(['c', 'b', 'a']);
    expect(container.querySelector('[data-id="c"]')!.hasAttribute('data-new')).toBe(true);
    // Another arrives right after an insert: it waits for the next slot.
    rerender(<EventLog entries={[entry('d', -1000)]} />);
    expect(ids(container)).toEqual(['c', 'b', 'a']);
    wait(1000);
    expect(ids(container)).toEqual(['d', 'c', 'b', 'a']);
    wait(1500);
    expect(container.querySelector('[data-id="d"]')!.hasAttribute('data-new')).toBe(false);
  });

  it('keeps only cap rows, and takes each id once', () => {
    const { container, rerender } = render(<EventLog cap={2} entries={[entry('a', -5000)]} />);
    rerender(<EventLog cap={2} entries={[entry('a', -5000), entry('b', -4000)]} />);
    wait(1000);
    rerender(<EventLog cap={2} entries={[entry('b', -4000), entry('c', -3000)]} />);
    wait(1000);
    expect(ids(container)).toEqual(['c', 'b']);
    // The same ids again change nothing.
    rerender(<EventLog cap={2} entries={[entry('a', -5000), entry('b'), entry('c')]} />);
    wait(2000);
    expect(ids(container)).toEqual(['c', 'b']);
  });

  it('drops events dated more than five minutes ahead', () => {
    const { container, rerender } = render(<EventLog entries={[]} />);
    rerender(<EventLog entries={[entry('future', 10 * 60 * 1000), entry('now')]} />);
    wait(1000);
    expect(ids(container)).toEqual(['now']);
  });

  it('groups repeats into one row above groupAbove events a minute', () => {
    const { container, rerender } = render(<EventLog groupAbove={2} entries={[]} />);
    const burst = Array.from({ length: 6 }, (_, index) =>
      entry(`r${index}`, -6000 + index * 1000, {
        target: '/pricing',
        pluralLabel: 'page views',
      }),
    );
    rerender(<EventLog groupAbove={2} entries={burst} />);
    wait(1000);
    const groups = container.querySelectorAll<HTMLElement>('[data-kind="group"]');
    expect(groups.length).toBeGreaterThan(0);
    expect(groups[0]!.querySelector('[data-part="label"]')!.textContent).toMatch(
      /^\+\d+ page views$/,
    );
    expect(groups[0]!.querySelector('[data-part="meta"]')!.textContent).toMatch(/^last /);
  });

  it('writes every value as text, never as markup', () => {
    const { container } = render(
      <EventLog
        entries={[
          entry('x', 0, {
            label: '<img src=x onerror=alert(1)>',
            target: '<b>/evil</b>',
            meta: ['<i>US</i>'],
          }),
        ]}
      />,
    );
    const row = container.querySelector('[data-id="x"]')!;
    expect(row.querySelector('img, b, i')).toBeNull();
    expect(row.querySelector('[data-part="label"]')!.textContent).toBe(
      '<img src=x onerror=alert(1)>',
    );
    expect(row.querySelector('[data-part="target"]')!.textContent).toBe('<b>/evil</b>');
  });

  it('holds new rows while the pointer is over the list, behind the Show button', () => {
    const onPausedChange = vi.fn();
    const { container, rerender } = render(
      <EventLog entries={[entry('a', -5000)]} onPausedChange={onPausedChange} />,
    );
    const list = q(container, 'list');
    fireEvent.pointerOver(list.firstElementChild!, { pointerType: 'mouse' });
    rerender(
      <EventLog entries={[entry('b', -2000), entry('c', -1000)]} onPausedChange={onPausedChange} />,
    );
    wait(1500);
    expect(ids(container)).toEqual(['a']);
    const root = container.firstElementChild as HTMLElement;
    expect(root.hasAttribute('data-paused')).toBe(true);
    expect(q(container, 'status').textContent).toBe('Paused while you read · 2 new');
    const show = q(container, 'newTrigger');
    expect(show.hidden).toBe(false);
    expect(q(container, 'newLabel').textContent).toBe('2 new events · Show');
    // Show lets them in and hands focus to Pause.
    show.focus();
    fireEvent.click(show);
    expect(ids(container)).toEqual(['c', 'b', 'a']);
    expect(document.activeElement).toBe(q(container, 'pauseTrigger'));
    expect(show.hidden).toBe(true);
    // Hovering never changes the user's pause.
    expect(onPausedChange).not.toHaveBeenCalled();
  });

  it('resumes when the pointer leaves the list', () => {
    const { container, rerender } = render(<EventLog entries={[entry('a', -5000)]} />);
    const list = q(container, 'list');
    fireEvent.pointerOver(list.firstElementChild!, { pointerType: 'mouse' });
    rerender(<EventLog entries={[entry('b', -1000)]} />);
    wait(1500);
    expect(ids(container)).toEqual(['a']);
    fireEvent.pointerOut(list.firstElementChild!, {
      pointerType: 'mouse',
      relatedTarget: document.body,
    });
    wait(1000);
    expect(ids(container)).toEqual(['b', 'a']);
  });

  it('pauses with the Pause button and reports it through onPausedChange', () => {
    const onPausedChange = vi.fn();
    const { container, rerender } = render(
      <EventLog entries={[]} onPausedChange={onPausedChange} />,
    );
    const pause = q(container, 'pauseTrigger');
    fireEvent.click(pause);
    expect(onPausedChange).toHaveBeenLastCalledWith(true);
    expect(pause.hasAttribute('data-paused')).toBe(true);
    expect(q(container, 'pauseLabel').textContent).toBe('Resume');
    expect(q(container, 'status').textContent).toBe('Paused');
    rerender(<EventLog entries={[entry('a', -1000)]} onPausedChange={onPausedChange} />);
    wait(1500);
    expect(ids(container)).toEqual([]);
    expect(q(container, 'status').textContent).toBe('Paused · 1 new');
    expect(q(container, 'newLabel').textContent).toBe('1 new event · Show');
    // Show ends the user's pause too.
    fireEvent.click(q(container, 'newTrigger'));
    expect(onPausedChange).toHaveBeenLastCalledWith(false);
    expect(ids(container)).toEqual(['a']);
    expect(q(container, 'pauseLabel').textContent).toBe('Pause updates');
  });

  it('follows a controlled paused prop without calling onPausedChange', () => {
    const onPausedChange = vi.fn();
    const { container, rerender } = render(
      <EventLog paused entries={[]} onPausedChange={onPausedChange} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.hasAttribute('data-paused')).toBe(true);
    expect(q(container, 'pauseLabel').textContent).toBe('Resume');
    rerender(<EventLog paused={false} entries={[]} onPausedChange={onPausedChange} />);
    expect(root.hasAttribute('data-paused')).toBe(false);
    expect(q(container, 'pauseLabel').textContent).toBe('Pause updates');
    expect(onPausedChange).not.toHaveBeenCalled();
  });

  it('keeps a controlled paused prop when the parent declines the change', () => {
    const onPausedChange = vi.fn();
    const { container, rerender } = render(
      <EventLog paused={false} entries={[]} onPausedChange={onPausedChange} />,
    );
    fireEvent.click(q(container, 'pauseTrigger'));
    expect(onPausedChange).toHaveBeenLastCalledWith(true);
    // The parent leaves paused at false, so the log keeps running.
    expect(q(container, 'pauseTrigger').hasAttribute('data-paused')).toBe(false);
    expect(q(container, 'pauseLabel').textContent).toBe('Pause updates');
    rerender(
      <EventLog paused={false} entries={[entry('a', -1000)]} onPausedChange={onPausedChange} />,
    );
    wait(1500);
    expect(ids(container)).toEqual(['a']);
  });

  it('pauses when the parent accepts a controlled change', () => {
    function Parent() {
      const [paused, setPaused] = useState(false);
      return <EventLog paused={paused} entries={[]} onPausedChange={setPaused} />;
    }
    const { container } = render(<Parent />);
    fireEvent.click(q(container, 'pauseTrigger'));
    expect(q(container, 'pauseTrigger').hasAttribute('data-paused')).toBe(true);
    expect(q(container, 'pauseLabel').textContent).toBe('Resume');
    fireEvent.click(q(container, 'pauseTrigger'));
    expect(q(container, 'pauseTrigger').hasAttribute('data-paused')).toBe(false);
  });

  it('starts paused with defaultPaused', () => {
    const { container } = render(<EventLog defaultPaused entries={[]} />);
    expect(q(container, 'pauseTrigger').hasAttribute('data-paused')).toBe(true);
    expect(q(container, 'status').textContent).toBe('Paused');
  });

  it('translates its strings, plural forms included, and lets strings override them', () => {
    const { container, rerender } = render(
      <TranslationProvider
        locale="fr"
        messages={{
          'Pause updates': 'Suspendre',
          'Paused · {count} new': 'En pause · {count} nouveaux',
          '{count} new event · Show|{count} new events · Show':
            '{count} nouvel événement · Afficher|{count} nouveaux événements · Afficher',
        }}
      >
        <EventLog entries={[]} />
      </TranslationProvider>,
    );
    expect(q(container, 'pauseLabel').textContent).toBe('Suspendre');
    fireEvent.click(q(container, 'pauseTrigger'));
    rerender(
      <TranslationProvider
        locale="fr"
        messages={{
          'Pause updates': 'Suspendre',
          'Paused · {count} new': 'En pause · {count} nouveaux',
          '{count} new event · Show|{count} new events · Show':
            '{count} nouvel événement · Afficher|{count} nouveaux événements · Afficher',
        }}
      >
        <EventLog entries={[entry('a', -2000), entry('b', -1000)]} />
      </TranslationProvider>,
    );
    wait(1500);
    expect(q(container, 'status').textContent).toBe('En pause · 2 nouveaux');
    expect(q(container, 'newLabel').textContent).toBe('2 nouveaux événements · Afficher');

    const own = render(<EventLog entries={[]} strings={{ waiting: 'Listening…' }} />);
    expect(q(own.container, 'status').textContent).toBe('Listening…');
  });
});
