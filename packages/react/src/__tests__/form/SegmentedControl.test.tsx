import { createRef, useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  SegmentedControl,
  type SegmentedControlProps,
} from '../../components/form/SegmentedControl/SegmentedControl';

const declaredProps: (keyof SegmentedControlProps)[] = [
  'options',
  'value',
  'defaultValue',
  'label',
  'hideLabel',
  'hint',
  'error',
  'invalid',
  'disabled',
  'required',
  'size',
  'fullWidth',
  'classes',
];
const declaredEvents: (keyof SegmentedControlProps)[] = ['onValueChange'];

const options = [
  { value: 'pinned', label: 'Pinned' },
  { value: 'daily', label: 'Daily' },
  { value: 'none', label: 'None' },
];

const part = (name: string) =>
  document.querySelector<HTMLElement>(`[data-scope="segmented-control"][data-part="${name}"]`)!;
const parts = (name: string) => [
  ...document.querySelectorAll<HTMLElement>(
    `[data-scope="segmented-control"][data-part="${name}"]`,
  ),
];

describe('SegmentedControl', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(SegmentedControl, 'SegmentedControl', {
      declared: { props: declaredProps, events: declaredEvents },
      // The fixture sets value, which wins over defaultValue; covered below.
      ignoreEffects: ['defaultValue'],
    });
  });

  it('renders the parts and names the radiogroup by its label', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <SegmentedControl
        ref={ref}
        id="visibility"
        className="extra"
        style={{ marginTop: 4 }}
        label="Show on dashboard"
        options={options}
      />,
    );
    const root = part('root');
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe('DIV');
    expect(root).toHaveClass('apui-segmented-control', 'extra');
    expect(root).toHaveAttribute('id', 'visibility');
    expect(root).toHaveStyle({ marginTop: '4px' });
    expect(root).toHaveAttribute('data-size', 'md');
    expect(root).not.toHaveAttribute('role');
    for (const flag of ['data-full-width', 'data-invalid', 'data-disabled']) {
      expect(root).not.toHaveAttribute(flag);
    }
    const group = screen.getByRole('radiogroup', { name: 'Show on dashboard' });
    expect(group).toBe(part('track'));
    expect(group).not.toHaveAttribute('aria-describedby');
    expect(group).not.toHaveAttribute('aria-invalid');
    expect(group).not.toHaveAttribute('aria-required');
    expect(part('label').tagName).toBe('SPAN');
    expect(part('label')).not.toHaveClass('apui-sr-only');
    expect(part('required')).toBeNull();
    expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('value'))).toEqual([
      'pinned',
      'daily',
      'none',
    ]);
    const item = parts('item')[0];
    expect(item.tagName).toBe('LABEL');
    expect([...item.children].map((child) => child.getAttribute('data-part'))).toEqual([
      'control',
      'item-text',
    ]);
  });

  it('takes string options as value and label', () => {
    render(<SegmentedControl label="Range" options={['7d', '28d']} />);
    expect(screen.getByRole('radio', { name: '7d' })).toHaveAttribute('value', '7d');
    expect(screen.getByRole('radio', { name: '28d' })).toBeInTheDocument();
  });

  it('falls back to the value for an option without a label', () => {
    render(<SegmentedControl label="Range" options={[{ value: 7 }]} />);
    expect(screen.getByRole('radio', { name: '7' })).toBeInTheDocument();
  });

  it('renders icons before the text, hidden and mirrored when directional', () => {
    render(
      <SegmentedControl
        label="Density"
        options={[
          { value: 'compact', label: 'Compact', icon: 'list' },
          { value: 'back', label: 'Back', icon: 'arrow-left' },
          { value: 'custom', label: 'Custom', icon: <b data-testid="custom-icon" /> },
        ]}
      />,
    );
    const icons = parts('icon');
    expect(icons).toHaveLength(3);
    for (const icon of icons) expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icons[0].querySelector('svg')).not.toBeNull();
    expect(icons[0]).not.toHaveAttribute('data-mirror');
    expect(icons[1]).toHaveAttribute('data-mirror');
    expect(icons[2]).toContainElement(screen.getByTestId('custom-icon'));
    expect([...parts('item')[0].children].map((child) => child.getAttribute('data-part'))).toEqual([
      'control',
      'icon',
      'item-text',
    ]);
    expect(screen.getByRole('radio', { name: 'Compact' })).toBeInTheDocument();
  });

  it('is uncontrolled with defaultValue', () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        label="Show"
        options={options}
        defaultValue="daily"
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Daily' })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: 'None' }));
    expect(screen.getByRole('radio', { name: 'None' })).toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith('none');
  });

  it('is controlled with value and onValueChange, passing the value as given', () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <SegmentedControl
        label="Columns"
        options={[
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]}
        value={1}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(screen.getByRole('radio', { name: 'Two' }));
    expect(onValueChange).toHaveBeenCalledWith(2);
    // The parent didn't change value, so the first stays checked.
    expect(screen.getByRole('radio', { name: 'One' })).toBeChecked();
    rerender(
      <SegmentedControl
        label="Columns"
        options={[
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]}
        value={2}
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Two' })).toBeChecked();
  });

  it('checks nothing for a null value', () => {
    render(<SegmentedControl label="Show" options={options} value={null} />);
    for (const radio of screen.getAllByRole('radio')) expect(radio).not.toBeChecked();
  });

  it('shares the given name, else a generated one', () => {
    const { unmount } = render(
      <SegmentedControl label="Show" name="visibility" options={options} />,
    );
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toHaveAttribute('name', 'visibility');
    }
    unmount();
    render(<SegmentedControl label="Show" options={options} />);
    const names = new Set(screen.getAllByRole('radio').map((radio) => radio.getAttribute('name')));
    expect(names.size).toBe(1);
    expect([...names][0]).toBeTruthy();
  });

  it('links the hint and error, and merges a caller description', () => {
    render(
      <SegmentedControl
        id="sc"
        label="Show"
        options={options}
        hint="Pinned widgets stay at the top."
        error="Choose when to show it."
        aria-describedby="extra"
      />,
    );
    const group = screen.getByRole('radiogroup');
    expect(group).toHaveAttribute('aria-describedby', 'sc-hint sc-error extra');
    expect(part('hint').tagName).toBe('P');
    expect(part('hint')).toHaveTextContent('Pinned widgets stay at the top.');
    expect(part('error').tagName).toBe('P');
    expect(part('error').querySelector('svg')).not.toBeNull();
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(part('root')).toHaveAttribute('data-invalid');
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).not.toHaveAttribute('aria-describedby');
    }
  });

  it('marks it invalid without a message', () => {
    render(<SegmentedControl label="Show" options={options} invalid />);
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');
    expect(part('root')).toHaveAttribute('data-invalid');
    expect(part('error')).toBeNull();
  });

  it('hides the label visually, keeping the name', () => {
    render(<SegmentedControl label="Range" hideLabel options={options} />);
    expect(part('label')).toHaveClass('apui-sr-only');
    expect(screen.getByRole('radiogroup', { name: 'Range' })).toBeInTheDocument();
  });

  it('marks it required', () => {
    render(<SegmentedControl label="Show" options={options} required />);
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-required', 'true');
    expect(part('required')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('radiogroup', { name: 'Show' })).toBeInTheDocument();
    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeRequired();
  });

  it.each(['sm', 'md', 'lg'] as const)('emits size %s', (size) => {
    render(<SegmentedControl label="Show" options={options} size={size} />);
    expect(part('root')).toHaveAttribute('data-size', size);
  });

  it('emits fullWidth', () => {
    render(<SegmentedControl label="Show" options={options} fullWidth />);
    expect(part('root')).toHaveAttribute('data-full-width');
  });

  it('disables every segment', () => {
    render(<SegmentedControl label="Show" options={options} disabled />);
    expect(part('root')).toHaveAttribute('data-disabled');
    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();
    for (const item of parts('item')) expect(item).toHaveAttribute('data-disabled');
  });

  it('disables one option', () => {
    render(
      <SegmentedControl
        label="Show"
        options={[...options, { value: 'weekly', label: 'Weekly', disabled: true }]}
      />,
    );
    expect(part('root')).not.toHaveAttribute('data-disabled');
    expect(screen.getByRole('radio', { name: 'Weekly' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: 'Daily' })).toBeEnabled();
    expect(parts('item')[3]).toHaveAttribute('data-disabled');
    expect(parts('item')[1]).not.toHaveAttribute('data-disabled');
  });

  it('puts other input attributes on every radio and calls a native onChange', () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        label="Show"
        options={options}
        form="settings"
        data-testid="segment"
        onChange={onChange}
      />,
    );
    const radios = screen.getAllByTestId('segment');
    expect(radios).toHaveLength(3);
    for (const radio of radios) expect(radio).toHaveAttribute('form', 'settings');
    fireEvent.click(radios[2]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('names the group, not each radio, with a caller aria-label or aria-labelledby', () => {
    render(
      <>
        <span id="row">Widget visibility</span>
        <SegmentedControl
          id="sc"
          label="Show"
          options={options}
          aria-labelledby="row"
          aria-label="Visibility"
        />
      </>,
    );
    const group = screen.getByRole('radiogroup');
    expect(group).toHaveAttribute('aria-labelledby', 'sc-label row');
    expect(group).toHaveAttribute('aria-label', 'Visibility');
    expect(group).toHaveAccessibleName('Show Widget visibility');
    expect(screen.getByRole('radio', { name: 'Daily' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('radio', { name: 'Daily' })).not.toHaveAttribute('aria-labelledby');
  });

  it('follows its form reset while uncontrolled', async () => {
    const onValueChange = vi.fn();
    function Page() {
      const [, rerender] = useState(0);
      return (
        <form data-testid="form">
          <SegmentedControl
            label="Show"
            name="visibility"
            options={options}
            defaultValue="daily"
            onValueChange={onValueChange}
          />
          <button type="button" onClick={() => rerender((n) => n + 1)}>
            Render
          </button>
        </form>
      );
    }
    render(<Page />);
    fireEvent.click(screen.getByRole('radio', { name: 'None' }));
    (screen.getByTestId('form') as HTMLFormElement).reset();
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Daily' })).toBeChecked());
    // A later render keeps the reset value.
    fireEvent.click(screen.getByRole('button', { name: 'Render' }));
    expect(screen.getByRole('radio', { name: 'Daily' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'None' })).not.toBeChecked();
  });

  it('moves ArrowLeft and ArrowRight by what is visually adjacent under RTL', () => {
    const onValueChange = vi.fn();
    render(
      <div dir="rtl">
        <SegmentedControl
          label="Show"
          options={[...options, { value: 'weekly', label: 'Weekly', disabled: true }]}
          defaultValue="daily"
          onValueChange={onValueChange}
        />
      </div>,
    );
    const daily = screen.getByRole('radio', { name: 'Daily' });
    daily.focus();
    // In RTL the next segment in the DOM sits to the left.
    expect(fireEvent.keyDown(daily, { key: 'ArrowLeft' })).toBe(false);
    expect(screen.getByRole('radio', { name: 'None' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'None' })).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith('none');
    // Skips the disabled one and wraps to the first.
    fireEvent.keyDown(screen.getByRole('radio', { name: 'None' }), { key: 'ArrowLeft' });
    expect(screen.getByRole('radio', { name: 'Pinned' })).toBeChecked();
    fireEvent.keyDown(screen.getByRole('radio', { name: 'Pinned' }), { key: 'ArrowRight' });
    expect(screen.getByRole('radio', { name: 'None' })).toBeChecked();
  });

  it('leaves the arrow keys to the platform in LTR', () => {
    render(<SegmentedControl label="Show" options={options} defaultValue="daily" />);
    const daily = screen.getByRole('radio', { name: 'Daily' });
    expect(fireEvent.keyDown(daily, { key: 'ArrowLeft' })).toBe(true);
    expect(daily).toBeChecked();
  });

  it('applies classes to every part', () => {
    render(
      <SegmentedControl
        label="Show"
        options={[{ value: 'a', label: 'A', icon: 'list' }]}
        hint="H"
        error="E"
        required
        classes={{
          root: 'r',
          label: 'l',
          required: 'q',
          track: 't',
          item: 'i',
          control: 'c',
          icon: 'ic',
          itemText: 'it',
          hint: 'h',
          error: 'e',
        }}
      />,
    );
    const expected = {
      root: 'r',
      label: 'l',
      required: 'q',
      track: 't',
      item: 'i',
      control: 'c',
      icon: 'ic',
      'item-text': 'it',
      hint: 'h',
      error: 'e',
    };
    for (const [name, cls] of Object.entries(expected)) expect(part(name)).toHaveClass(cls);
  });

  it('submits the checked value with a form', () => {
    let submitted: FormData | undefined;
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitted = new FormData(event.currentTarget);
        }}
      >
        <SegmentedControl label="Show" name="visibility" options={options} defaultValue="daily" />
        <button type="submit">Save</button>
      </form>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(submitted?.get('visibility')).toBe('daily');
  });

  it('is one tab stop and moves with the arrow keys, skipping a disabled segment', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<string | number>('pinned');
      return (
        <>
          <button type="button">Before</button>
          <SegmentedControl
            label="Show"
            options={[
              { value: 'pinned', label: 'Pinned' },
              { value: 'daily', label: 'Daily', disabled: true },
              { value: 'none', label: 'None' },
            ]}
            value={value}
            onValueChange={setValue}
          />
          <button type="button">After</button>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'Before' }));
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Pinned' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'None' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'None' })).toBeChecked();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'Pinned' })).toBeChecked();
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });
});
