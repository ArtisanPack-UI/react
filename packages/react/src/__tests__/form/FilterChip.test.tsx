import { createRef, useState } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  FILTER_CHIP_STRINGS,
  FilterChip,
  type FilterChipProps,
} from '../../components/form/FilterChip/FilterChip';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof FilterChipProps)[] = [
  'label',
  'value',
  'active',
  'maxValues',
  'clearable',
  'open',
  'defaultOpen',
  'placement',
  'portal',
  'icon',
  'size',
  'disabled',
  'strings',
  'classes',
];

const q = (part: string) =>
  document.querySelector<HTMLElement>(`[data-scope="filter-chip"][data-part="${part}"]`);

const rootEl = () => document.querySelector<HTMLElement>('.apui-filter-chip')!;
const panel = () => document.querySelector<HTMLElement>('.apui-popover')!;

const interact = (fire: () => void) =>
  act(async () => {
    fire();
  });

describe('FilterChip', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(FilterChip, 'FilterChip', {
      declared: { props: declaredProps, events: ['onOpenChange', 'onClear'] },
      // defaultOpen is the initial state of open, the strings only show with
      // a value or a clear button, and active only changes a chip whose value
      // doesn't already make it active; the tests below cover each.
      ignoreEffects: ['defaultOpen', 'strings', 'active'],
    });
  });

  it('renders a resting chip with the defaults', () => {
    const ref = createRef<HTMLDivElement>();
    render(<FilterChip ref={ref} label="Assignee" portal={false} className="extra" />);
    const root = rootEl();
    expect(ref.current).toBe(root);
    expect(root.className).toBe('apui-filter-chip extra');
    expect(root).toHaveAttribute('data-scope', 'filter-chip');
    expect(root).toHaveAttribute('data-part', 'root');
    expect(root).toHaveAttribute('data-size', 'md');
    expect(root).not.toHaveAttribute('data-active');
    expect(root).not.toHaveAttribute('data-disabled');
    const trigger = screen.getByRole('button', { name: 'Assignee' });
    expect(trigger).toBe(q('trigger'));
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('aria-controls', panel().id);
    expect(trigger).not.toHaveAttribute('data-active');
    expect(q('indicator')).toHaveAttribute('aria-hidden', 'true');
    for (const part of ['icon', 'separator', 'value', 'more', 'clear']) {
      expect(q(part), part).toBeNull();
    }
    expect(panel()).toHaveAttribute('hidden');
  });

  it('renders the icon, hidden from assistive technology', () => {
    render(<FilterChip label="Label" icon="tag" portal={false} />);
    expect(q('icon')).toHaveAttribute('aria-hidden', 'true');
  });

  it('summarises the value, counting values past maxValues', () => {
    render(<FilterChip label="Label" value={['Bug', 'Docs', 'Feature']} portal={false} />);
    expect(q('separator')!.textContent).toBe(':');
    expect(q('value')!.textContent).toBe('Bug, Docs');
    const more = q('more')!;
    expect(more.querySelector('[aria-hidden="true"]')!.textContent).toBe('+1');
    expect(more.querySelector('.apui-sr-only')!.textContent).toBe('and 1 more');
    expect(screen.getByRole('button', { name: 'Label: Bug, Docs and 1 more' })).toBe(q('trigger'));
    expect(rootEl()).toHaveAttribute('data-active', '');
    expect(q('trigger')).toHaveAttribute('data-active', '');
  });

  it('takes one string as the value', () => {
    render(<FilterChip label="Status" value="Open" portal={false} />);
    expect(q('value')!.textContent).toBe('Open');
    expect(q('more')).toBeNull();
  });

  it.each([
    [1, 'Bug', '+2'],
    [3, 'Bug, Docs, Feature', null],
  ])('spells out maxValues %s', (maxValues, shown, more) => {
    render(
      <FilterChip
        label="Label"
        value={['Bug', 'Docs', 'Feature']}
        maxValues={maxValues}
        portal={false}
      />,
    );
    expect(q('value')!.textContent).toBe(shown);
    expect(q('more')?.querySelector('[aria-hidden="true"]')?.textContent ?? null).toBe(more);
  });

  it('overrides active both ways', () => {
    const { rerender } = render(<FilterChip label="Has milestone" active portal={false} />);
    expect(rootEl()).toHaveAttribute('data-active', '');
    expect(q('separator')).toBeNull();
    expect(q('value')).toBeNull();
    expect(q('clear')).not.toBeNull();

    rerender(<FilterChip label="Sort" value={['Newest']} active={false} portal={false} />);
    expect(rootEl()).not.toHaveAttribute('data-active');
    expect(q('trigger')).not.toHaveAttribute('data-active');
    expect(q('value')!.textContent).toBe('Newest');
    expect(q('clear')).toBeNull();
  });

  it('shows a named clear button while active, and none with clearable off', () => {
    const { rerender } = render(<FilterChip label="Label" value={['Bug']} portal={false} />);
    const clear = screen.getByRole('button', { name: 'Clear Label filter' });
    expect(clear).toBe(q('clear'));
    expect(clear.parentElement).toBe(rootEl());
    expect(q('trigger')!.contains(clear)).toBe(false);

    rerender(<FilterChip label="Sort" value={['Newest']} clearable={false} portal={false} />);
    expect(q('clear')).toBeNull();
    expect(rootEl()).toHaveAttribute('data-active', '');
  });

  it('calls onClear and focuses the trigger', async () => {
    const onClear = vi.fn();
    function Harness() {
      const [values, setValues] = useState(['Bug', 'Docs']);
      return (
        <FilterChip
          label="Label"
          value={values}
          portal={false}
          onClear={() => {
            onClear();
            setValues([]);
          }}
        />
      );
    }
    render(<Harness />);
    const clear = q('clear')!;
    clear.focus();
    await interact(() => fireEvent.click(clear));
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(q('clear')).toBeNull();
    expect(rootEl()).not.toHaveAttribute('data-active');
    expect(document.activeElement).toBe(q('trigger'));
  });

  it('disables the trigger and the clear button', async () => {
    const onClear = vi.fn();
    render(<FilterChip label="Author" value={['Ann']} disabled onClear={onClear} portal={false} />);
    expect(rootEl()).toHaveAttribute('data-disabled', '');
    expect(q('trigger')).toBeDisabled();
    expect(q('clear')).toBeDisabled();
    await interact(() => fireEvent.click(q('clear')!));
    expect(onClear).not.toHaveBeenCalled();
  });

  it.each(['sm', 'md'] as const)('emits size %s', (size) => {
    render(<FilterChip label="Type" size={size} portal={false} />);
    expect(rootEl()).toHaveAttribute('data-size', size);
  });

  it('takes strings, keeping the defaults for keys left out', () => {
    render(
      <FilterChip
        label="Etiqueta"
        value={['Bug', 'Docs', 'Feature']}
        portal={false}
        strings={{ separator: ' –', moreAccessible: 'y {count} más', clear: 'Borrar {label}' }}
      />,
    );
    expect(q('separator')!.textContent).toBe(' –');
    expect(q('value')!.textContent).toBe('Bug, Docs');
    expect(q('more')!.querySelector('[aria-hidden="true"]')!.textContent).toBe('+1');
    expect(q('more')!.querySelector('.apui-sr-only')!.textContent).toBe('y 1 más');
    expect(q('clear')).toHaveAttribute('aria-label', 'Borrar Etiqueta');
  });

  it('translates the built-in strings', () => {
    render(
      <TranslationProvider
        locale="fr"
        messages={{
          ':': ' :',
          'and {count} more': 'et {count} de plus',
          'Clear {label} filter': 'Effacer le filtre {label}',
        }}
      >
        <FilterChip label="Étiquette" value={['Bug', 'Docs', 'Feature']} portal={false} />
      </TranslationProvider>,
    );
    expect(q('separator')!.textContent).toBe(' :');
    expect(q('more')!.querySelector('.apui-sr-only')!.textContent).toBe('et 1 de plus');
    expect(q('clear')).toHaveAttribute('aria-label', 'Effacer le filtre Étiquette');
  });

  it('exports the English defaults', () => {
    expect(FILTER_CHIP_STRINGS).toEqual({
      separator: ':',
      join: ', ',
      more: '+{count}',
      moreAccessible: 'and {count} more',
      clear: 'Clear {label} filter',
    });
  });

  it('names the panel by the label alone', () => {
    render(
      <FilterChip label="Label" value={['Bug']} open portal={false}>
        <button type="button">Bug</button>
      </FilterChip>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Label' });
    expect(dialog).toBe(panel());
    expect(dialog).toHaveAttribute('data-scope', 'popover');
    expect(dialog).toHaveAttribute('aria-labelledby', q('label')!.id);
    expect(dialog).not.toHaveAttribute('aria-modal');
    expect(dialog.querySelector('[data-scope="popover"][data-part="body"]')!.textContent).toBe(
      'Bug',
    );
  });

  it('emits placement on the panel', () => {
    render(<FilterChip label="Label" open placement="end" portal={false} />);
    expect(panel()).toHaveAttribute('data-placement', 'end');
  });

  it('portals the panel to the body by default', () => {
    const { container } = render(<FilterChip label="Label" />);
    expect(container.querySelector('.apui-popover')).toBeNull();
    expect(document.body.querySelector('.apui-popover')).not.toBeNull();
  });

  it('opens uncontrolled from the trigger, and closes on Escape back to the trigger', async () => {
    const onOpenChange = vi.fn();
    render(
      <FilterChip label="Label" portal={false} onOpenChange={onOpenChange}>
        <button type="button">Bug</button>
      </FilterChip>,
    );
    const trigger = q('trigger')!;
    trigger.focus();
    await interact(() => fireEvent.click(trigger));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const dialog = await screen.findByRole('dialog', { name: 'Label' });
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    await interact(() => fireEvent.keyDown(document.activeElement!, { key: 'Escape' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(panel()).toHaveAttribute('hidden');
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it('starts open with defaultOpen', () => {
    render(<FilterChip label="Label" defaultOpen portal={false} />);
    expect(q('trigger')).toHaveAttribute('aria-expanded', 'true');
    expect(panel()).not.toHaveAttribute('hidden');
  });

  it('follows a controlled open', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <FilterChip label="Label" open={false} onOpenChange={onOpenChange} portal={false} />,
    );
    expect(panel()).toHaveAttribute('hidden');
    rerender(<FilterChip label="Label" open onOpenChange={onOpenChange} portal={false} />);
    await waitFor(() => expect(q('trigger')).toHaveAttribute('aria-expanded', 'true'));
    expect(panel()).not.toHaveAttribute('hidden');
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('takes classes per part', () => {
    render(
      <FilterChip
        label="Label"
        icon="tag"
        value={['Bug', 'Docs', 'Feature']}
        portal={false}
        classes={{
          root: 'r',
          trigger: 't',
          icon: 'i',
          label: 'l',
          separator: 's',
          value: 'v',
          more: 'm',
          indicator: 'n',
          clear: 'c',
        }}
      />,
    );
    expect(rootEl().className).toBe('apui-filter-chip r');
    for (const [part, cls] of Object.entries({
      trigger: 't',
      icon: 'i',
      label: 'l',
      separator: 's',
      value: 'v',
      more: 'm',
      indicator: 'n',
      clear: 'c',
    })) {
      expect(q(part)!.className, part).toBe(cls);
    }
  });
  it('passes dir to the trigger and the panel, so logical placements follow it', () => {
    const { container } = render(
      <FilterChip label="Label" dir="rtl" placement="start" portal={false} defaultOpen>
        Panel
      </FilterChip>,
    );
    expect(container.querySelector('.apui-filter-chip')!.getAttribute('dir')).toBe('rtl');
    for (const selector of [
      '[data-scope="filter-chip"][data-part="trigger"]',
      '[data-scope="popover"][data-part="positioner"]',
      '[data-scope="popover"][data-part="content"]',
    ]) {
      expect(container.querySelector(selector)!.getAttribute('dir')).toBe('rtl');
    }
  });
});
