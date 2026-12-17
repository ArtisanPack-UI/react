import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import { LockedField, type LockedFieldProps } from '../../components/form/LockedField/LockedField';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof LockedFieldProps)[] = [
  'label',
  'value',
  'source',
  'file',
  'reason',
  'badge',
  'size',
  'badgeLabel',
  'reasonLabel',
  'reasonWithFileLabel',
  'classes',
];

const part = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLElement>(`[data-scope="locked-field"][data-part="${name}"]`);

/** The reason's children in order: text nodes as strings, code as `<code>…`. */
const reasonPieces = (container: HTMLElement) =>
  [...part(container, 'reason')!.childNodes].map((node) =>
    node.nodeType === Node.TEXT_NODE ? node.textContent : `<code>${node.textContent}`,
  );

describe('LockedField parity', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(LockedField, 'LockedField', {
      declared: { props: declaredProps, events: [] },
      // The fixture's base render has a key but no file, so only the key-only
      // reason shows; the tests below cover the reason with a file.
      ignoreEffects: ['reasonWithFileLabel'],
    });
  });
});

describe('LockedField', () => {
  it('renders the label, the box and the reason naming the file and key', () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <LockedField
        ref={ref}
        className="extra"
        label="Tenant resolver"
        value="Domain"
        file="config/analytics.php"
        source="analytics.tenancy.resolver"
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toBe('apui-locked-field extra');
    expect(root.getAttribute('data-size')).toBe('md');
    const control = screen.getByLabelText('Tenant resolver') as HTMLInputElement;
    expect(ref.current).toBe(control);
    expect(control.getAttribute('data-part')).toBe('control');
    expect(control.value).toBe('Domain');
    expect(part(container, 'icon')!.getAttribute('aria-hidden')).toBe('true');
    expect(part(container, 'badge')!.textContent).toBe('Set in config');
    expect(part(container, 'badge')!.querySelector('svg')!.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(part(container, 'reason')!.textContent).toBe(
      "Fixed in config/analytics.php (analytics.tenancy.resolver), so it can't be changed here.",
    );
    const sources = container.querySelectorAll('code[data-part="source"]');
    expect(sources).toHaveLength(2);
    sources.forEach((code) => expect(code.getAttribute('dir')).toBe('ltr'));
  });

  it('is focusable and read-only, never disabled', () => {
    render(<LockedField label="Tenant resolver" value="Domain" source="a.b" />);
    const control = screen.getByLabelText('Tenant resolver') as HTMLInputElement;
    expect(control.readOnly).toBe(true);
    expect(control.disabled).toBe(false);
    expect(control.type).toBe('text');
    expect(control.tabIndex).toBe(0);
    control.focus();
    expect(document.activeElement).toBe(control);
  });

  it('stays focusable even when an untyped caller passes disabled', () => {
    const props = { disabled: true } as unknown as Partial<LockedFieldProps>;
    render(<LockedField {...props} label="Tenant resolver" value="Domain" source="a.b" />);
    const control = screen.getByLabelText('Tenant resolver') as HTMLInputElement;
    expect(control.disabled).toBe(false);
    control.focus();
    expect(document.activeElement).toBe(control);
  });

  it('is never submitted, even when given a name', () => {
    const props = { name: 'resolver' } as unknown as Partial<LockedFieldProps>;
    const { container } = render(
      <form>
        <LockedField {...props} label="Tenant resolver" value="Domain" source="a.b" />
      </form>,
    );
    const control = screen.getByLabelText('Tenant resolver');
    expect(control.hasAttribute('name')).toBe(false);
    const data = new FormData(container.querySelector('form')!);
    expect([...data.keys()]).toEqual([]);
  });

  it('is described by the badge and the reason, then any caller ids', () => {
    const { container } = render(
      <LockedField
        id="resolver"
        aria-describedby="extra-help"
        data-testid="ctl"
        label="Tenant resolver"
        value="Domain"
        source="analytics.tenancy.resolver"
      />,
    );
    const control = screen.getByTestId('ctl');
    expect(control.id).toBe('resolver');
    expect(control.getAttribute('aria-describedby')).toBe(
      'resolver-badge resolver-reason extra-help',
    );
    expect(part(container, 'badge')!.id).toBe('resolver-badge');
    expect(part(container, 'reason')!.id).toBe('resolver-reason');
    expect(screen.getByLabelText('Tenant resolver')).toHaveAccessibleDescription(
      "Set in config Fixed by analytics.tenancy.resolver, so it can't be changed here.",
    );
  });

  it('leaves the badge and the reason out when there is neither', () => {
    const { container } = render(
      <LockedField label="Time zone" value="America/Chicago" badge={false} size="sm" />,
    );
    expect(part(container, 'badge')).toBeNull();
    expect(part(container, 'reason')).toBeNull();
    expect(part(container, 'root')!.getAttribute('data-size')).toBe('sm');
    expect(screen.getByLabelText('Time zone').hasAttribute('aria-describedby')).toBe(false);
  });

  it('uses a custom reason in place of the built one', () => {
    const { container } = render(
      <LockedField
        label="Global Privacy Control"
        value="Always honored"
        source="ignored.key"
        badge={false}
        reason={<>Analytics always honors it, so it can&apos;t be turned off.</>}
      />,
    );
    expect(part(container, 'reason')!.textContent).toBe(
      "Analytics always honors it, so it can't be turned off.",
    );
    expect(part(container, 'source')).toBeNull();
    expect(
      screen.getByLabelText('Global Privacy Control').getAttribute('aria-describedby'),
    ).toMatch(/-reason$/);
  });

  it('renders the value, file and key as text, never markup', () => {
    const { container } = render(
      <LockedField
        label="Danger"
        value="<b>bold</b>"
        file="<img src=x onerror=alert(1)>"
        source="<script>x</script>"
      />,
    );
    expect(container.querySelector('b, img, script')).toBeNull();
    expect((screen.getByLabelText('Danger') as HTMLInputElement).value).toBe('<b>bold</b>');
    expect(reasonPieces(container)).toEqual([
      'Fixed in ',
      '<code><img src=x onerror=alert(1)>',
      ' (',
      '<code><script>x</script>',
      "), so it can't be changed here.",
    ]);
  });

  it('follows the order a translation puts the segments in, with code left to right in RTL', () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <TranslationProvider
          locale="ar"
          messages={{
            'Set in config': 'مضبوط في الإعدادات',
            "Fixed in {file} ({source}), so it can't be changed here.":
              'المفتاح {source} في {file} يحدده، لذا لا يمكن تغييره هنا.',
          }}
        >
          <LockedField
            label="محلل المستأجر"
            value="النطاق"
            file="config/analytics.php"
            source="analytics.tenancy.resolver"
          />
        </TranslationProvider>
      </div>,
    );
    expect(part(container, 'badge')!.textContent).toBe('مضبوط في الإعدادات');
    expect(reasonPieces(container)).toEqual([
      'المفتاح ',
      '<code>analytics.tenancy.resolver',
      ' في ',
      '<code>config/analytics.php',
      ' يحدده، لذا لا يمكن تغييره هنا.',
    ]);
    container
      .querySelectorAll('code[data-part="source"]')
      .forEach((code) => expect(code.getAttribute('dir')).toBe('ltr'));
  });

  it('lets props override the built-in labels', () => {
    const { container } = render(
      <LockedField
        label="Retention"
        value="13 months"
        source="analytics.retention.events"
        badgeLabel="Fixed"
        reasonLabel="{source} sets this."
        classes={{
          box: 'b',
          reason: 'r',
          source: 's',
          control: 'c',
          label: 'l',
          badge: 'g',
          icon: 'i',
        }}
      />,
    );
    expect(part(container, 'badge')!.textContent).toBe('Fixed');
    expect(reasonPieces(container)).toEqual(['<code>analytics.retention.events', ' sets this.']);
    expect(part(container, 'box')!.className).toBe('b');
    expect(part(container, 'reason')!.className).toBe('r');
    expect(part(container, 'source')!.className).toBe('s');
    expect(part(container, 'control')!.className).toBe('c');
    expect(part(container, 'label')!.className).toBe('l');
    expect(part(container, 'badge')!.className).toBe('g');
    expect(part(container, 'icon')!.className).toBe('i');
  });
});
