import { createRef } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  RestrictedValue,
  type RestrictedValueProps,
} from '../../components/feedback/RestrictedValue/RestrictedValue';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof RestrictedValueProps)[] = ['text', 'variant', 'classes'];

const part = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLElement>(`[data-scope="restricted-value"][data-part="${name}"]`);

describe('RestrictedValue parity', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(RestrictedValue, 'RestrictedValue', {
      declared: { props: declaredProps, events: [] },
      // The fixture renders its text as the default slot, which replaces
      // `text`; the tests below cover the prop.
      ignoreEffects: ['text'],
    });
  });
});

describe('RestrictedValue', () => {
  it('renders an inline pill with the default text and a hidden lock', () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<RestrictedValue ref={ref} className="extra" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('SPAN');
    expect(ref.current).toBe(root);
    expect(root.className).toBe('apui-restricted-value extra');
    expect(root.getAttribute('data-variant')).toBe('inline');
    expect(part(container, 'text')!.textContent).toBe("Hidden. You don't have access to this.");
    const icon = part(container, 'icon')!;
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.querySelector('svg')).not.toBeNull();
  });

  it('renders a notice as a paragraph, and children replace the text', () => {
    const { container } = render(
      <RestrictedValue variant="notice" text="ignored" classes={{ text: 't', icon: 'i' }}>
        Names and emails are hidden.
      </RestrictedValue>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('P');
    expect(root.getAttribute('data-variant')).toBe('notice');
    expect(part(container, 'text')!.textContent).toBe('Names and emails are hidden.');
    expect(part(container, 'text')!.className).toBe('t');
    expect(part(container, 'icon')!.className).toBe('i');
  });

  it('uses the text prop over the default, and translates the default', () => {
    const { container, rerender } = render(<RestrictedValue text="Needs an ability" />);
    expect(part(container, 'text')!.textContent).toBe('Needs an ability');
    rerender(
      <TranslationProvider
        locale="es"
        messages={{ "Hidden. You don't have access to this.": 'Oculto. No tienes acceso.' }}
      >
        <RestrictedValue />
      </TranslationProvider>,
    );
    expect(part(container, 'text')!.textContent).toBe('Oculto. No tienes acceso.');
  });

  it('renders no hidden value, and is neither focusable nor a live region', () => {
    const { container } = render(<RestrictedValue variant="notice" />);
    const root = container.firstElementChild as HTMLElement;
    // Only the scope markers, the class and the variant: nothing about a value.
    const attributes = [...root.attributes].map((attribute) => attribute.name).sort();
    expect(attributes).toEqual(['class', 'data-part', 'data-scope', 'data-variant']);
    expect(
      container.querySelector('[tabindex], [title], [aria-live], [role], input, button, a'),
    ).toBeNull();
    root.focus();
    expect(document.activeElement).not.toBe(root);
  });
});
