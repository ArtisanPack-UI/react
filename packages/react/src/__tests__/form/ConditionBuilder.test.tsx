import { StrictMode, createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  sanitizeConditions,
  validateConditions,
  type Condition,
  type ConditionProperty,
} from '@artisanpack-ui/behavior';
import {
  ConditionBuilder,
  conditionBuilderStrings,
  type ConditionBuilderProps,
} from '../../components/form/ConditionBuilder/ConditionBuilder';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof ConditionBuilderProps)[] = [
  'value',
  'defaultValue',
  'properties',
  'min',
  'max',
  'label',
  'hint',
  'error',
  'errors',
  'size',
  'disabled',
  'name',
  'announce',
  'strings',
  'classes',
];

const many = Array.from({ length: 14 }, (_, index) => ({
  value: `c${index}`,
  label: `Country ${index}`,
}));

const properties: ConditionProperty[] = [
  {
    key: 'plan',
    label: 'Plan',
    type: 'enum',
    values: [
      { value: 'pro', label: 'Pro' },
      { value: 'team', label: 'Team' },
    ],
  },
  { key: 'seats', label: 'Seats', type: 'number' },
  { key: 'referrer', label: 'Referrer', type: 'url' },
  { key: 'coupon', label: 'Coupon' },
  { key: 'trial', label: 'Trial', type: 'boolean' },
  { key: 'country', label: 'Country', type: 'enum', values: many },
  { key: 'card_number', label: 'Card number', filterable: false },
];

const q = (container: HTMLElement, part: string) =>
  container.querySelector<HTMLElement>(`[data-scope="condition-builder"][data-part="${part}"]`);
const qa = (container: HTMLElement, part: string) =>
  Array.from(
    container.querySelectorAll<HTMLElement>(
      `[data-scope="condition-builder"][data-part="${part}"]`,
    ),
  );
const rootOf = (container: HTMLElement) =>
  container.querySelector<HTMLFieldSetElement>('.apui-condition-builder')!;
const rowsOf = (container: HTMLElement) => qa(container, 'row');
const valueField = (row: HTMLElement) =>
  row.querySelector<HTMLElement>('[data-scope="condition-builder"][data-part="value"]')!;
const firstControl = (row: HTMLElement) =>
  row.querySelector<HTMLElement>('[data-part="property"] select, [data-part="property"] input')!;

/** Clicks and lets the focus controller settle on the next render. */
async function click(element: HTMLElement) {
  await act(async () => {
    fireEvent.click(element);
  });
}

function Controlled(props: Partial<ConditionBuilderProps> & { initial: Condition[] }) {
  const { initial, ...rest } = props;
  const [conditions, setConditions] = useState<Condition[]>(initial);
  return (
    <ConditionBuilder
      properties={properties}
      {...rest}
      value={conditions}
      onValueChange={(next) => {
        setConditions(next);
        rest.onValueChange?.(next);
      }}
    />
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ConditionBuilder', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(ConditionBuilder, 'ConditionBuilder', {
      declared: { props: declaredProps, events: ['onValueChange'] },
      // defaultValue seeds the rows the same way value shows them; min pads
      // rows, max swaps Add for the limit, errors show under a row, name adds
      // hidden inputs, announce speaks on change and strings replaces text
      // that only shows in some states: each is tested below.
      ignoreEffects: ['defaultValue', 'min', 'max', 'errors', 'name', 'announce', 'strings'],
    });
  });

  it('renders a fieldset with its legend, rows, Add and the defaults', () => {
    const ref = createRef<HTMLFieldSetElement>();
    const { container } = render(
      <ConditionBuilder
        ref={ref}
        properties={properties}
        defaultValue={[{ id: 'c1', property: 'plan', operator: 'is', value: 'pro' }]}
        className="extra"
        classes={{ row: 'r', list: 'l' }}
      />,
    );
    const root = rootOf(container);
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe('FIELDSET');
    expect(root.className).toBe('apui-condition-builder extra');
    expect(root.getAttribute('data-size')).toBe('sm');
    expect(root.hasAttribute('data-disabled')).toBe(false);
    expect(q(container, 'label')!.tagName).toBe('LEGEND');
    expect(q(container, 'label')!.textContent).toBe('Conditions');
    expect(screen.getByRole('group', { name: 'Conditions' })).toBe(root);
    expect(q(container, 'list')!.className).toBe('l');
    const [row] = rowsOf(container);
    expect(row!.className).toBe('r');
    expect(row!.getAttribute('data-id')).toBe('c1');
    expect(screen.getByRole('group', { name: 'Condition 1' })).toBe(row);
    expect(q(container, 'add')!.textContent).toContain('Add condition');
    expect(q(container, 'remove')!.getAttribute('aria-label')).toBe(
      'Remove condition 1: Plan is Pro',
    );
    for (const part of ['limit', 'hint', 'error', 'rowError'])
      expect(q(container, part)).toBeNull();
  });

  it('offers only filterable properties and labels every control on every row', () => {
    render(
      <ConditionBuilder
        properties={properties}
        defaultValue={[
          { id: 'a', property: 'plan', operator: 'is', value: 'pro' },
          { id: 'b', property: 'seats', operator: 'gt', value: '3' },
        ]}
      />,
    );
    const first = screen.getByRole('group', { name: 'Condition 1' });
    const second = screen.getByRole('group', { name: 'Condition 2' });
    const select = within(first).getByRole('combobox', { name: 'Property' });
    const labels = within(select)
      .getAllByRole('option')
      .map((option) => option.textContent);
    expect(labels).toEqual(['Plan', 'Seats', 'Referrer', 'Coupon', 'Trial', 'Country']);
    // The narrow layout shows every row's labels, so every row keeps them.
    for (const row of [first, second]) {
      expect(within(row).getByRole('combobox', { name: 'Property' })).toBeTruthy();
      expect(within(row).getByRole('combobox', { name: 'Condition' })).toBeTruthy();
      expect(qa(row, 'fieldLabel').map((label) => label.textContent)).toEqual([
        'Property',
        'Condition',
        'Value',
      ]);
    }
  });

  it('follows the property type for operators and the value control', () => {
    const { container } = render(
      <ConditionBuilder
        properties={properties}
        defaultValue={[
          { id: 'enum', property: 'plan', operator: 'is', value: 'pro' },
          { id: 'number', property: 'seats', operator: 'gt', value: '3' },
          { id: 'url', property: 'referrer', operator: 'contains', value: 'x' },
          { id: 'text', property: 'coupon', operator: 'is', value: 'a' },
          { id: 'bool', property: 'trial', operator: 'is', value: 'true' },
          { id: 'long', property: 'country', operator: 'is', value: 'c3' },
        ]}
      />,
    );
    const [enumRow, numberRow, urlRow, textRow, boolRow, longRow] = rowsOf(container);
    const operatorsOf = (row: HTMLElement) =>
      Array.from(row.querySelectorAll('[data-part="operator"] option')).map(
        (option) => option.textContent,
      );
    expect(operatorsOf(enumRow!)).toEqual(['is', 'is not']);
    expect(operatorsOf(numberRow!)).toEqual([
      'equals',
      'does not equal',
      'is greater than',
      'is at least',
      'is less than',
      'is at most',
    ]);
    expect(operatorsOf(textRow!)).toEqual([
      'is',
      'is not',
      'contains',
      'does not contain',
      'starts with',
    ]);
    expect(operatorsOf(boolRow!)).toEqual(['is']);

    expect(valueField(enumRow!).querySelector('select')!.value).toBe('pro');
    const number = valueField(numberRow!).querySelector('input')!;
    expect(number.type).toBe('number');
    const url = valueField(urlRow!).querySelector('input')!;
    expect(url.type).toBe('text');
    expect(url.getAttribute('inputmode')).toBe('url');
    expect(url.getAttribute('dir')).toBe('ltr');
    expect(valueField(textRow!).querySelector('input')!.type).toBe('text');
    const yesNo = Array.from(valueField(boolRow!).querySelectorAll('option')).map(
      (option) => option.textContent,
    );
    expect(yesNo).toEqual(['Yes', 'No']);
    const long = valueField(longRow!);
    expect(long.querySelector('.apui-combobox')).not.toBeNull();
    expect(within(longRow!).getByRole('combobox', { name: 'Value' })).toBe(
      long.querySelector('input'),
    );
  });

  it('resets the operator and value when the property changes', () => {
    const onValueChange = vi.fn();
    render(
      <Controlled
        initial={[{ id: 'c1', property: 'plan', operator: 'is', value: 'pro' }]}
        onValueChange={onValueChange}
      />,
    );
    const row = screen.getByRole('group', { name: 'Condition 1' });
    fireEvent.change(within(row).getByRole('combobox', { name: 'Property' }), {
      target: { value: 'seats' },
    });
    expect(onValueChange).toHaveBeenLastCalledWith([
      { id: 'c1', property: 'seats', operator: 'eq', value: '' },
    ]);
    fireEvent.change(within(row).getByRole('spinbutton', { name: 'Value' }), {
      target: { value: '12' },
    });
    expect(onValueChange).toHaveBeenLastCalledWith([
      { id: 'c1', property: 'seats', operator: 'eq', value: '12' },
    ]);
  });

  it('adds a row, focuses its property and announces it once', async () => {
    const announced: string[] = [];
    const listener = (event: Event) =>
      announced.push((event as CustomEvent<{ message: string }>).detail.message);
    document.addEventListener('announce', listener);
    const onValueChange = vi.fn();
    const { container } = render(<Controlled initial={[]} onValueChange={onValueChange} />);
    expect(rowsOf(container)).toHaveLength(0);
    expect(announced).toEqual([]);

    await click(q(container, 'add')!);
    const rows = rowsOf(container);
    expect(rows).toHaveLength(1);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0]![0]).toEqual([
      expect.objectContaining({ property: 'plan', operator: 'is', value: '' }),
    ]);
    expect(document.activeElement).toBe(firstControl(rows[0]!));
    expect(announced).toEqual(['Condition added.']);
    document.removeEventListener('announce', listener);
  });

  it('after a removal focuses the next row, else Add, and announces each once', async () => {
    const announced: string[] = [];
    const listener = (event: Event) =>
      announced.push((event as CustomEvent<{ message: string }>).detail.message);
    document.addEventListener('announce', listener);
    const { container } = render(
      <Controlled
        initial={[
          { id: 'a', property: 'plan', operator: 'is', value: 'pro' },
          { id: 'b', property: 'seats', operator: 'gt', value: '3' },
          { id: 'c', property: 'coupon', operator: 'is', value: 'x' },
        ]}
        max={3}
      />,
    );
    expect(q(container, 'add')).toBeNull();

    // A middle row: the next row takes focus.
    let rows = rowsOf(container);
    await click(rows[1]!.querySelector<HTMLElement>('[data-part="remove"]')!);
    rows = rowsOf(container);
    expect(rows.map((row) => row.dataset.id)).toEqual(['a', 'c']);
    expect(document.activeElement).toBe(firstControl(rows[1]!));

    // The last row: Add (shown again under max) takes focus.
    await click(rows[1]!.querySelector<HTMLElement>('[data-part="remove"]')!);
    rows = rowsOf(container);
    expect(rows.map((row) => row.dataset.id)).toEqual(['a']);
    expect(document.activeElement).toBe(q(container, 'add'));
    expect(announced).toEqual(['Condition removed.', 'Condition removed.']);
    document.removeEventListener('announce', listener);
  });

  it('after a removal focuses the previous row while Add is disabled', async () => {
    function AddDisabled() {
      const [conditions, setConditions] = useState<Condition[]>([
        { id: 'a', property: 'plan', operator: 'is', value: 'pro' },
        { id: 'b', property: 'coupon', operator: 'is', value: 'x' },
      ]);
      return (
        <ConditionBuilder
          properties={properties}
          value={conditions}
          onValueChange={setConditions}
          classes={{ add: 'add' }}
        />
      );
    }
    const { container } = render(<AddDisabled />);
    // An app may take Add out of use (a pending save); the controller then skips it.
    const add = q(container, 'add')! as HTMLButtonElement;
    add.setAttribute('aria-disabled', 'true');
    const rows = rowsOf(container);
    await click(rows[1]!.querySelector<HTMLElement>('[data-part="remove"]')!);
    expect(rowsOf(container)).toHaveLength(1);
    expect(document.activeElement).toBe(firstControl(rowsOf(container)[0]!));
  });

  it('starts with min rows and hides remove at min', () => {
    const { container } = render(<ConditionBuilder properties={properties} min={2} />);
    expect(rowsOf(container)).toHaveLength(2);
    expect(q(container, 'remove')).toBeNull();
  });

  it.each([
    ['{count}', 'Up to {count} rules.', 'Up to 3 rules.'],
    ['{max}', 'Up to {max} rules.', 'Up to 3 rules.'],
    ['both', '{count} of {max} rules used.', '3 of 3 rules used.'],
  ])('fills %s in a custom limit', (_name, limit, expected) => {
    const { container } = render(
      <ConditionBuilder
        properties={properties}
        max={3}
        strings={{ limit }}
        defaultValue={Array.from({ length: 3 }, (_, index) => ({
          id: `r${index}`,
          property: 'coupon',
          operator: 'is',
          value: 'x',
        }))}
      />,
    );
    expect(q(container, 'limit')!.textContent).toBe(expected);
  });

  it('fills {count} in a custom limitOne', () => {
    const { container } = render(
      <ConditionBuilder
        properties={properties}
        max={1}
        strings={{ limitOne: 'Just {count} rule.' }}
        defaultValue={[{ id: 'r0', property: 'coupon', operator: 'is', value: 'x' }]}
      />,
    );
    expect(q(container, 'limit')!.textContent).toBe('Just 1 rule.');
  });

  it('replaces Add with the limit text at max', async () => {
    const { container, rerender } = render(<ConditionBuilder properties={properties} max={1} />);
    await click(q(container, 'add')!);
    expect(rowsOf(container)).toHaveLength(1);
    expect(q(container, 'add')).toBeNull();
    expect(q(container, 'limit')!.textContent).toBe('Up to 1 condition.');
    rerender(
      <ConditionBuilder
        properties={properties}
        max={5}
        defaultValue={Array.from({ length: 5 }, (_, index) => ({
          id: `r${index}`,
          property: 'coupon',
          operator: 'is',
          value: 'x',
        }))}
        key="five"
      />,
    );
    expect(q(container, 'limit')!.textContent).toBe('Up to 5 conditions.');
  });

  it('does not announce when announce is false', async () => {
    const listener = vi.fn();
    document.addEventListener('announce', listener);
    const { container } = render(<ConditionBuilder properties={properties} announce={false} />);
    await click(q(container, 'add')!);
    expect(rowsOf(container)).toHaveLength(1);
    expect(listener).not.toHaveBeenCalled();
    document.removeEventListener('announce', listener);
  });

  it('shows per-row errors under the row, linked to the invalid controls', () => {
    const { container } = render(
      <ConditionBuilder
        properties={properties}
        defaultValue={[
          { id: 'c1', property: 'seats', operator: 'gt', value: 'ten' },
          { id: 'c2', property: 'coupon', operator: 'is', value: 'a' },
        ]}
        errors={{
          c1: { operator: 'Choose a condition this property takes.', value: 'Enter a number.' },
        }}
      />,
    );
    const [first, second] = rowsOf(container);
    const message = q(first!, 'rowError')!;
    expect(message.textContent).toBe('Choose a condition this property takes. Enter a number.');
    const operator = within(first!).getByRole('combobox', { name: 'Condition' });
    const value = within(first!).getByRole('spinbutton', { name: 'Value' });
    for (const control of [operator, value]) {
      expect(control.getAttribute('aria-invalid')).toBe('true');
      expect(control.getAttribute('aria-describedby')).toBe(message.id);
    }
    const property = within(first!).getByRole('combobox', { name: 'Property' });
    expect(property.hasAttribute('aria-invalid')).toBe(false);
    expect(q(second!, 'rowError')).toBeNull();
  });

  it("keeps a row's control ids when a row above it is removed", async () => {
    const { container } = render(
      <ConditionBuilder
        properties={properties}
        defaultValue={[
          { id: 'c1', property: 'plan', operator: 'is', value: 'pro' },
          { id: 'row 2_x', property: 'country', operator: 'is', value: 'c3' },
        ]}
      />,
    );
    const second = rowsOf(container)[1]!;
    const ids = Array.from(second.querySelectorAll('[id]')).map((element) => element.id);
    await click(q(rowsOf(container)[0]!, 'remove')!);
    const [only] = rowsOf(container);
    expect(only!.getAttribute('data-id')).toBe('row 2_x');
    expect(ids.every((id) => !/\s/.test(id))).toBe(true);
    expect(Array.from(only!.querySelectorAll('[id]')).map((element) => element.id)).toEqual(ids);
    const value = within(only!).getByRole('combobox', { name: 'Value' });
    expect(value.id).toBe(ids.find((id) => id.endsWith('-value-control')));
  });

  it('links a Combobox value control to its row error', () => {
    const { container } = render(
      <ConditionBuilder
        properties={properties}
        defaultValue={[{ id: 'c1', property: 'country', operator: 'is', value: '' }]}
        errors={{ c1: { value: 'Choose one of the listed values.' } }}
      />,
    );
    const [row] = rowsOf(container);
    const message = q(row!, 'rowError')!;
    const value = within(row!).getByRole('combobox', { name: 'Value' });
    expect(value.getAttribute('aria-invalid')).toBe('true');
    expect(value.getAttribute('aria-describedby')).toBe(message.id);
  });

  it("clears a field's error once it's edited", () => {
    const { container } = render(
      <Controlled
        initial={[{ id: 'c1', property: 'coupon', operator: 'is', value: '' }]}
        errors={{ c1: { value: 'Enter a value.' } }}
      />,
    );
    expect(q(container, 'rowError')!.textContent).toBe('Enter a value.');
    fireEvent.change(screen.getByRole('textbox', { name: 'Value' }), {
      target: { value: 'SPRING' },
    });
    expect(q(container, 'rowError')).toBeNull();
  });

  it('links the hint and the error to the fieldset', () => {
    const { container } = render(
      <ConditionBuilder
        properties={properties}
        hint="Only filterable properties."
        error="Add at least one condition."
        aria-describedby="extra"
      />,
    );
    const hint = q(container, 'hint')!;
    const error = q(container, 'error')!;
    expect(error.textContent).toBe('Add at least one condition.');
    expect(rootOf(container).getAttribute('aria-describedby')).toBe(`${hint.id} ${error.id} extra`);
  });

  it('shows strings.hint when no hint prop is passed, and the prop over it', () => {
    const { container, rerender } = render(
      <ConditionBuilder properties={properties} strings={{ hint: 'From strings.' }} />,
    );
    const hint = q(container, 'hint')!;
    expect(hint.textContent).toBe('From strings.');
    expect(rootOf(container).getAttribute('aria-describedby')).toBe(hint.id);
    rerender(
      <ConditionBuilder
        properties={properties}
        hint="From the prop."
        strings={{ hint: 'From strings.' }}
      />,
    );
    expect(q(container, 'hint')!.textContent).toBe('From the prop.');
  });

  it('shows no hint without the prop or strings.hint', () => {
    const { container } = render(<ConditionBuilder properties={properties} />);
    expect(q(container, 'hint')).toBeNull();
    expect(rootOf(container).hasAttribute('aria-describedby')).toBe(false);
  });

  it('disables every control', () => {
    const { container } = render(
      <ConditionBuilder
        properties={properties}
        disabled
        size="md"
        defaultValue={[{ id: 'c1', property: 'coupon', operator: 'is', value: 'a' }]}
      />,
    );
    const root = rootOf(container);
    expect(root.hasAttribute('data-disabled')).toBe(true);
    expect(root.getAttribute('data-size')).toBe('md');
    for (const control of root.querySelectorAll('select, input:not([type="hidden"]), button')) {
      expect((control as HTMLInputElement).disabled).toBe(true);
    }
    expect(root.querySelector('.apui-select')!.getAttribute('data-size')).toBe('md');
  });

  it('submits the rows in hidden inputs under name', () => {
    const { container } = render(
      <ConditionBuilder
        properties={properties}
        name="goal[conditions]"
        defaultValue={[{ id: 'c1', property: 'plan', operator: 'is', value: 'pro' }]}
      />,
    );
    const hidden = Array.from(container.querySelectorAll<HTMLInputElement>('input[type="hidden"]'));
    expect(hidden.map((input) => [input.name, input.value])).toEqual([
      ['goal[conditions][0][property]', 'plan'],
      ['goal[conditions][0][operator]', 'is'],
      ['goal[conditions][0][value]', 'pro'],
    ]);
  });

  it('gives a controlled value without ids its ids', () => {
    const onValueChange = vi.fn();
    render(
      <ConditionBuilder
        properties={properties}
        value={[{ property: 'plan', operator: 'is', value: 'pro' } as Condition]}
        onValueChange={onValueChange}
      />,
    );
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0]![0][0]).toEqual(
      expect.objectContaining({ id: expect.any(String), property: 'plan', value: 'pro' }),
    );
  });

  it('replaces the built-in text with strings', () => {
    const { container } = render(
      <ConditionBuilder
        properties={properties}
        max={1}
        strings={{
          label: 'Rules',
          row: 'Rule {index}',
          property: 'Field',
          limit: 'At most {max} rules.',
          operators: { is: 'equals' },
        }}
        defaultValue={[{ id: 'c1', property: 'plan', operator: 'is', value: 'pro' }]}
      />,
    );
    expect(q(container, 'label')!.textContent).toBe('Rules');
    expect(screen.getByRole('group', { name: 'Rule 1' })).toBeTruthy();
    expect(screen.getByRole('combobox', { name: 'Field' })).toBeTruthy();
    expect(q(container, 'limit')!.textContent).toBe('At most 1 rules.');
    expect(container.querySelector('[data-part="operator"] option')!.textContent).toBe('equals');
    expect(q(container, 'remove')).not.toBeNull();
  });

  it('translates the built-in text through a TranslationProvider', () => {
    const { container } = render(
      <TranslationProvider
        locale="es"
        messages={{
          Conditions: 'Condiciones',
          'Condition {index}': 'Condición {index}',
          'Add condition': 'Añadir condición',
          is: 'es',
          'Up to {count} condition.|Up to {count} conditions.':
            'Hasta {count} condición.|Hasta {count} condiciones.',
        }}
      >
        <ConditionBuilder
          properties={properties}
          max={2}
          defaultValue={[{ id: 'c1', property: 'plan', operator: 'is', value: 'pro' }]}
        />
      </TranslationProvider>,
    );
    expect(q(container, 'label')!.textContent).toBe('Condiciones');
    expect(screen.getByRole('group', { name: 'Condición 1' })).toBeTruthy();
    expect(q(container, 'add')!.textContent).toContain('Añadir condición');
    expect(container.querySelector('[data-part="operator"] option')!.textContent).toBe('es');
  });

  it('keeps the fields in the row in RTL, with URLs left to right', () => {
    const { container } = render(
      <div dir="rtl">
        <ConditionBuilder
          properties={properties}
          defaultValue={[
            { id: 'c1', property: 'referrer', operator: 'is', value: 'https://a.test' },
          ]}
        />
      </div>,
    );
    const row = rowsOf(container)[0]!;
    expect(
      Array.from(row.children)
        .map((child) => child.getAttribute('data-part'))
        .filter(Boolean),
    ).toEqual(['property', 'operator', 'value', 'remove']);
    expect(valueField(row).querySelector('input')!.getAttribute('dir')).toBe('ltr');
  });

  it('exports every string through conditionBuilderStrings', () => {
    const strings = conditionBuilderStrings((key) => `«${key}»`);
    expect(strings.add).toBe('«Add condition»');
    expect(strings.operators.not_contains).toBe('«does not contain»');
  });
});

describe('ConditionBuilder conditions on the server', () => {
  it('sanitizes untrusted rows and validates them against the registry', () => {
    const untrusted: unknown = [
      { id: '__proto__', property: 'plan', operator: 'is', value: 'enterprise' },
      { id: 'ok', property: 'seats', operator: 'gt', value: 'ten' },
      { id: 'drop', property: 'card_number', operator: 'is', value: '4111' },
      { id: 'sql', property: 'coupon; DROP TABLE users', operator: 'is', value: 'x' },
      { id: 'op', property: 'coupon', operator: 'regex', value: 'a'.repeat(2000) },
      'not a row',
    ];
    const rows = sanitizeConditions(
      untrusted,
      properties.filter((p) => p.filterable !== false),
      {
        max: 10,
        maxLength: 200,
      },
    );
    expect(rows).toHaveLength(5);
    expect(rows[0]!.id).not.toBe('__proto__');
    expect(rows[2]!.property).toBe('');
    expect(rows[3]!.property).toBe('');
    expect(rows[4]!.operator).toBe('');
    expect(rows[4]!.value).toHaveLength(200);

    const errors = validateConditions(
      rows,
      properties.filter((p) => p.filterable !== false),
    );
    expect(Object.keys(errors)).toHaveLength(5);
    expect(errors[rows[0]!.id]).toEqual({ value: 'Choose one of the listed values.' });
    expect(errors.ok).toEqual({ value: 'Enter a number.' });
    expect(errors[rows[2]!.id]).toEqual({ property: 'Choose a property.' });
    expect(errors.op).toEqual({ operator: 'Choose a condition this property takes.' });
  });

  it('shows validation errors returned for the rows', () => {
    function Example() {
      const [conditions, setConditions] = useState<Condition[]>([
        { id: 'c1', property: 'seats', operator: 'gt', value: 'ten' },
      ]);
      const [errors, setErrors] = useState({});
      return (
        <>
          <ConditionBuilder
            value={conditions}
            onValueChange={setConditions}
            properties={properties}
            errors={errors}
          />
          <button
            type="button"
            onClick={() => setErrors(validateConditions(conditions, properties))}
          >
            Save
          </button>
        </>
      );
    }
    const { container } = render(<Example />);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(q(container, 'rowError')!.textContent).toBe('Enter a number.');
  });

  describe('review fixes', () => {
    it('keeps the translated plural when only limitOne is overridden', () => {
      const { container } = render(
        <TranslationProvider
          locale="de"
          messages={{
            'Up to {count} condition.|Up to {count} conditions.':
              'Bis zu {count} Bedingung.|Bis zu {count} Bedingungen.',
          }}
        >
          <ConditionBuilder
            properties={properties}
            max={2}
            strings={{ limitOne: 'Only one condition.' }}
            defaultValue={[
              { id: 'c1', property: 'plan', operator: 'is', value: 'pro' },
              { id: 'c2', property: 'seats', operator: 'gt', value: '3' },
            ]}
          />
        </TranslationProvider>,
      );
      expect(q(container, 'limit')!.textContent).toBe('Bis zu 2 Bedingungen.');
    });

    it('uses limitOne at a max of 1', () => {
      const { container } = render(
        <ConditionBuilder
          properties={properties}
          max={1}
          strings={{ limitOne: 'Only one condition.' }}
          defaultValue={[{ id: 'c1', property: 'plan', operator: 'is', value: 'pro' }]}
        />,
      );
      expect(q(container, 'limit')!.textContent).toBe('Only one condition.');
    });

    it('shows a property, operator or value the lists no longer offer as unchosen', () => {
      const { container } = render(
        <ConditionBuilder
          name="conditions"
          properties={properties}
          value={[
            { id: 'c1', property: 'gone', operator: 'is', value: 'x' },
            { id: 'c2', property: 'plan', operator: 'gt', value: 'enterprise' },
          ]}
          onValueChange={() => {}}
        />,
      );
      const [first, second] = rowsOf(container);
      expect(first!.querySelector<HTMLSelectElement>('[data-part="property"] select')!.value).toBe(
        '',
      );
      expect(second!.querySelector<HTMLSelectElement>('[data-part="operator"] select')!.value).toBe(
        '',
      );
      expect(valueField(second!).querySelector('select')!.value).toBe('');
      // The row's data is the app's: it's still what's submitted.
      expect(
        container.querySelector<HTMLInputElement>('input[name="conditions[0][property]"]')!.value,
      ).toBe('gone');
    });

    it('takes URL fragments and decimals in the value input', () => {
      const { container } = render(
        <ConditionBuilder
          properties={properties}
          defaultValue={[
            { id: 'url', property: 'referrer', operator: 'contains', value: 'example.com' },
            { id: 'number', property: 'seats', operator: 'gt', value: '1' },
          ]}
        />,
      );
      const [urlRow, numberRow] = rowsOf(container);
      const url = valueField(urlRow!).querySelector('input')!;
      expect(url.type).toBe('text');
      expect(url.getAttribute('inputmode')).toBe('url');
      expect(url.getAttribute('dir')).toBe('ltr');
      expect(url.checkValidity()).toBe(true);
      const number = valueField(numberRow!).querySelector('input')!;
      expect(number.type).toBe('number');
      expect(number.getAttribute('step')).toBe('any');
    });

    it('associates the hidden inputs with the form named by form', () => {
      const { container } = render(
        <>
          <form id="goal" />
          <ConditionBuilder
            form="goal"
            name="conditions"
            properties={properties}
            defaultValue={[{ id: 'c1', property: 'plan', operator: 'is', value: 'pro' }]}
          />
        </>,
      );
      const data = new FormData(container.querySelector<HTMLFormElement>('#goal')!);
      expect(data.get('conditions[0][property]')).toBe('plan');
      expect(data.get('conditions[0][value]')).toBe('pro');
    });

    it("doesn't submit a disabled builder's rows", () => {
      const { container } = render(
        <form>
          <ConditionBuilder
            disabled
            name="conditions"
            properties={properties}
            defaultValue={[{ id: 'c1', property: 'plan', operator: 'is', value: 'pro' }]}
          />
        </form>,
      );
      const data = new FormData(container.querySelector('form')!);
      expect([...data.keys()]).toEqual([]);
    });

    it('marks the fieldset invalid with its error, and keeps a caller aria-invalid otherwise', () => {
      const withError = render(
        <ConditionBuilder properties={properties} error="Add at least one condition." />,
      );
      expect(rootOf(withError.container).getAttribute('aria-invalid')).toBe('true');
      withError.unmount();
      const plain = render(<ConditionBuilder properties={properties} />);
      expect(rootOf(plain.container).hasAttribute('aria-invalid')).toBe(false);
      plain.unmount();
      const caller = render(<ConditionBuilder properties={properties} aria-invalid="true" />);
      expect(rootOf(caller.container).getAttribute('aria-invalid')).toBe('true');
    });

    it('shows identical errors again after a field was edited', () => {
      function Resubmit() {
        const [conditions, setConditions] = useState<Condition[]>([
          { id: 'c1', property: 'seats', operator: 'eq', value: '' },
        ]);
        const [errors, setErrors] = useState({});
        return (
          <>
            <ConditionBuilder
              value={conditions}
              onValueChange={setConditions}
              properties={properties}
              errors={errors}
            />
            <button
              type="button"
              onClick={() => setErrors(validateConditions(conditions, properties))}
            >
              Save
            </button>
          </>
        );
      }
      const { container } = render(<Resubmit />);
      const save = screen.getByRole('button', { name: 'Save' });
      fireEvent.click(save);
      expect(q(container, 'rowError')!.textContent).toBe('Enter a value.');
      const input = () => screen.getByRole('spinbutton', { name: 'Value' });
      fireEvent.change(input(), { target: { value: '3' } });
      expect(q(container, 'rowError')).toBeNull();
      fireEvent.change(input(), { target: { value: '' } });
      expect(q(container, 'rowError')).toBeNull();
      fireEvent.click(save);
      expect(q(container, 'rowError')!.textContent).toBe('Enter a value.');
      expect(input().getAttribute('aria-invalid')).toBe('true');
    });

    it("doesn't bring back an edited field's message from an inline errors literal", () => {
      function Inline() {
        const [conditions, setConditions] = useState<Condition[]>([
          { id: 'c1', property: 'coupon', operator: 'is', value: '' },
          { id: 'c2', property: 'seats', operator: 'eq', value: 'x' },
        ]);
        return (
          <ConditionBuilder
            value={conditions}
            onValueChange={setConditions}
            properties={properties}
            errors={{ c1: { value: 'Enter a value.' }, c2: { value: 'Enter a number.' } }}
          />
        );
      }
      const { container } = render(<Inline />);
      const [first, second] = rowsOf(container);
      expect(q(first!, 'rowError')!.textContent).toBe('Enter a value.');
      const firstInput = within(first!).getByRole('textbox', { name: 'Value' });
      fireEvent.change(firstInput, { target: { value: 'S' } });
      fireEvent.change(firstInput, { target: { value: 'SP' } });
      expect(q(first!, 'rowError')).toBeNull();
      expect(firstInput.hasAttribute('aria-invalid')).toBe(false);
      // The other row's message stays.
      expect(q(second!, 'rowError')!.textContent).toBe('Enter a number.');
      fireEvent.change(within(second!).getByRole('spinbutton', { name: 'Value' }), {
        target: { value: '4' },
      });
      expect(q(first!, 'rowError')).toBeNull();
      expect(q(second!, 'rowError')).toBeNull();
    });

    it('shows changed errors even in the render that carries an edit, and clears on undefined', () => {
      function Live() {
        const [conditions, setConditions] = useState<Condition[]>([
          { id: 'c1', property: 'seats', operator: 'eq', value: '' },
        ]);
        const [errors, setErrors] = useState<ReturnType<typeof validateConditions> | undefined>(
          () => validateConditions(conditions, properties),
        );
        return (
          <>
            <ConditionBuilder
              value={conditions}
              onValueChange={(next) => {
                setConditions(next);
                setErrors(validateConditions(next, properties));
              }}
              properties={properties}
              errors={errors}
            />
            <button type="button" onClick={() => setErrors(undefined)}>
              Clear
            </button>
          </>
        );
      }
      const { container } = render(<Live />);
      expect(q(container, 'rowError')!.textContent).toBe('Enter a value.');
      fireEvent.change(screen.getByRole('spinbutton', { name: 'Value' }), {
        target: { value: '3' },
      });
      expect(q(container, 'rowError')).toBeNull();
      fireEvent.change(screen.getByRole('spinbutton', { name: 'Value' }), {
        target: { value: '' },
      });
      expect(q(container, 'rowError')!.textContent).toBe('Enter a value.');
      fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
      expect(q(container, 'rowError')).toBeNull();
    });

    it('hydrates without a mismatch with min', async () => {
      const element = <ConditionBuilder properties={properties} min={1} name="conditions" />;
      const host = document.createElement('div');
      host.innerHTML = renderToString(element);
      document.body.append(host);
      const serverId = q(host, 'row')!.getAttribute('data-id');
      expect(serverId).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      const onRecoverableError = vi.fn();
      const root = await act(async () => hydrateRoot(host, element, { onRecoverableError }));
      expect(consoleError).not.toHaveBeenCalled();
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(q(host, 'row')!.getAttribute('data-id')).toBe(serverId);
      act(() => root.unmount());
      host.remove();
    });

    it('hydrates a controlled value without ids, then reports the ids once', async () => {
      const onValueChange = vi.fn();
      const value = [{ property: 'plan', operator: 'is', value: 'pro' } as Condition];
      const element = (
        <ConditionBuilder properties={properties} value={value} onValueChange={onValueChange} />
      );
      const host = document.createElement('div');
      host.innerHTML = renderToString(element);
      document.body.append(host);
      const serverId = q(host, 'row')!.getAttribute('data-id');
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      const root = await act(async () => hydrateRoot(host, element));
      expect(consoleError).not.toHaveBeenCalled();
      expect(q(host, 'row')!.getAttribute('data-id')).toBe(serverId);
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange.mock.calls[0]![0][0]).toEqual(
        expect.objectContaining({ id: serverId, property: 'plan' }),
      );
      act(() => root.unmount());
      host.remove();
    });

    it('renders grouped properties under twelve as a Select with optgroups', () => {
      const grouped: ConditionProperty[] = [
        { key: 'plan', label: 'Plan', group: 'Account' },
        { key: 'seats', label: 'Seats', type: 'number', group: 'Account' },
        { key: 'utm', label: 'UTM source', group: 'Traffic' },
      ];
      const { container } = render(
        <ConditionBuilder
          properties={grouped}
          defaultValue={[{ id: 'c1', property: 'plan', operator: 'is', value: '' }]}
        />,
      );
      const property = q(rowsOf(container)[0]!, 'property')!;
      expect(property.querySelector('[role="combobox"]:not(select)')).toBeNull();
      expect(
        Array.from(property.querySelectorAll('select optgroup')).map((group) =>
          group.getAttribute('label'),
        ),
      ).toEqual(['Account', 'Traffic']);
    });

    it("gives padded rows ids the stored rows don't already have when min rises", () => {
      const onValueChange = vi.fn();
      const { container, rerender } = render(
        <Controlled initial={[]} min={1} onValueChange={onValueChange} />,
      );
      expect(rowsOf(container)).toHaveLength(1);
      rerender(<Controlled initial={[]} min={2} onValueChange={onValueChange} />);
      const rows = rowsOf(container);
      expect(rows).toHaveLength(2);
      const ids = rows.map((row) => row.getAttribute('data-id'));
      expect(new Set(ids).size).toBe(2);
      fireEvent.change(valueField(rows[0]!).querySelector('select')!, {
        target: { value: 'team' },
      });
      const [first, second] = rowsOf(container);
      expect(valueField(first!).querySelector('select')!.value).toBe('team');
      expect(valueField(second!).querySelector('select')!.value).not.toBe('team');
      const last = onValueChange.mock.calls.at(-1)![0] as Condition[];
      expect(last.map((row) => row.value)).toEqual(['team', '']);
    });

    it("gives id-less rows ids the other rows don't already have", () => {
      const onValueChange = vi.fn();
      function Rows() {
        const [conditions, setConditions] = useState<Condition[] | null>(null);
        return (
          <ConditionBuilder
            properties={properties}
            value={
              conditions ?? ([{ property: 'coupon', operator: 'is', value: 'A' }] as Condition[])
            }
            onValueChange={(next) => {
              onValueChange(next);
              // Keep the seeded row and add another id-less one at index 0.
              if (conditions === null)
                setConditions([
                  { property: 'coupon', operator: 'is', value: 'B' } as Condition,
                  ...next,
                ]);
            }}
          />
        );
      }
      const { container } = render(<Rows />);
      const ids = rowsOf(container).map((row) => row.getAttribute('data-id'));
      expect(ids).toHaveLength(2);
      expect(new Set(ids).size).toBe(2);
    });

    it('shows identical errors again when Save clones the unchanged rows', () => {
      function CloneOnSave() {
        const [conditions, setConditions] = useState<Condition[]>([
          { id: 'c1', property: 'seats', operator: 'eq', value: '' },
        ]);
        const [errors, setErrors] = useState({});
        return (
          <>
            <ConditionBuilder
              value={conditions}
              onValueChange={setConditions}
              properties={properties}
              errors={errors}
            />
            <button
              type="button"
              onClick={() => {
                const copy = conditions.map((row) => ({ ...row }));
                setConditions(copy);
                setErrors(validateConditions(copy, properties));
              }}
            >
              Save
            </button>
          </>
        );
      }
      const { container } = render(
        <StrictMode>
          <CloneOnSave />
        </StrictMode>,
      );
      const save = screen.getByRole('button', { name: 'Save' });
      const input = () => screen.getByRole('spinbutton', { name: 'Value' });
      fireEvent.click(save);
      expect(q(container, 'rowError')!.textContent).toBe('Enter a value.');
      fireEvent.change(input(), { target: { value: '3' } });
      fireEvent.change(input(), { target: { value: '' } });
      expect(q(container, 'rowError')).toBeNull();
      fireEvent.click(save);
      expect(q(container, 'rowError')!.textContent).toBe('Enter a value.');
      expect(input().getAttribute('aria-invalid')).toBe('true');
    });

    it("keeps a callback ref's cleanup", () => {
      const cleanup = vi.fn();
      const callback = vi.fn((node: HTMLFieldSetElement | null) => (node ? cleanup : undefined));
      const { unmount } = render(<ConditionBuilder ref={callback} properties={properties} />);
      expect(callback).toHaveBeenCalledWith(expect.any(HTMLFieldSetElement));
      unmount();
      expect(cleanup).toHaveBeenCalledTimes(1);
      expect(callback).not.toHaveBeenCalledWith(null);
    });
  });
});
