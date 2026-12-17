import { createRef, StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANNOUNCE_EVENT } from '@artisanpack-ui/behavior';
import { resolveIcon } from '@artisanpack-ui/behavior/icons';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import { SaveStatus, type SaveStatusProps } from '../../components/feedback/SaveStatus/SaveStatus';
import { TranslationProvider } from '../../i18n/translator';
import ar from '../../../lang/ar.json';
import ja from '../../../lang/ja.json';
import zhCN from '../../../lang/zh_CN.json';

const declaredProps: (keyof SaveStatusProps)[] = [
  'status',
  'savedAt',
  'queued',
  'message',
  'size',
  'locale',
  'throttle',
  'strings',
  'classes',
];

const NOW = Date.UTC(2026, 11, 17, 15, 0, 0);

const part = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLElement>(`[data-scope="save-status"][data-part="${name}"]`)!;
const label = (container: HTMLElement) => part(container, 'label').textContent;
const icon = (container: HTMLElement) => part(container, 'icon').querySelector('svg')?.innerHTML;
/** A registered icon's body, serialized the way the DOM serializes the rendered one. */
const registered = (name: string) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.innerHTML = resolveIcon(name) ?? '';
  return svg.innerHTML;
};
const announcement = (container: HTMLElement) => part(container, 'announcer').textContent;

const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe('SaveStatus parity', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(SaveStatus, 'SaveStatus', {
      declared: { props: declaredProps, events: [] },
      // The time shows only after mount (so a server render hydrates), and the
      // static render the gate reads is the first one: savedAt, locale and
      // strings only change that later text (the gate's sample strings don't
      // name the fixture's state), and throttle only spaces announcements.
      // The tests below cover each.
      ignoreEffects: ['savedAt', 'locale', 'strings', 'throttle'],
    });
  });
});

describe('SaveStatus', () => {
  let announced: string[];
  let handled: boolean;
  const listen = (event: Event) => {
    announced.push((event as CustomEvent<{ message: string }>).detail.message);
    if (handled) event.preventDefault();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    announced = [];
    handled = false;
    window.addEventListener(ANNOUNCE_EVENT, listen);
  });

  afterEach(() => {
    window.removeEventListener(ANNOUNCE_EVENT, listen);
    vi.useRealTimers();
  });

  it('renders the root, icon, label and announcer with their attributes', () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(
      <SaveStatus
        ref={ref}
        id="note-status"
        className="extra"
        classes={{ root: 'r', icon: 'i', label: 'l', announcer: 'a' }}
      />,
    );
    const root = part(container, 'root');
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe('SPAN');
    expect(root.id).toBe('note-status');
    expect(root.className).toBe('apui-save-status r extra');
    expect(root.getAttribute('data-state')).toBe('idle');
    expect(root.getAttribute('data-size')).toBe('md');
    for (const name of ['data-saved-at', 'data-queued', 'data-message', 'role', 'aria-live']) {
      expect(root.hasAttribute(name)).toBe(false);
    }
    const iconPart = part(container, 'icon');
    expect(iconPart.tagName).toBe('SPAN');
    expect(iconPart.getAttribute('aria-hidden')).toBe('true');
    expect(iconPart.className).toBe('i');
    expect(part(container, 'label').className).toBe('l');
    const announcer = part(container, 'announcer');
    expect(announcer.getAttribute('role')).toBe('status');
    expect(announcer.className).toBe('apui-sr-only a');
    expect(announcer.textContent).toBe('');
  });

  it.each([
    ['idle', 'cloud-check', 'All changes saved'],
    ['saving', 'loader-circle', 'Saving…'],
    ['saved', 'check', 'Saved'],
    ['offline', 'cloud-off', 'Offline'],
    ['error', 'circle-alert', "Couldn't save"],
    ['conflict', 'triangle-alert', 'Changed elsewhere'],
  ] as const)('shows %s with the %s icon and "%s"', (status, name, text) => {
    const { container } = render(<SaveStatus status={status} />);
    expect(part(container, 'root').getAttribute('data-state')).toBe(status);
    expect(icon(container)).toBe(registered(name));
    expect(label(container)).toBe(text);
  });

  it('reads an unknown status as idle', () => {
    const { container } = render(<SaveStatus status={'nope' as never} />);
    expect(part(container, 'root').getAttribute('data-state')).toBe('idle');
    expect(label(container)).toBe('All changes saved');
  });

  it('shows the relative time only after mount', () => {
    const savedAt = new Date(NOW - 2 * 60_000);
    const html = renderToString(<SaveStatus status="saved" savedAt={savedAt} locale="en" />);
    expect(html).toContain('>Saved<');
    expect(html).not.toContain('ago');
    const { container } = render(<SaveStatus status="saved" savedAt={savedAt} locale="en" />);
    expect(label(container)).toBe('Saved 2 minutes ago');
    expect(part(container, 'root').getAttribute('data-saved-at')).toBe(savedAt.toISOString());
  });

  it('reads a save under 45 seconds as just now and keeps the time current', () => {
    const { container } = render(<SaveStatus status="saved" savedAt={NOW - 5_000} locale="en" />);
    expect(label(container)).toBe('Saved just now');
    wait(60_000);
    expect(label(container)).toBe('Saved 1 minute ago');
  });

  it('takes savedAt as an ISO string or epoch milliseconds', () => {
    const iso = new Date(NOW - 3 * 60 * 60_000).toISOString();
    const first = render(<SaveStatus status="saved" savedAt={iso} locale="en" />);
    expect(label(first.container)).toBe('Saved 3 hours ago');
    expect(part(first.container, 'root').getAttribute('data-saved-at')).toBe(iso);
    first.unmount();
    const second = render(<SaveStatus status="saved" savedAt={NOW - 3 * 60_000} locale="en" />);
    expect(label(second.container)).toBe('Saved 3 minutes ago');
  });

  it('leaves out data-saved-at for an invalid time', () => {
    const { container } = render(<SaveStatus status="saved" savedAt="not a date" />);
    expect(part(container, 'root').hasAttribute('data-saved-at')).toBe(false);
    expect(label(container)).toBe('Saved');
  });

  it.each([
    [1, 'Offline · 1 change waiting'],
    [3, 'Offline · 3 changes waiting'],
    [1200, 'Offline · 1,200 changes waiting'],
  ])('counts %s queued changes', (queued, text) => {
    const { container } = render(<SaveStatus status="offline" queued={queued} locale="en" />);
    expect(label(container)).toBe(text);
    expect(part(container, 'root').getAttribute('data-queued')).toBe(String(queued));
  });

  it('picks the plural form by the locale', () => {
    const { container } = render(
      <SaveStatus
        status="offline"
        queued={2}
        locale="ar"
        strings={{ queuedTwo: 'two waiting', queued: '{count} waiting' }}
      />,
    );
    expect(label(container)).toBe('two waiting');
  });

  it('leaves out data-queued without changes waiting', () => {
    const { container } = render(<SaveStatus status="offline" queued={0} />);
    expect(part(container, 'root').hasAttribute('data-queued')).toBe(false);
    expect(label(container)).toBe('Offline');
  });

  it('replaces the text with message', () => {
    const { container } = render(<SaveStatus status="error" message="Signed out." />);
    expect(label(container)).toBe('Signed out.');
    expect(part(container, 'root').getAttribute('data-message')).toBe('Signed out.');
  });

  it('emits size', () => {
    const { container } = render(<SaveStatus size="sm" />);
    expect(part(container, 'root').getAttribute('data-size')).toBe('sm');
  });

  it('takes replacement strings, keeping the defaults it leaves out', () => {
    const { container, rerender } = render(
      <SaveStatus status="saving" strings={{ saving: 'Busy' }} />,
    );
    expect(label(container)).toBe('Busy');
    rerender(<SaveStatus status="error" strings={{ saving: 'Busy' }} />);
    expect(label(container)).toBe("Couldn't save");
  });

  it('translates its defaults through the TranslationProvider', () => {
    const { container } = render(
      <TranslationProvider locale="de" messages={{ 'Saving…': 'Wird gespeichert…' }}>
        <SaveStatus status="saving" />
      </TranslationProvider>,
    );
    expect(label(container)).toBe('Wird gespeichert…');
  });

  it.each([
    [0, 'غير متصل'],
    [1, 'غير متصل · تغيير واحد في الانتظار'],
    [2, 'غير متصل · تغييران في الانتظار'],
    [3, 'غير متصل · {count} تغييرات في الانتظار'],
    [11, 'غير متصل · {count} تغييرًا في الانتظار'],
    [100, 'غير متصل · {count} تغيير في الانتظار'],
  ])('picks the Arabic catalogue form for %s waiting', (queued, form) => {
    // The digits follow the runtime's Arabic number format (ICU versions differ).
    const text = form.replace('{count}', new Intl.NumberFormat('ar').format(queued));
    const { container } = render(
      <TranslationProvider locale="ar" messages={ar}>
        <SaveStatus status="offline" queued={queued} />
      </TranslationProvider>,
    );
    expect(label(container)).toBe(text);
  });

  it('picks the untranslated English form by English rules, whatever the number locale', () => {
    const { container, rerender } = render(<SaveStatus status="offline" queued={3} locale="ja" />);
    expect(label(container)).toBe('Offline · 3 changes waiting');
    rerender(<SaveStatus status="offline" queued={1} locale="ar" />);
    expect(label(container)).toBe(
      `Offline · ${new Intl.NumberFormat('ar').format(1)} change waiting`,
    );
  });

  it('picks a translated form by the catalogue language, not the number locale', () => {
    const { container } = render(
      <TranslationProvider locale="ar" messages={ar}>
        <SaveStatus status="offline" queued={1} locale="en" />
      </TranslationProvider>,
    );
    expect(label(container)).toBe('غير متصل · تغيير واحد في الانتظار');
  });

  it('uses the one form a language without plurals has', () => {
    const { container } = render(
      <TranslationProvider locale="ja" messages={ja}>
        <SaveStatus status="offline" queued={1} />
      </TranslationProvider>,
    );
    expect(label(container)).toBe('オフライン · 1 件の変更が待機中');
  });

  it.each([
    ['ja', ja, '保存しました（たった今）'],
    ['zh_CN', zhCN, '已保存（刚刚）'],
  ] as const)('reads "Saved just now" naturally in %s', (locale, messages, text) => {
    const { container } = render(
      <TranslationProvider locale={locale} messages={messages}>
        <SaveStatus status="saved" savedAt={NOW - 10_000} />
      </TranslationProvider>,
    );
    expect(label(container)).toBe(text);
  });

  describe('announcements', () => {
    it("doesn't announce the state it renders with", () => {
      const { container } = render(<SaveStatus status="saved" throttle={0} />);
      wait(3_000);
      expect(announced).toEqual([]);
      expect(announcement(container)).toBe('');
    });

    it('says "Saved" once across saves, never saving', () => {
      const { container, rerender } = render(<SaveStatus status="idle" throttle={0} />);
      rerender(<SaveStatus status="saving" throttle={0} />);
      wait(10);
      expect(announced).toEqual([]);
      rerender(<SaveStatus status="saved" throttle={0} />);
      wait(10);
      expect(announced).toEqual(['Saved']);
      expect(announcement(container)).toBe('Saved');
      rerender(<SaveStatus status="saving" throttle={0} />);
      wait(10);
      rerender(<SaveStatus status="saved" throttle={0} />);
      wait(10);
      expect(announced).toEqual(['Saved']);
    });

    it('announces without the count and again after an error', () => {
      const { rerender } = render(<SaveStatus status="saved" throttle={0} />);
      rerender(<SaveStatus status="offline" queued={3} throttle={0} />);
      wait(10);
      rerender(<SaveStatus status="error" throttle={0} />);
      wait(10);
      rerender(<SaveStatus status="saved" throttle={0} />);
      wait(10);
      expect(announced).toEqual(['Offline', "Couldn't save", 'Saved']);
    });

    it('leaves the fallback region empty when the page Announcer hears it', () => {
      handled = true;
      const { container, rerender } = render(<SaveStatus status="saving" throttle={0} />);
      rerender(<SaveStatus status="error" throttle={0} />);
      wait(10);
      expect(announced).toEqual(["Couldn't save"]);
      expect(announcement(container)).toBe('');
    });

    it('empties the fallback region after 5 seconds', () => {
      const { container, rerender } = render(<SaveStatus status="saving" throttle={0} />);
      rerender(<SaveStatus status="error" throttle={0} />);
      wait(10);
      expect(announcement(container)).toBe("Couldn't save");
      wait(5_000);
      expect(announcement(container)).toBe('');
    });

    it('keeps announcements throttle ms apart, the newer replacing a waiting one', () => {
      const { rerender } = render(<SaveStatus status="saving" throttle={2_000} />);
      rerender(<SaveStatus status="error" throttle={2_000} />);
      wait(10);
      rerender(<SaveStatus status="offline" throttle={2_000} />);
      wait(10);
      rerender(<SaveStatus status="conflict" throttle={2_000} />);
      wait(10);
      expect(announced).toEqual(["Couldn't save"]);
      wait(2_000);
      expect(announced).toEqual(["Couldn't save", 'Changed elsewhere']);
    });

    it('announces the message in place of the state text', () => {
      const { rerender } = render(<SaveStatus status="saving" throttle={0} />);
      rerender(<SaveStatus status="error" message="Signed out." throttle={0} />);
      wait(10);
      expect(announced).toEqual(['Signed out.']);
    });

    it('stops its timers on unmount', () => {
      const { rerender, unmount } = render(<SaveStatus status="saving" throttle={2_000} />);
      rerender(<SaveStatus status="error" throttle={2_000} />);
      wait(10);
      rerender(<SaveStatus status="conflict" throttle={2_000} />);
      unmount();
      wait(5_000);
      expect(announced).toEqual(["Couldn't save"]);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('announces once under StrictMode', () => {
      const { rerender } = render(
        <StrictMode>
          <SaveStatus status="saving" throttle={0} />
        </StrictMode>,
      );
      rerender(
        <StrictMode>
          <SaveStatus status="saved" throttle={0} />
        </StrictMode>,
      );
      wait(10);
      expect(announced).toEqual(['Saved']);
    });
  });
});
