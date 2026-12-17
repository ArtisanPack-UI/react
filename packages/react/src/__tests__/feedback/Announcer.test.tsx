import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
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
  'portal',
];

// The regions are portalled to the end of the body.
const polite = () => document.querySelector('[data-part="polite"]')!.textContent;
const assertive = () => document.querySelector('[data-part="assertive"]')!.textContent;

const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe('Announcer parity', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(Announcer, 'Announcer', {
      declared: { props: declaredProps, events: [] },
      ignoreDeclared: ['announceRef', 'portal'],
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
    // Portalled out of the app's container, marked so a modal's aria-hidden skips it.
    expect(container.childElementCount).toBe(0);
    const root = document.body.lastElementChild!;
    expect(root.hasAttribute('data-live-announcer')).toBe(true);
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
    render(<Announcer clearAfter={0} />);
    const button = document.createElement('button');
    document.body.append(button);
    act(() => {
      announceFrom(button, 'Filter added: Country is United States.');
      announceFrom(button, 'Report updating.');
      announceFrom(button, 'Report updating.');
    });
    expect(polite()).toBe('');
    await wait(150);
    expect(polite()).toBe('Filter added: Country is United States. Report updating.');
    button.remove();
  });

  it('honours delay and clears after clearAfter', async () => {
    render(<Announcer delay={400} clearAfter={1000} />);
    act(() => {
      announceFrom(document.body, 'Report updated.');
    });
    await wait(300);
    expect(polite()).toBe('');
    await wait(100);
    expect(polite()).toBe('Report updated.');
    await wait(1000);
    expect(polite()).toBe('');
  });

  it('reads a repeated message again, emptying the region first', async () => {
    render(<Announcer clearAfter={0} />);
    act(() => {
      announceFrom(document.body, 'Link copied.');
    });
    await wait(150);
    expect(polite()).toBe('Link copied.');
    act(() => {
      announceFrom(document.body, 'Link copied.');
    });
    await wait(150);
    expect(polite()).toBe('');
    await wait(100);
    expect(polite()).toBe('Link copied.');
  });

  it('sends assertive messages to the assertive region only', async () => {
    render(<Announcer clearAfter={0} />);
    act(() => {
      announceFrom(document.body, "Realtime can't update.", 'assertive');
      announceFrom(document.body, 'Report updated.');
    });
    await wait(150);
    expect(assertive()).toBe("Realtime can't update.");
    expect(polite()).toBe('Report updated.');
  });

  it('keeps throttled utterances apart and reads what waited together', async () => {
    render(<Announcer throttle={1000} clearAfter={0} />);
    act(() => {
      announceFrom(document.body, 'One.');
    });
    await wait(150);
    expect(polite()).toBe('One.');
    act(() => {
      announceFrom(document.body, 'Two.');
    });
    await wait(150);
    act(() => {
      announceFrom(document.body, 'Three.');
    });
    await wait(300);
    expect(polite()).toBe('One.');
    await wait(600);
    expect(polite()).toBe('Two. Three.');
  });

  it('never empties a region on a re-render mid-sentence', async () => {
    const { rerender } = render(<Announcer clearAfter={0} />);
    act(() => {
      announceFrom(document.body, 'Report updated.');
    });
    await wait(150);
    expect(polite()).toBe('Report updated.');
    rerender(<Announcer clearAfter={0} classes={{ polite: 'changed' }} className="x" />);
    rerender(<Announcer clearAfter={5000} />);
    expect(polite()).toBe('Report updated.');
    // The re-render's options apply to the next utterance without reattaching.
    act(() => {
      announceFrom(document.body, 'Filter removed.');
    });
    await wait(150);
    expect(polite()).toBe('Filter removed.');
    await wait(5000);
    expect(polite()).toBe('');
  });

  it('speaks only through announceRef with listen="none"', async () => {
    const announceRef = createRef<AnnounceFunction>();
    const ref = createRef<HTMLDivElement>();
    render(<Announcer ref={ref} listen="none" clearAfter={0} announceRef={announceRef} />);
    expect(ref.current?.className).toBe('apui-announcer');
    act(() => {
      announceFrom(document.body, 'Ignored.');
    });
    await wait(150);
    expect(polite()).toBe('');
    act(() => {
      announceRef.current!('Heard.');
      announceRef.current!('Failed.', 'assertive');
    });
    await wait(150);
    expect(polite()).toBe('Heard.');
    expect(assertive()).toBe('Failed.');
  });

  it('keeps what announceRef says before the controller attaches', async () => {
    // A callback ref runs during commit, before the effect that attaches the controller.
    render(<Announcer clearAfter={0} announceRef={(announce) => announce?.('Ready.')} />);
    await wait(150);
    expect(polite()).toBe('Ready.');
  });

  it('renders in place on the server, and with portal off', () => {
    const html = renderToString(<Announcer />);
    expect(html).toContain('class="apui-announcer"');
    expect(html).toContain('data-live-announcer=""');
    const { container } = render(<Announcer portal={false} />);
    expect(container.firstElementChild?.className).toBe('apui-announcer');
  });

  it('moves out of the hydrated markup and still speaks', async () => {
    const host = document.createElement('div');
    host.innerHTML = renderToString(<Announcer clearAfter={0} />);
    document.body.append(host);
    const root = await act(async () => hydrateRoot(host, <Announcer clearAfter={0} />));
    expect(host.querySelector('.apui-announcer')).toBeNull();
    act(() => {
      announceFrom(host, 'Hydrated.');
    });
    await wait(150);
    expect(polite()).toBe('Hydrated.');
    act(() => root.unmount());
    host.remove();
  });

  it('stops listening once unmounted', async () => {
    const { unmount } = render(<Announcer />);
    const root = document.querySelector('.apui-announcer')!;
    unmount();
    act(() => {
      announceFrom(window, 'After unmount.');
    });
    await wait(150);
    expect(root.textContent).toBe('');
  });
});
