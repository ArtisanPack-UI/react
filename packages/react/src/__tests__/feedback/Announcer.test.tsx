import { createRef } from 'react';
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { announceFrom } from '@artisanpack-ui/behavior';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  Announcer,
  type AnnounceFunction,
  type AnnouncerProps,
} from '../../components/feedback/Announcer/Announcer';

const declaredProps: (keyof AnnouncerProps)[] = [
  'delay',
  'throttle',
  'clearAfter',
  'listen',
  'classes',
  'announceRef',
];

const polite = (container: Element) => container.querySelector('[data-part="polite"]')!.textContent;
const assertive = (container: Element) =>
  container.querySelector('[data-part="assertive"]')!.textContent;

const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe('Announcer parity', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(Announcer, 'Announcer', {
      declared: { props: declaredProps, events: [] },
      ignoreDeclared: ['announceRef'],
      // Timing only: nothing shows in the markup.
      ignoreEffects: ['delay', 'throttle', 'clearAfter'],
    });
  });
});

describe('Announcer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders both regions empty, with their roles', () => {
    const { container } = render(<Announcer classes={{ polite: 'p', assertive: 'a' }} />);
    const root = container.firstElementChild!;
    expect(root.className).toBe('apui-announcer');
    expect(root.getAttribute('data-scope')).toBe('announcer');
    expect(root.getAttribute('data-part')).toBe('root');
    const politeRegion = root.querySelector('[data-part="polite"]')!;
    expect(politeRegion.getAttribute('role')).toBe('status');
    expect(politeRegion.getAttribute('aria-live')).toBe('polite');
    expect(politeRegion.getAttribute('aria-atomic')).toBe('true');
    expect(politeRegion.className).toBe('p');
    const assertiveRegion = root.querySelector('[data-part="assertive"]')!;
    expect(assertiveRegion.getAttribute('aria-live')).toBe('assertive');
    expect(assertiveRegion.getAttribute('aria-atomic')).toBe('true');
    expect(assertiveRegion.hasAttribute('role')).toBe(false);
    expect(root.textContent).toBe('');
  });

  it('reads messages that arrive together as one sentence, each once', async () => {
    const { container } = render(<Announcer clearAfter={0} />);
    const button = document.createElement('button');
    document.body.append(button);
    act(() => {
      announceFrom(button, 'Filter added: Country is United States.');
      announceFrom(button, 'Report updating.');
      announceFrom(button, 'Report updating.');
    });
    expect(polite(container)).toBe('');
    await wait(150);
    expect(polite(container)).toBe('Filter added: Country is United States. Report updating.');
    button.remove();
  });

  it('honours delay and clears after clearAfter', async () => {
    const { container } = render(<Announcer delay={400} clearAfter={1000} />);
    act(() => {
      announceFrom(document.body, 'Report updated.');
    });
    await wait(300);
    expect(polite(container)).toBe('');
    await wait(100);
    expect(polite(container)).toBe('Report updated.');
    await wait(1000);
    expect(polite(container)).toBe('');
  });

  it('reads a repeated message again, emptying the region first', async () => {
    const { container } = render(<Announcer clearAfter={0} />);
    act(() => {
      announceFrom(document.body, 'Link copied.');
    });
    await wait(150);
    expect(polite(container)).toBe('Link copied.');
    act(() => {
      announceFrom(document.body, 'Link copied.');
    });
    await wait(150);
    expect(polite(container)).toBe('');
    await wait(100);
    expect(polite(container)).toBe('Link copied.');
  });

  it('sends assertive messages to the assertive region only', async () => {
    const { container } = render(<Announcer clearAfter={0} />);
    act(() => {
      announceFrom(document.body, "Realtime can't update.", 'assertive');
      announceFrom(document.body, 'Report updated.');
    });
    await wait(150);
    expect(assertive(container)).toBe("Realtime can't update.");
    expect(polite(container)).toBe('Report updated.');
  });

  it('keeps throttled utterances apart and reads what waited together', async () => {
    const { container } = render(<Announcer throttle={1000} clearAfter={0} />);
    act(() => {
      announceFrom(document.body, 'One.');
    });
    await wait(150);
    expect(polite(container)).toBe('One.');
    act(() => {
      announceFrom(document.body, 'Two.');
    });
    await wait(150);
    act(() => {
      announceFrom(document.body, 'Three.');
    });
    await wait(300);
    expect(polite(container)).toBe('One.');
    await wait(600);
    expect(polite(container)).toBe('Two. Three.');
  });

  it('never empties a region on a re-render mid-sentence', async () => {
    const { container, rerender } = render(<Announcer clearAfter={0} />);
    act(() => {
      announceFrom(document.body, 'Report updated.');
    });
    await wait(150);
    expect(polite(container)).toBe('Report updated.');
    rerender(<Announcer clearAfter={0} classes={{ polite: 'changed' }} className="x" />);
    rerender(<Announcer clearAfter={5000} />);
    expect(polite(container)).toBe('Report updated.');
    // The re-render's options apply to the next utterance without reattaching.
    act(() => {
      announceFrom(document.body, 'Filter removed.');
    });
    await wait(150);
    expect(polite(container)).toBe('Filter removed.');
    await wait(5000);
    expect(polite(container)).toBe('');
  });

  it('speaks only through announceRef with listen="none"', async () => {
    const announceRef = createRef<AnnounceFunction>();
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <Announcer ref={ref} listen="none" clearAfter={0} announceRef={announceRef} />,
    );
    expect(ref.current?.className).toBe('apui-announcer');
    act(() => {
      announceFrom(document.body, 'Ignored.');
    });
    await wait(150);
    expect(polite(container)).toBe('');
    act(() => {
      announceRef.current!('Heard.');
      announceRef.current!('Failed.', 'assertive');
    });
    await wait(150);
    expect(polite(container)).toBe('Heard.');
    expect(assertive(container)).toBe('Failed.');
  });

  it('stops listening once unmounted', async () => {
    const { container, unmount } = render(<Announcer />);
    const root = container.firstElementChild!;
    unmount();
    act(() => {
      announceFrom(window, 'After unmount.');
    });
    await wait(150);
    expect(root.textContent).toBe('');
  });
});
