import { createRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  DashboardGrid,
  type DashboardGridProps,
  type DashboardLayout,
  type DashboardLayoutChange,
  type DashboardSize,
} from '../../components/layout/DashboardGrid/DashboardGrid';
import { DashboardWidget } from '../../components/layout/DashboardWidget/DashboardWidget';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof DashboardGridProps)[] = [
  'layout',
  'editing',
  'columns',
  'sizes',
  'label',
  'strings',
  'classes',
];

const LAYOUT: DashboardLayout = [
  { id: 'orders', x: 4, y: 0, w: 4, h: 4, size: 'm' },
  { id: 'visitors', x: 0, y: 4, w: 6, h: 4, size: 'l' },
  { id: 'revenue', x: 0, y: 0, w: 4, h: 4, size: 'm' },
];

const gridPart = (container: HTMLElement, part: string) =>
  container.querySelector<HTMLElement>(`[data-scope="dashboard-grid"][data-part="${part}"]`);

const widgetEl = (container: HTMLElement, id: string) =>
  container.querySelector<HTMLElement>(`[data-widget-id="${id}"]`)!;

const widgetPart = (container: HTMLElement, id: string, part: string) =>
  widgetEl(container, id).querySelector<HTMLElement>(
    `[data-scope="dashboard-widget"][data-part="${part}"]`,
  );

const ids = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-widget-id]')].map((el) =>
    el.getAttribute('data-widget-id'),
  );

const cellOf = (container: HTMLElement, id: string) => {
  const style = widgetEl(container, id).style;
  return ['--apui-_col', '--apui-_row', '--apui-_w', '--apui-_h'].map((name) =>
    style.getPropertyValue(name),
  );
};

const key = (target: Element, name: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init }),
  );

/** Waits for the controller's restore timer after a reported change. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 10)));

const widgets = (order: string[]) =>
  order.map((id) => (
    <DashboardWidget key={id} widgetId={id} title={id[0]!.toUpperCase() + id.slice(1)}>
      {id} content
    </DashboardWidget>
  ));

interface DashboardProps {
  accept?: boolean;
  editing?: boolean;
  onChange?: (layout: DashboardLayout, change: DashboardLayoutChange) => void;
  onRemove?: (id: string) => void;
  sizes?: DashboardSize[];
}

function Dashboard({ accept = true, editing = true, onChange, onRemove, sizes }: DashboardProps) {
  const [layout, setLayout] = useState(LAYOUT);
  const [shown, setShown] = useState(['revenue', 'orders', 'visitors']);
  return (
    <DashboardGrid
      layout={layout}
      editing={editing}
      sizes={sizes}
      label="Store overview"
      onLayoutChange={(next, change) => {
        onChange?.(next, change);
        if (accept) setLayout(next);
      }}
      onRemove={(id) => {
        onRemove?.(id);
        if (accept) setShown((current) => current.filter((item) => item !== id));
      }}
    >
      {widgets(shown)}
    </DashboardGrid>
  );
}

describe('DashboardGrid', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(DashboardGrid, 'DashboardGrid', {
      declared: { props: declaredProps, events: ['onLayoutChange', 'onRemove'] },
      // These only show through widgets: the columns and sizes in their cells
      // and size chips, and the strings in their grips and announcements. The
      // tests below cover each.
      ignoreEffects: ['columns', 'sizes', 'strings'],
    });
  });

  it('renders the parts, a list named by label, and the defaults', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <DashboardGrid
        ref={ref}
        layout={LAYOUT}
        className="extra"
        classes={{ root: 'r', grid: 'g', preview: 'p' }}
      >
        {widgets(['revenue'])}
      </DashboardGrid>,
    );
    const root = container.querySelector<HTMLElement>('.apui-dashboard-grid')!;
    expect(ref.current).toBe(root);
    expect(root.className).toBe('apui-dashboard-grid r extra');
    expect(root.getAttribute('data-scope')).toBe('dashboard-grid');
    expect(root.getAttribute('data-part')).toBe('root');
    expect(root.hasAttribute('data-editing')).toBe(false);
    const grid = gridPart(container, 'grid')!;
    expect(grid.className).toBe('g');
    expect(screen.getByRole('list', { name: 'Dashboard' })).toBe(grid);
    const preview = gridPart(container, 'preview')!;
    expect(preview.className).toBe('p');
    expect(preview.getAttribute('aria-hidden')).toBe('true');
    expect(preview.hidden).toBe(true);
    expect(grid.lastElementChild).toBe(preview);
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('listitem', { name: 'Revenue' })).toBe(widgetEl(container, 'revenue'));
  });

  it('names the list by label', () => {
    render(<DashboardGrid layout={LAYOUT} label="Store overview" />);
    expect(screen.getByRole('list', { name: 'Store overview' })).toBeTruthy();
  });

  it('renders the widgets in reading order whatever order they are passed in', () => {
    const html = renderToStaticMarkup(
      <DashboardGrid layout={LAYOUT}>{widgets(['visitors', 'orders', 'revenue'])}</DashboardGrid>,
    );
    const order = ['revenue', 'orders', 'visitors'].map((id) =>
      html.indexOf(`data-widget-id="${id}"`),
    );
    expect(order).toEqual([...order].sort((a, b) => a - b));
    const { container } = render(
      <DashboardGrid layout={LAYOUT}>{widgets(['visitors', 'orders', 'revenue'])}</DashboardGrid>,
    );
    expect(ids(container)).toEqual(['revenue', 'orders', 'visitors']);
  });

  it('renders children that are not widgets after the list, not inside it', () => {
    const { container } = render(
      <DashboardGrid layout={LAYOUT}>
        <p data-testid="note">Drag widgets to rearrange.</p>
        {widgets(['orders', 'revenue'])}
      </DashboardGrid>,
    );
    const list = screen.getByRole('list');
    const note = screen.getByTestId('note');
    expect(list.contains(note)).toBe(false);
    expect(note.parentElement).toBe(container.querySelector('.apui-dashboard-grid'));
    expect(list.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Every child of the list is a list item, but the hidden preview.
    for (const child of Array.from(list.children)) {
      if (child.getAttribute('data-part') !== 'preview') {
        expect(child.getAttribute('role')).toBe('listitem');
      }
    }
    expect(ids(container)).toEqual(['revenue', 'orders']);
  });

  it("doesn't render a widget the layout doesn't hold, and warns in development", () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      const { container } = render(
        <DashboardGrid layout={LAYOUT}>
          <DashboardWidget widgetId="removed-widget" title="Removed" />
          {widgets(['orders', 'revenue'])}
        </DashboardGrid>,
      );
      expect(ids(container)).toEqual(['revenue', 'orders']);
      expect(screen.queryByRole('listitem', { name: 'Removed' })).toBeNull();
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('"removed-widget"'));
    } finally {
      warn.mockRestore();
    }
  });

  it('keeps widgets wrapped in a Fragment in the list, in reading order', () => {
    const { container } = render(
      <DashboardGrid layout={LAYOUT}>
        <>
          {widgets(['visitors', 'orders'])}
          <p data-testid="note">Note</p>
        </>
        <DashboardWidget widgetId="revenue" title="Revenue" />
      </DashboardGrid>,
    );
    const list = screen.getByRole('list');
    expect(ids(container)).toEqual(['revenue', 'orders', 'visitors']);
    for (const id of ['revenue', 'orders', 'visitors']) {
      expect(widgetEl(container, id).parentElement).toBe(list);
    }
    expect(list.contains(screen.getByTestId('note'))).toBe(false);
  });

  it('still renders, after the list, content that has a widgetId but is not a widget', () => {
    function Note({ widgetId }: { widgetId: string }) {
      return <p data-testid="note">{widgetId}</p>;
    }
    render(
      <DashboardGrid layout={LAYOUT}>
        {widgets(['orders'])}
        <Note widgetId="not-in-layout" />
      </DashboardGrid>,
    );
    const note = screen.getByTestId('note');
    expect(screen.getByRole('list').contains(note)).toBe(false);
    expect(note).toHaveTextContent('not-in-layout');
  });

  it('renders only the first of two widgets with the same id', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      const { container } = render(
        <DashboardGrid layout={LAYOUT}>
          <DashboardWidget widgetId="orders" title="Orders" />
          <DashboardWidget widgetId="orders" title="Orders again" />
        </DashboardGrid>,
      );
      expect(ids(container)).toEqual(['orders']);
      expect(screen.queryByText('Orders again')).toBeNull();
    } finally {
      warn.mockRestore();
    }
  });

  it('places each widget on its wide cells with data-size', () => {
    const html = renderToStaticMarkup(
      <DashboardGrid layout={LAYOUT}>{widgets(['revenue', 'orders', 'visitors'])}</DashboardGrid>,
    );
    expect(html).toContain('--apui-_col:5;--apui-_row:1;--apui-_w:4;--apui-_h:4');
    const { container } = render(
      <DashboardGrid layout={LAYOUT}>{widgets(['revenue', 'orders', 'visitors'])}</DashboardGrid>,
    );
    expect(cellOf(container, 'revenue')).toEqual(['1', '1', '4', '4']);
    expect(cellOf(container, 'orders')).toEqual(['5', '1', '4', '4']);
    expect(cellOf(container, 'visitors')).toEqual(['1', '5', '6', '4']);
    expect(widgetEl(container, 'visitors').getAttribute('data-size')).toBe('l');
  });

  it('keeps spans inside the columns it is given', () => {
    const { container } = render(
      <DashboardGrid layout={[{ id: 'revenue', x: 0, y: 0, w: 12, h: 2 }]} columns={6}>
        {widgets(['revenue'])}
      </DashboardGrid>,
    );
    expect(cellOf(container, 'revenue')[2]).toBe('6');
  });

  it('shows the edit tools only while editing, and toggles with editing', () => {
    const { container, rerender } = render(
      <DashboardGrid layout={LAYOUT}>{widgets(['revenue'])}</DashboardGrid>,
    );
    const root = container.querySelector<HTMLElement>('.apui-dashboard-grid')!;
    for (const part of ['grip', 'sizeChip', 'remove', 'resize']) {
      expect(widgetPart(container, 'revenue', part)).toBeNull();
    }
    expect(widgetPart(container, 'revenue', 'body')!.hasAttribute('inert')).toBe(false);

    rerender(
      <DashboardGrid layout={LAYOUT} editing>
        {widgets(['revenue'])}
      </DashboardGrid>,
    );
    expect(root.hasAttribute('data-editing')).toBe(true);
    const grip = widgetPart(container, 'revenue', 'grip')!;
    expect(grip.getAttribute('aria-label')).toBe('Move Revenue');
    const instructions = document.getElementById(grip.getAttribute('aria-describedby')!)!;
    expect(instructions.textContent).toMatch(/^Press Space or Enter/);
    expect(instructions.className).toBe('apui-sr-only');
    expect(container.querySelectorAll('.apui-sr-only')).toHaveLength(1);
    expect(widgetPart(container, 'revenue', 'sizeChip')!.textContent).toBe('Medium');
    expect(widgetPart(container, 'revenue', 'sizeChip')!.getAttribute('aria-label')).toBe(
      'Change size of Revenue, now Medium',
    );
    expect(widgetPart(container, 'revenue', 'remove')!.getAttribute('aria-label')).toBe(
      'Remove Revenue',
    );
    expect(widgetPart(container, 'revenue', 'body')!.hasAttribute('inert')).toBe(true);

    rerender(<DashboardGrid layout={LAYOUT}>{widgets(['revenue'])}</DashboardGrid>);
    expect(root.hasAttribute('data-editing')).toBe(false);
    expect(widgetPart(container, 'revenue', 'grip')).toBeNull();
  });

  it('lets a widget opt out of removal', () => {
    const { container } = render(
      <DashboardGrid layout={LAYOUT} editing>
        <DashboardWidget widgetId="revenue" title="Revenue" removable={false} />
      </DashboardGrid>,
    );
    expect(widgetPart(container, 'revenue', 'remove')).toBeNull();
    expect(widgetPart(container, 'revenue', 'grip')).not.toBeNull();
  });

  it('labels the size chip from custom sizes', () => {
    const sizes: DashboardSize[] = [
      { name: 'tile', w: 3, h: 2, label: 'Tile' },
      { name: 'card', w: 6, h: 3, label: 'Card' },
    ];
    const { container } = render(
      <DashboardGrid
        layout={[{ id: 'revenue', x: 0, y: 0, w: 6, h: 3, size: 'card' }]}
        sizes={sizes}
        editing
      >
        {widgets(['revenue'])}
      </DashboardGrid>,
    );
    expect(widgetPart(container, 'revenue', 'sizeChip')!.textContent).toBe('Card');
  });

  it('takes replacement strings, keeping the defaults it leaves out', () => {
    const { container } = render(
      <DashboardGrid layout={LAYOUT} editing strings={{ grip: 'Drag {name}' }}>
        {widgets(['revenue'])}
      </DashboardGrid>,
    );
    expect(widgetPart(container, 'revenue', 'grip')!.getAttribute('aria-label')).toBe(
      'Drag Revenue',
    );
    expect(widgetPart(container, 'revenue', 'remove')!.getAttribute('aria-label')).toBe(
      'Remove Revenue',
    );
  });

  it('translates its strings and the default size labels', () => {
    const { container } = render(
      <TranslationProvider
        locale="es"
        messages={{ Dashboard: 'Panel', 'Move {name}': 'Mover {name}', Medium: 'Mediano' }}
      >
        <DashboardGrid layout={LAYOUT} editing>
          {widgets(['revenue'])}
        </DashboardGrid>
      </TranslationProvider>,
    );
    expect(screen.getByRole('list', { name: 'Panel' })).toBeTruthy();
    expect(widgetPart(container, 'revenue', 'grip')!.getAttribute('aria-label')).toBe(
      'Mover Revenue',
    );
    expect(widgetPart(container, 'revenue', 'sizeChip')!.textContent).toBe('Mediano');
  });

  it('moves a widget from the keyboard, reports it and re-renders in the new order', async () => {
    const onChange = vi.fn();
    const { container } = render(<Dashboard onChange={onChange} />);
    const grip = () => widgetPart(container, 'revenue', 'grip')!;
    grip().focus();
    await act(async () => {
      key(grip(), ' ');
      for (let step = 0; step < 4; step += 1) key(grip(), 'ArrowDown');
      key(grip(), 'Enter');
    });
    await settle();
    expect(onChange).toHaveBeenCalledTimes(1);
    const [layout, change] = onChange.mock.calls[0]!;
    expect(change).toEqual({ type: 'move', id: 'revenue', method: 'keyboard' });
    expect((layout as DashboardLayout).find((item) => item.id === 'revenue')).toMatchObject({
      x: 0,
      y: 4,
    });
    expect(ids(container)[0]).toBe('orders');
    expect(cellOf(container, 'revenue').slice(0, 2)).toEqual(['1', '5']);
    expect(document.activeElement).toBe(grip());
  });

  it('marks the grip pressed while a widget is held from the keyboard', async () => {
    const { container } = render(<Dashboard />);
    const grip = widgetPart(container, 'orders', 'grip')!;
    grip.focus();
    await act(async () => {
      key(grip, 'Enter');
    });
    expect(grip.getAttribute('aria-pressed')).toBe('true');
    expect(widgetEl(container, 'orders').hasAttribute('data-grabbed')).toBe(true);
    await act(async () => {
      key(grip, 'Escape');
    });
    expect(grip.getAttribute('aria-pressed')).toBe('false');
  });

  it('resizes a widget with Shift and the arrow keys', async () => {
    const onChange = vi.fn();
    const { container } = render(<Dashboard onChange={onChange} />);
    const grip = widgetPart(container, 'revenue', 'grip')!;
    grip.focus();
    await act(async () => {
      key(grip, 'Enter');
      key(grip, 'ArrowRight', { shiftKey: true });
      key(grip, 'Enter');
    });
    await settle();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![1]).toMatchObject({ type: 'resize', id: 'revenue' });
    expect(widgetEl(container, 'revenue').getAttribute('data-size')).toBe('l');
  });

  it("undoes a change the consumer doesn't take", async () => {
    const onChange = vi.fn();
    const { container } = render(<Dashboard accept={false} onChange={onChange} />);
    const grip = widgetPart(container, 'orders', 'grip')!;
    grip.focus();
    await act(async () => {
      key(grip, 'Enter');
      key(grip, 'ArrowDown');
      key(grip, 'Enter');
    });
    await settle();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(cellOf(container, 'orders').slice(0, 2)).toEqual(['5', '1']);
    expect(ids(container)).toEqual(['revenue', 'orders', 'visitors']);
  });

  it('removes a widget with Delete, calling onRemove then onLayoutChange', async () => {
    const calls: string[] = [];
    const onRemove = vi.fn(() => calls.push('remove'));
    const onChange = vi.fn((_layout: DashboardLayout, change: DashboardLayoutChange) =>
      calls.push(change.type),
    );
    const { container } = render(<Dashboard onRemove={onRemove} onChange={onChange} />);
    const grip = widgetPart(container, 'orders', 'grip')!;
    grip.focus();
    await act(async () => {
      key(grip, 'Delete');
    });
    await settle();
    expect(onRemove).toHaveBeenCalledWith('orders');
    expect(calls).toEqual(['remove', 'remove']);
    expect(onChange.mock.calls[0]![0].map((item) => item.id)).not.toContain('orders');
    expect(ids(container)).toEqual(['revenue', 'visitors']);
  });

  it('removes a widget with its remove button', async () => {
    const onRemove = vi.fn();
    const { container } = render(<Dashboard onRemove={onRemove} />);
    await act(async () => {
      widgetPart(container, 'visitors', 'remove')!.click();
    });
    await settle();
    expect(onRemove).toHaveBeenCalledWith('visitors');
    expect(ids(container)).toEqual(['revenue', 'orders']);
  });

  it('steps a widget to the next size when its size chip is clicked (WCAG 2.5.7)', async () => {
    const onChange = vi.fn();
    const { container } = render(<Dashboard onChange={onChange} />);
    const chip = widgetPart(container, 'revenue', 'sizeChip')!;
    expect(chip.tagName).toBe('BUTTON');
    expect(chip).toHaveAttribute('type', 'button');
    await act(async () => {
      chip.click();
    });
    await settle();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]![1]).toMatchObject({ type: 'resize', id: 'revenue' });
    expect(widgetEl(container, 'revenue').getAttribute('data-size')).toBe('l');
    expect(widgetPart(container, 'revenue', 'sizeChip')!.textContent).toBe('Large');
  });

  it("announces through the page's Announcer, which hears the bubbling announce event", async () => {
    const heard: string[] = [];
    const listener = (event: Event) => {
      heard.push((event as CustomEvent<{ message: string }>).detail.message);
      event.preventDefault();
    };
    window.addEventListener('announce', listener);
    try {
      const { container } = render(<Dashboard />);
      const grip = widgetPart(container, 'orders', 'grip')!;
      grip.focus();
      await act(async () => {
        key(grip, 'Enter');
        key(grip, 'Escape');
      });
      await settle();
    } finally {
      window.removeEventListener('announce', listener);
    }
    expect(heard.length).toBeGreaterThanOrEqual(2);
    expect(heard.join(' ')).toMatch(/Orders/);
  });

  it('does nothing from the keyboard outside edit mode', async () => {
    const onChange = vi.fn();
    const { container } = render(<Dashboard editing={false} onChange={onChange} />);
    expect(widgetPart(container, 'revenue', 'grip')).toBeNull();
    const body = widgetPart(container, 'revenue', 'body')!;
    await act(async () => {
      key(body, 'Delete');
    });
    await settle();
    expect(onChange).not.toHaveBeenCalled();
  });
  it('keeps a held widget when an inline callback ref changes on re-render', async () => {
    const forwarded: (HTMLDivElement | null)[] = [];
    function Host() {
      const [count, setCount] = useState(0);
      return (
        <>
          <button type="button" onClick={() => setCount((n) => n + 1)}>
            Refresh
          </button>
          <DashboardGrid
            ref={(element) => {
              forwarded.push(element);
            }}
            layout={LAYOUT}
            editing
            data-count={count}
          >
            {widgets(['revenue', 'orders', 'visitors'])}
          </DashboardGrid>
        </>
      );
    }
    const { container } = render(<Host />);
    const refresh = screen.getByRole('button', { name: 'Refresh' });
    const grip = widgetPart(container, 'orders', 'grip')!;
    grip.focus();
    await act(async () => {
      key(grip, 'Enter');
    });
    expect(grip.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(refresh);
    fireEvent.click(refresh);
    expect(grip.getAttribute('aria-pressed')).toBe('true');
    expect(forwarded.at(-1)).toBe(container.querySelector('.apui-dashboard-grid'));
    await act(async () => {
      key(grip, 'Escape');
    });
    expect(grip.getAttribute('aria-pressed')).toBe('false');
  });

  it("keeps a callback ref's cleanup", () => {
    const cleanup = vi.fn();
    const callback = vi.fn((node: HTMLDivElement | null) => (node ? cleanup : undefined));
    const { unmount } = render(<DashboardGrid ref={callback} layout={[]} />);
    expect(callback).toHaveBeenCalledWith(expect.any(HTMLDivElement));
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(callback).not.toHaveBeenCalledWith(null);
  });
});
