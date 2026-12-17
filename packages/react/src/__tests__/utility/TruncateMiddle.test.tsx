import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { truncateMiddleParts } from '@artisanpack-ui/behavior';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  TruncateMiddle,
  type TruncateMiddleProps,
} from '../../components/utility/TruncateMiddle/TruncateMiddle';

const declaredProps: (keyof TruncateMiddleProps)[] = [
  'value',
  'kind',
  'end',
  'tooltip',
  'placement',
  'delay',
  'classes',
];

const PATH = '/blog/2026/11/how-we-measure-engaged-time-without-cookies';

const part = (container: ParentNode, name: string) =>
  container.querySelector<HTMLElement>(`[data-scope="truncate-middle"][data-part="${name}"]`)!;

/**
 * jsdom has no layout. `cut` says whether the start part overflows: its
 * scrollWidth is wider than its clientWidth, which is all the controller reads.
 */
let cut = false;
const observers: ResizeObserverCallback[] = [];

class FakeResizeObserver {
  constructor(callback: ResizeObserverCallback) {
    observers.push(callback);
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

/** Changes the width, as a resize would, and lets the controller measure. */
function resize(next: boolean) {
  cut = next;
  act(() => {
    for (const callback of observers) callback([], {} as ResizeObserver);
    vi.runOnlyPendingTimers();
  });
}

const isStart = (element: Element) => element.getAttribute('data-part') === 'start';

describe('TruncateMiddle', () => {
  beforeEach(() => {
    cut = false;
    observers.length = 0;
    vi.useFakeTimers();
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    // Measure right away rather than on the next frame.
    vi.stubGlobal('requestAnimationFrame', undefined);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return isStart(this) && cut ? 200 : 100;
    });
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => 100);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('matches the design-system manifest', async () => {
    await expectReactParity(TruncateMiddle, 'TruncateMiddle', {
      declared: { props: declaredProps, events: ['onTruncatedChange'] },
      // Timing only: how long the pointer rests before the tooltip shows.
      ignoreEffects: ['delay'],
    });
  });

  it('renders the label, start, end and tooltip parts as text', () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(
      <TruncateMiddle
        ref={ref}
        value={PATH}
        className="extra"
        classes={{ root: 'r', label: 'l', start: 's', end: 'e', tooltip: 't' }}
      />,
    );
    const root = part(container, 'root');
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe('SPAN');
    expect(root.className).toBe('apui-truncate-middle r extra');
    expect(root.getAttribute('data-kind')).toBe('path');
    expect(root.getAttribute('dir')).toBe('ltr');

    const label = part(container, 'label');
    expect(label.className).toBe('apui-sr-only l');
    expect(label.textContent).toBe(PATH);
    expect(label.hasAttribute('aria-hidden')).toBe(false);

    const start = part(container, 'start');
    const end = part(container, 'end');
    expect(start.className).toBe('s');
    expect(end.className).toBe('e');
    expect(start.getAttribute('aria-hidden')).toBe('true');
    expect(end.getAttribute('aria-hidden')).toBe('true');
    expect(start.textContent).toBe('/blog/2026/11/how-we-measure-engaged-time');
    expect(end.textContent).toBe('-without-cookies');
    // Nothing between them: they're flex items, so whitespace would show.
    expect(start.nextSibling).toBe(end);

    const tooltip = part(container, 'tooltip');
    expect(tooltip.className).toBe('apui-tooltip t');
    expect(tooltip.getAttribute('aria-hidden')).toBe('true');
    expect(tooltip.hidden).toBe(true);
    expect(tooltip.textContent).toBe(PATH);
  });

  it('is named by the whole value exactly once', () => {
    const { container } = render(<TruncateMiddle value={PATH} />);
    const root = part(container, 'root');
    const readable = [...root.querySelectorAll('*')].filter(
      (element) => !element.closest('[aria-hidden="true"]') && element.childElementCount === 0,
    );
    expect(readable.map((element) => element.textContent)).toEqual([PATH]);
    expect(root.hasAttribute('aria-describedby')).toBe(false);
    expect(root.hasAttribute('title')).toBe(false);
  });

  it('renders markup in the value as text', () => {
    const value = '/search?q=<img src=x onerror=alert(1)>';
    const { container } = render(<TruncateMiddle value={value} />);
    expect(container.querySelector('img')).toBeNull();
    expect(part(container, 'label').textContent).toBe(value);
  });

  it.each([
    PATH,
    '/',
    '/pricing',
    'How we measure engaged time without cookies, and why it matters',
    '/a/👩‍👩‍👧‍👦👩‍👩‍👧‍👦/x👍🏽y/é́/👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦👩‍👩‍👧‍👦',
  ])('splits %s on whole graphemes, joining back to the value', (value) => {
    for (const end of [1, 4, 16]) {
      const { container, unmount } = render(<TruncateMiddle value={value} end={end} />);
      const start = part(container, 'start').textContent!;
      const kept = part(container, 'end').textContent!;
      expect(start + kept).toBe(value);
      const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
      const boundaries = [...segmenter.segment(value)].map((segment) => segment.index);
      expect([...boundaries, value.length]).toContain(start.length);
      unmount();
    }
  });

  it('keeps a short value whole, with an empty end', () => {
    const { container } = render(<TruncateMiddle value="/pricing" />);
    expect(part(container, 'start').textContent).toBe('/pricing');
    expect(part(container, 'end').textContent).toBe('');
  });

  it('keeps the last words of text and follows its direction', () => {
    const value = 'How we measure engaged time without cookies, and why it matters';
    const { container } = render(<TruncateMiddle kind="text" end={20} value={value} />);
    const root = part(container, 'root');
    expect(root.getAttribute('data-kind')).toBe('text');
    expect(root.getAttribute('dir')).toBe('auto');
    expect(part(container, 'end').textContent).toBe(
      truncateMiddleParts(value, { kind: 'text', end: 20 }).end,
    );
    expect(part(container, 'end').textContent).toBe('and why it matters');
  });

  it('keeps a path left to right inside a right-to-left page', () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <TruncateMiddle value={PATH} />
        <TruncateMiddle kind="text" value="كيف نقيس وقت التفاعل دون ملفات تعريف الارتباط" />
      </div>,
    );
    const [path, text] = container.querySelectorAll<HTMLElement>('[data-part="root"]');
    expect(path.getAttribute('dir')).toBe('ltr');
    expect(text.getAttribute('dir')).toBe('auto');
  });

  it('marks nothing as cut while the value fits', () => {
    const onTruncatedChange = vi.fn();
    const { container } = render(
      <TruncateMiddle value={PATH} onTruncatedChange={onTruncatedChange} />,
    );
    const root = part(container, 'root');
    expect(root.hasAttribute('data-truncated')).toBe(false);
    expect(root.hasAttribute('tabindex')).toBe(false);
    fireEvent.pointerEnter(root);
    act(() => {
      vi.advanceTimersByTime(1_000);
    });
    expect(part(container, 'tooltip').hidden).toBe(true);
    expect(onTruncatedChange).not.toHaveBeenCalled();
  });

  it('marks the cut, takes a tab stop and reports each change', () => {
    cut = true;
    const onTruncatedChange = vi.fn();
    const bubbled: boolean[] = [];
    const { container } = render(
      <div
        ref={(element) =>
          element?.addEventListener('truncated-change', (event) =>
            bubbled.push((event as CustomEvent<{ truncated: boolean }>).detail.truncated),
          )
        }
      >
        <TruncateMiddle value={PATH} onTruncatedChange={onTruncatedChange} />
      </div>,
    );
    const root = part(container, 'root');
    expect(root.hasAttribute('data-truncated')).toBe(true);
    expect(root.getAttribute('tabindex')).toBe('0');
    expect(onTruncatedChange).toHaveBeenLastCalledWith(true);

    resize(false);
    expect(root.hasAttribute('data-truncated')).toBe(false);
    expect(root.hasAttribute('tabindex')).toBe(false);
    expect(onTruncatedChange).toHaveBeenLastCalledWith(false);

    resize(true);
    expect(root.hasAttribute('data-truncated')).toBe(true);
    expect(onTruncatedChange.mock.calls).toEqual([[true], [false], [true]]);
    // The first measure that finds it cut reports too.
    expect(bubbled).toEqual([true, false, true]);
  });

  it('shows the whole value on hover after the delay, and hides it on Escape', () => {
    cut = true;
    const { container } = render(<TruncateMiddle value={PATH} delay={200} />);
    const root = part(container, 'root');
    const tooltip = part(container, 'tooltip');
    fireEvent.pointerEnter(root);
    act(() => {
      vi.advanceTimersByTime(199);
    });
    expect(tooltip.hidden).toBe(true);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(tooltip.hidden).toBe(false);
    expect(tooltip.textContent).toBe(PATH);
    expect(tooltip.getAttribute('aria-hidden')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(tooltip.hidden).toBe(true);
  });

  it('shows the tooltip at once on keyboard focus', () => {
    cut = true;
    const { container } = render(<TruncateMiddle value={PATH} />);
    const root = part(container, 'root');
    const matches = Element.prototype.matches;
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
      this: Element,
      selector: string,
    ) {
      return selector === ':focus-visible' ? true : matches.call(this, selector);
    });
    act(() => {
      root.focus();
    });
    expect(part(container, 'tooltip').hidden).toBe(false);
    act(() => {
      root.blur();
    });
    expect(part(container, 'tooltip').hidden).toBe(true);
  });

  it('takes no tab stop inside a link or button, whose focus shows the tooltip', () => {
    cut = true;
    const { container } = render(
      <>
        <a href="/pages">
          <TruncateMiddle value={PATH} />
        </a>
        <button type="button">
          <TruncateMiddle value={PATH} />
        </button>
      </>,
    );
    for (const root of container.querySelectorAll<HTMLElement>('[data-part="root"]')) {
      expect(root.hasAttribute('data-truncated')).toBe(true);
      expect(root.hasAttribute('tabindex')).toBe(false);
    }
  });

  it('has no tooltip and no tab stop with tooltip off', () => {
    cut = true;
    const { container } = render(<TruncateMiddle value={PATH} tooltip={false} />);
    const root = part(container, 'root');
    expect(root.hasAttribute('data-truncated')).toBe(true);
    expect(root.hasAttribute('tabindex')).toBe(false);
    expect(part(container, 'tooltip')).toBeNull();
  });

  it('places the tooltip', () => {
    const { container } = render(<TruncateMiddle value={PATH} placement="bottom" />);
    expect(part(container, 'tooltip').getAttribute('data-placement')).toBe('bottom');
  });

  it('renders on the server without measuring', () => {
    const html = renderToString(<TruncateMiddle value={PATH} />);
    expect(html).not.toContain('data-truncated');
    expect(html).not.toContain('tabindex');
    expect(html).toContain('data-part="label"');
  });
});
