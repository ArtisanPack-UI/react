import { createRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TranslationProvider } from '../../i18n/translator';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  DatePicker,
  type DatePickerProps,
  type DatePickerValue,
} from '../../components/form/DatePicker/DatePicker';

const declaredProps: (keyof DatePickerProps)[] = [
  'value',
  'defaultValue',
  'mode',
  'time',
  'step',
  'timeZone',
  'locale',
  'min',
  'max',
  'disabledDates',
  'weekStartsOn',
  'format',
  'size',
  'label',
  'hint',
  'error',
  'invalid',
  'disabled',
  'readonly',
  'required',
  'placeholder',
  'name',
  'open',
  'defaultOpen',
  'portal',
  'footer',
  'triggerLabel',
  'previousLabel',
  'nextLabel',
  'calendarLabel',
  'timeLabel',
  'endLabel',
  'timeZoneLabel',
  'comparison',
  'selecting',
  'matchLength',
  'comparisonLabel',
  'classes',
];

const part = (root: ParentNode, name: string) =>
  root.querySelector(`[data-scope="date-picker"][data-part="${name}"]`);

const root = () => document.querySelector('.apui-date-picker') as HTMLElement;

/** Fires an event and lets the machine settle: Zag sends its updates in a microtask. */
const interact = (fire: () => void) =>
  act(async () => {
    fire();
  });

describe('DatePicker', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(DatePicker, 'DatePicker', {
      declared: {
        props: declaredProps,
        events: ['onValueChange', 'onOpenChange', 'onComparisonChange'],
      },
      // These only show in time mode, with a real date, or once the calendar is used.
      ignoreEffects: [
        'defaultValue',
        'defaultOpen',
        'step',
        'timeZone',
        'min',
        'max',
        'disabledDates',
        'format',
        'timeLabel',
        'endLabel',
        'timeZoneLabel',
        // The parity sample isn't a date, and the rest only show with a real comparison
        // or while one is picked; the comparison tests below cover them.
        'comparison',
        'matchLength',
        'comparisonLabel',
      ],
    });
  });

  it('renders every part on the server with portal off', () => {
    const html = renderToStaticMarkup(
      <DatePicker
        open
        portal={false}
        label="Move-in date"
        hint="MM/DD/YYYY"
        error="That date doesn't exist."
        required
        time
        timeZone="Europe/Madrid"
        footer="Thu, Nov 12"
        defaultValue="2031-03-12"
      />,
    );
    const host = document.createElement('div');
    host.innerHTML = html;
    for (const name of [
      'root',
      'label',
      'required',
      'box',
      'trigger',
      'control',
      'hint',
      'time-zone',
      'error',
      'positioner',
      'content',
      'view',
      'view-control',
      'prev-trigger',
      'range-text',
      'next-trigger',
      'table',
      'table-head',
      'table-row',
      'table-header',
      'table-body',
      'table-cell',
      'table-cell-trigger',
      'time',
      'time-label',
      'time-list',
      'time-option',
      'footer',
    ]) {
      expect(part(host, name), name).not.toBeNull();
    }
  });

  it('wires the label, the input and the calendar button', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <DatePicker
        ref={ref}
        id="move-in"
        label="Move-in date"
        hint="MM/DD/YYYY"
        defaultValue="2026-11-12"
      />,
    );
    const input = screen.getByLabelText('Move-in date');
    expect(input).toBe(ref.current);
    expect(input).toHaveAttribute('data-part', 'control');
    expect(input).toHaveAttribute('placeholder', 'MM/DD/YYYY');
    expect(input).toHaveAccessibleDescription('MM/DD/YYYY');
    expect(input).toHaveValue('11/12/2026');
    const trigger = screen.getByRole('button', { name: 'Choose date' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('aria-controls', 'move-in-content');
    expect(root()).toHaveAttribute('data-size', 'md');
    expect(root()).toHaveAttribute('data-mode', 'single');
  });

  it('renders the month as a grid with Intl names in the locale', () => {
    render(
      <DatePicker open portal={false} label="Date" locale="fr-FR" defaultValue="2026-11-12" />,
    );
    expect(screen.getByRole('grid')).toHaveAttribute('data-part', 'table');
    expect(part(document, 'range-text')).toHaveTextContent('novembre 2026');
    expect(part(document, 'table-header')).toHaveTextContent('lun.');
    const selected = document.querySelector('[data-part="table-cell-trigger"][data-selected]');
    expect(selected).toHaveAttribute('data-value', '2026-11-12');
    expect(selected!.parentElement).toHaveAttribute('aria-selected', 'true');
  });

  it('chooses a day and reports its ISO value', async () => {
    const onValueChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState<DatePickerValue>('2026-11-12');
      return (
        <DatePicker
          label="Date"
          portal={false}
          value={value}
          onValueChange={(next) => {
            onValueChange(next);
            setValue(next);
          }}
        />
      );
    }
    render(<Controlled />);
    await interact(() => fireEvent.click(screen.getByRole('button', { name: 'Choose date' })));
    await interact(() =>
      fireEvent.click(
        document.querySelector('[data-part="table-cell-trigger"][data-value="2026-11-20"]')!,
      ),
    );
    expect(onValueChange).toHaveBeenCalledWith('2026-11-20');
  });

  it('reports open-change from the trigger', async () => {
    const onOpenChange = vi.fn();
    render(<DatePicker label="Date" portal={false} onOpenChange={onOpenChange} />);
    await interact(() => fireEvent.click(screen.getByRole('button', { name: 'Choose date' })));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(part(document, 'content')).not.toHaveAttribute('hidden');
  });

  it('renders two inputs and two hidden values in range mode', () => {
    render(
      <DatePicker
        mode="range"
        name="stay"
        label="Stay"
        defaultValue={['2026-11-12', '2026-11-18']}
      />,
    );
    const inputs = document.querySelectorAll('input[data-part="control"]');
    expect(inputs).toHaveLength(2);
    expect(inputs[1]).toHaveAccessibleName('End date');
    const hidden = document.querySelectorAll('input[type="hidden"][name="stay[]"]');
    expect([...hidden].map((el) => (el as HTMLInputElement).value)).toEqual([
      '2026-11-12',
      '2026-11-18',
    ]);
  });

  it("doesn't submit while disabled, in single and range mode, but does while readonly", () => {
    const { container } = render(
      <form>
        <DatePicker name="day" label="Day" disabled defaultValue="2026-11-12" />
        <DatePicker
          mode="range"
          name="stay"
          label="Stay"
          disabled
          defaultValue={['2026-11-12', '2026-11-18']}
        />
        <DatePicker name="locked" label="Locked" readonly defaultValue="2026-11-20" />
      </form>,
    );
    const data = new FormData(container.querySelector('form')!);
    expect(data.getAll('day')).toEqual([]);
    expect(data.getAll('stay[]')).toEqual([]);
    expect(data.getAll('locked')).toEqual(['2026-11-20']);
  });

  it('adds the time listbox and the time zone in time mode', () => {
    render(
      <DatePicker
        open
        portal={false}
        time
        step={60}
        timeZone="Europe/Madrid"
        label="Viewing"
        defaultValue="2026-11-12T11:00"
      />,
    );
    const list = screen.getByRole('listbox', { name: 'Time' });
    expect(list.querySelectorAll('[role="option"]')).toHaveLength(24);
    expect(screen.getByRole('option', { name: '11:00' })).toHaveAttribute('aria-selected', 'true');
    expect(part(document, 'time-zone')).toHaveTextContent('Time zone: Europe/Madrid');
    expect(screen.getByRole('button', { name: 'Choose date and time' })).toBeInTheDocument();
    expect(screen.getByLabelText('Viewing')).toHaveValue('11/12/2026 11:00');
  });

  it('marks the field invalid with an error', () => {
    render(<DatePicker label="Closing date" error="That date doesn't exist." />);
    expect(root()).toHaveAttribute('data-invalid', '');
    expect(screen.getByLabelText('Closing date')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Closing date')).toHaveAccessibleDescription(
      "That date doesn't exist.",
    );
  });

  it('takes translated labels', () => {
    render(
      <DatePicker
        open
        portal={false}
        label="Date"
        triggerLabel="Choisir une date"
        previousLabel="Mois précédent"
        nextLabel="Mois suivant"
      />,
    );
    expect(screen.getByRole('button', { name: 'Choisir une date' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mois précédent' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mois suivant' })).toBeInTheDocument();
  });
});

describe('DatePicker translations', () => {
  it('translates the trigger, follows the provider locale and lets props win', () => {
    const { unmount } = render(
      <TranslationProvider locale="de" messages={{ 'Choose date': 'Datum wählen' }}>
        <DatePicker label="Move-in date" defaultValue="2026-11-12" />
      </TranslationProvider>,
    );
    expect(screen.getByRole('button', { name: 'Datum wählen' })).toBeInTheDocument();
    expect(screen.getByLabelText('Move-in date')).toHaveValue('12.11.2026');
    unmount();
    render(
      <TranslationProvider locale="de" messages={{ 'Choose date': 'Datum wählen' }}>
        <DatePicker
          label="Move-in date"
          defaultValue="2026-11-12"
          locale="en-US"
          triggerLabel="Pick"
        />
      </TranslationProvider>,
    );
    expect(screen.getByRole('button', { name: 'Pick' })).toBeInTheDocument();
    expect(screen.getByLabelText('Move-in date')).toHaveValue('11/12/2026');
  });
});

describe('DatePicker comparison range', () => {
  const cell = (iso: string) =>
    document.querySelector(
      `[data-part="table-cell-trigger"][data-value="${iso}"]:not([data-outside-range])`,
    ) as HTMLElement;

  it('marks the comparison days and ends their names with the comparison label', () => {
    render(
      <DatePicker
        open
        portal={false}
        mode="range"
        label="Date range"
        defaultValue={['2026-11-17', '2026-11-20']}
        comparison={['2026-11-02', '2026-11-08']}
      />,
    );
    const start = cell('2026-11-02');
    expect(start).toHaveAttribute('data-comparison', '');
    expect(start).toHaveAttribute('data-comparison-start', '');
    expect(start).not.toHaveAttribute('data-comparison-end');
    expect(start.getAttribute('aria-label')).toMatch(/, comparison range$/);
    expect(cell('2026-11-05')).toHaveAttribute('data-comparison', '');
    expect(cell('2026-11-08')).toHaveAttribute('data-comparison-end', '');
    expect(cell('2026-11-09')).not.toHaveAttribute('data-comparison');
    expect(cell('2026-11-09').getAttribute('aria-label')).not.toMatch(/comparison range/);
    // Not picking: neither the root nor the grid says so.
    expect(root()).not.toHaveAttribute('data-selecting');
    expect(screen.getByRole('grid')).not.toHaveAttribute('data-selecting');
  });

  it('never marks days outside the visible month', () => {
    render(
      <DatePicker
        open
        portal={false}
        mode="range"
        label="Date range"
        defaultValue={['2026-11-17', '2026-11-20']}
        comparison={['2026-11-28', '2026-12-03']}
      />,
    );
    expect(cell('2026-11-30')).toHaveAttribute('data-comparison', '');
    const outside = document.querySelector(
      '[data-part="table-cell-trigger"][data-value="2026-12-02"]',
    );
    expect(outside).toHaveAttribute('data-outside-range');
    expect(outside).not.toHaveAttribute('data-comparison');
  });

  it('takes a translated comparison label, from the prop or the catalogue', () => {
    const { unmount } = render(
      <DatePicker
        open
        portal={false}
        mode="range"
        label="Date range"
        defaultValue={['2026-11-17', '2026-11-20']}
        comparison={['2026-11-02', '2026-11-08']}
        comparisonLabel="période de comparaison"
      />,
    );
    expect(cell('2026-11-03').getAttribute('aria-label')).toMatch(/, période de comparaison$/);
    unmount();
    render(
      <TranslationProvider locale="en-US" messages={{ 'comparison range': 'Vergleichszeitraum' }}>
        <DatePicker
          open
          portal={false}
          mode="range"
          label="Date range"
          defaultValue={['2026-11-17', '2026-11-20']}
          comparison={['2026-11-02', '2026-11-08']}
        />
      </TranslationProvider>,
    );
    expect(cell('2026-11-03').getAttribute('aria-label')).toMatch(/, Vergleichszeitraum$/);
  });

  it('announces comparison picks with translated sentences', async () => {
    const heard: string[] = [];
    const listener = (event: Event) => {
      heard.push((event as CustomEvent<{ message: string }>).detail.message);
    };
    window.addEventListener('announce', listener);
    function Controlled() {
      const [comparison, setComparison] = useState<string[]>([]);
      return (
        <DatePicker
          open
          portal={false}
          mode="range"
          label="Date range"
          defaultValue={['2026-11-17', '2026-11-20']}
          selecting="comparison"
          comparison={comparison}
          onComparisonChange={setComparison}
        />
      );
    }
    try {
      render(
        <TranslationProvider
          locale="en-US"
          messages={{
            'Comparison range starts {start}': 'Vergleich ab {start}',
            'Comparison range: {start} to {end}': 'Vergleich: {start} bis {end}',
          }}
        >
          <Controlled />
        </TranslationProvider>,
      );
      await interact(() => fireEvent.click(cell('2026-11-03')));
      await interact(() => fireEvent.click(cell('2026-11-06')));
    } finally {
      window.removeEventListener('announce', listener);
    }
    expect(heard).toHaveLength(2);
    expect(heard[0]).toMatch(/^Vergleich ab /);
    expect(heard[1]).toMatch(/^Vergleich: .+ bis /);
  });

  it('announces comparison picks with the label props over the catalogue', async () => {
    const heard: string[] = [];
    const listener = (event: Event) => {
      heard.push((event as CustomEvent<{ message: string }>).detail.message);
    };
    window.addEventListener('announce', listener);
    function Controlled() {
      const [comparison, setComparison] = useState<string[]>([]);
      return (
        <DatePicker
          open
          portal={false}
          mode="range"
          label="Date range"
          defaultValue={['2026-11-17', '2026-11-20']}
          selecting="comparison"
          comparison={comparison}
          onComparisonChange={setComparison}
          comparisonStartedLabel="Previous period from {start}"
          comparisonPickedLabel="Previous period {start} – {end}"
        />
      );
    }
    try {
      render(
        <TranslationProvider
          locale="en-US"
          messages={{ 'Comparison range starts {start}': 'Vergleich ab {start}' }}
        >
          <Controlled />
        </TranslationProvider>,
      );
      await interact(() => fireEvent.click(cell('2026-11-03')));
      await interact(() => fireEvent.click(cell('2026-11-06')));
    } finally {
      window.removeEventListener('announce', listener);
    }
    expect(heard).toHaveLength(2);
    expect(heard[0]).toMatch(/^Previous period from \S/);
    expect(heard[1]).toMatch(/^Previous period .+ – .+/);
    expect(heard.join(' ')).not.toContain('{');
  });

  it('sets the comparison, not the value, while selecting it, and stays open', async () => {
    const onValueChange = vi.fn();
    const onComparisonChange = vi.fn();
    const onOpenChange = vi.fn();
    function Controlled() {
      const [comparison, setComparison] = useState<string[]>([]);
      return (
        <DatePicker
          open
          portal={false}
          mode="range"
          label="Date range"
          defaultValue={['2026-11-17', '2026-11-20']}
          selecting="comparison"
          comparison={comparison}
          onValueChange={onValueChange}
          onOpenChange={onOpenChange}
          onComparisonChange={(next) => {
            onComparisonChange(next);
            setComparison(next);
          }}
        />
      );
    }
    render(<Controlled />);
    expect(root()).toHaveAttribute('data-selecting', 'comparison');
    expect(screen.getByRole('grid')).toHaveAttribute('data-selecting', 'comparison');
    await interact(() => fireEvent.click(cell('2026-11-03')));
    expect(onComparisonChange).toHaveBeenLastCalledWith(['2026-11-03']);
    await interact(() => fireEvent.click(cell('2026-11-06')));
    expect(onComparisonChange).toHaveBeenLastCalledWith(['2026-11-03', '2026-11-06']);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(cell('2026-11-04')).toHaveAttribute('data-comparison', '');
    expect(screen.getByLabelText('Date range')).toHaveValue('11/17/2026');
  });

  it('picks a whole range as long as the value with matchLength, from a click or Enter', async () => {
    const onComparisonChange = vi.fn();
    render(
      <DatePicker
        open
        portal={false}
        mode="range"
        label="Date range"
        defaultValue={['2026-11-17', '2026-11-20']}
        selecting="comparison"
        matchLength
        onComparisonChange={onComparisonChange}
      />,
    );
    await interact(() => fireEvent.click(cell('2026-11-02')));
    expect(onComparisonChange).toHaveBeenLastCalledWith(['2026-11-02', '2026-11-05']);
    const grid = screen.getByRole('grid');
    await interact(() => fireEvent.focus(cell('2026-11-09')));
    await interact(() => fireEvent.keyDown(grid, { key: 'Enter' }));
    expect(onComparisonChange).toHaveBeenCalledTimes(2);
  });

  it('refuses a same-length pick past max even when the old comparison starts on that day', async () => {
    const onComparisonChange = vi.fn();
    const announced: string[] = [];
    const listen = (event: Event) => announced.push((event as CustomEvent).detail.message);
    document.addEventListener('announce', listen);
    render(
      <DatePicker
        open
        portal={false}
        mode="range"
        label="Date range"
        defaultValue={['2026-11-17', '2026-11-20']}
        comparison={['2026-11-25', '2026-11-26']}
        max="2026-11-27"
        selecting="comparison"
        matchLength
        onComparisonChange={onComparisonChange}
      />,
    );
    await interact(() => fireEvent.click(cell('2026-11-25')));
    document.removeEventListener('announce', listen);
    expect(onComparisonChange).not.toHaveBeenCalled();
    expect(announced).toEqual(['That range goes past the dates you can pick']);
  });

  it('announces a refused pick with comparisonRefusedLabel', async () => {
    const announced: string[] = [];
    const listen = (event: Event) => announced.push((event as CustomEvent).detail.message);
    document.addEventListener('announce', listen);
    render(
      <DatePicker
        open
        portal={false}
        mode="range"
        label="Date range"
        defaultValue={['2026-11-17', '2026-11-20']}
        comparison={['2026-11-25', '2026-11-26']}
        max="2026-11-27"
        selecting="comparison"
        matchLength
        comparisonRefusedLabel="Pick an earlier start."
      />,
    );
    await interact(() => fireEvent.click(cell('2026-11-25')));
    document.removeEventListener('announce', listen);
    expect(announced).toEqual(['Pick an earlier start.']);
  });

  it('refuses a whole range that runs past max', async () => {
    const onComparisonChange = vi.fn();
    render(
      <DatePicker
        open
        portal={false}
        mode="range"
        label="Date range"
        defaultValue={['2026-11-17', '2026-11-20']}
        max="2026-11-27"
        selecting="comparison"
        matchLength
        onComparisonChange={onComparisonChange}
      />,
    );
    await interact(() => fireEvent.click(cell('2026-11-26')));
    expect(onComparisonChange).not.toHaveBeenCalled();
  });

  it('renders exactly as before when no comparison is used', () => {
    const props: DatePickerProps = {
      open: true,
      portal: false,
      mode: 'range',
      id: 'stay',
      label: 'Stay',
      defaultValue: ['2026-11-12', '2026-11-18'],
    };
    const plain = renderToStaticMarkup(<DatePicker {...props} />);
    const unused = renderToStaticMarkup(
      <DatePicker {...props} comparison={null} selecting="range" matchLength={false} />,
    );
    expect(unused).toBe(plain);
    expect(plain).not.toMatch(/data-comparison|data-selecting|comparison range/);
  });
});
