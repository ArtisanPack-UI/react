import { createRef, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import { GeoMap, type GeoMapProps } from '../../components/data/GeoMap/GeoMap';

const declaredProps: (keyof GeoMapProps)[] = [
  'data',
  'layout',
  'tiles',
  'title',
  'description',
  'actions',
  'dimension',
  'selected',
  'state',
  'locale',
  'tabular',
  'prefix',
  'suffix',
  'notation',
  'strings',
  'classes',
];

const declaredEvents: (keyof GeoMapProps)[] = ['onTileSelect'];

const data = [
  { code: 'US', value: 8240 },
  { code: 'DE', value: 2592 },
  { code: 'GB', value: 1893 },
  { code: 'CA', value: 1509 },
  { code: 'FR', value: 864 },
];

/** A small layout of the app's own: a 3×3 grid with a hole in the middle. */
const tiles = [
  { code: 'AA', row: 0, column: 0, label: 'Alpha' },
  { code: 'AB', row: 0, column: 1, label: 'Bravo' },
  { code: 'AC', row: 0, column: 2, label: 'Charlie' },
  { code: 'BA', row: 1, column: 0, label: 'Delta' },
  { code: 'BC', row: 1, column: 2, label: 'Echo' },
  { code: 'CA', row: 2, column: 0, label: 'Foxtrot' },
  { code: 'CB', row: 2, column: 1, label: 'Golf' },
  { code: 'CC', row: 2, column: 2, label: 'Hotel' },
];
const tileData = tiles.map((tile, index) => ({ code: tile.code, value: (index + 1) * 10 }));

const q = (container: HTMLElement, part: string) => [
  ...container.querySelectorAll<HTMLElement>(`[data-scope="geo-map"][data-part="${part}"]`),
];
const tile = (container: HTMLElement, code: string) =>
  container.querySelector<HTMLElement>(`[data-part="tile"][data-code="${code}"]`)!;

describe('GeoMap', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(GeoMap, 'GeoMap', {
      declared: { props: declaredProps, events: declaredEvents },
      // The gate's samples land on the fixture's own result: its layout is
      // world, which auto picks for countries; its selected code has no value;
      // its locale isn't a real one; its strings name no string. The tests
      // below cover each.
      ignoreEffects: ['layout', 'selected', 'locale', 'strings'],
    });
  });

  it('renders the card, header and an image grid without a dimension', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <GeoMap
        ref={ref}
        title="Visitors by country"
        description="The map pictures the same numbers."
        data={data}
        actions={<button type="button">Export</button>}
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.className).toBe('apui-card apui-geo-map');
    expect(root.getAttribute('data-part')).toBe('root');
    expect(root.hasAttribute('data-state')).toBe(false);
    expect(root.hasAttribute('data-dimension')).toBe(false);
    expect(q(container, 'title')[0]!.tagName).toBe('H3');
    expect(q(container, 'title')[0]!.textContent).toBe('Visitors by country');
    expect(q(container, 'description')[0]!.textContent).toBe('The map pictures the same numbers.');
    expect(q(container, 'actions')[0]!.textContent).toBe('Export');
    expect(q(container, 'header')).toHaveLength(1);
    expect(q(container, 'body')).toHaveLength(1);

    const grid = screen.getByRole('img', { name: 'Visitors by country, tile map' });
    expect(grid.getAttribute('data-part')).toBe('grid');
    expect(grid.style.getPropertyValue('--apui-_columns')).not.toBe('');
    expect(grid.style.getPropertyValue('--apui-_rows')).not.toBe('');
    expect(container.querySelectorAll('button[data-part="tile"]')).toHaveLength(0);

    const us = tile(container, 'US');
    expect(us.tagName).toBe('SPAN');
    expect(us.getAttribute('aria-hidden')).toBe('true');
    expect(us.getAttribute('data-step')).toBe('5');
    expect(us.textContent).toBe('US');
    expect(us.getAttribute('data-tooltip-title')).toBe('United States');
    expect(us.getAttribute('data-tooltip-body')).toBe('8,240');
    expect(us.style.getPropertyValue('--apui-_row')).toBe(
      String(Number(us.getAttribute('data-row')) + 1),
    );
    expect(us.style.getPropertyValue('--apui-_column')).toBe(
      String(Number(us.getAttribute('data-column')) + 1),
    );

    // A place without a value: the empty step, no code and no tooltip.
    const empty = tile(container, 'JP');
    expect(empty.getAttribute('data-step')).toBe('0');
    expect(empty.textContent).toBe('');
    expect(empty.hasAttribute('data-tooltip-title')).toBe(false);

    const tooltip = q(container, 'tooltip')[0]!;
    expect(tooltip.getAttribute('aria-hidden')).toBe('true');
    expect(tooltip.hidden).toBe(true);
    expect(q(container, 'message')).toHaveLength(0);
    expect(container.querySelector('table')).toBeNull();
  });

  it('draws the Fewer to More scale with five titled steps', () => {
    const { container } = render(<GeoMap title="T" data={data} />);
    const scale = q(container, 'scale')[0]!;
    expect(scale.getAttribute('aria-hidden')).toBe('true');
    expect(scale.firstElementChild!.textContent).toBe('Fewer');
    expect(scale.lastElementChild!.textContent).toBe('More');
    const steps = q(container, 'scaleStep');
    expect(steps.map((step) => step.getAttribute('data-step'))).toEqual(['1', '2', '3', '4', '5']);
    expect(steps.every((step) => /–/.test(step.getAttribute('title') ?? ''))).toBe(true);
  });

  it('shows the data table, named by the title, when tabular', () => {
    const { container } = render(<GeoMap title="Visitors" data={data} tabular />);
    const table = screen.getByRole('table', { name: 'Visitors' });
    expect(table.getAttribute('data-part')).toBe('table');
    expect(table.querySelectorAll('tbody tr')).toHaveLength(5);
    expect(table.querySelector('tbody th')!.textContent).toBe('United States');
    expect(table.querySelector('tbody td bdi')!.textContent).toBe('8,240');
    expect(q(container, 'table')).toHaveLength(1);
  });

  it('makes valued tiles buttons with a dimension, with one tab stop', () => {
    const { container } = render(<GeoMap title="Visitors" data={data} dimension="Country" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-dimension')).toBe('Country');
    const group = screen.getByRole('group', { name: 'Visitors' });
    expect(group.getAttribute('data-part')).toBe('grid');
    const buttons = [...container.querySelectorAll<HTMLElement>('button[data-part="tile"]')];
    expect(buttons).toHaveLength(5);
    const us = tile(container, 'US');
    expect(us.tagName).toBe('BUTTON');
    expect(us.getAttribute('type')).toBe('button');
    expect(us.getAttribute('aria-label')).toBe(
      'United States: 8,240. Press Enter to filter by Country.',
    );
    expect(us.getAttribute('aria-pressed')).toBe('false');
    expect(us.getAttribute('data-value')).toBe('8240');
    expect(us.getAttribute('data-index')).toBe('0');
    expect(us.querySelector('span')!.getAttribute('aria-hidden')).toBe('true');
    expect(buttons.filter((button) => button.getAttribute('tabindex') === '0')).toHaveLength(1);
    // The first in reading order takes the stop: the lowest row, then column.
    const reading = [...buttons].sort(
      (a, b) =>
        Number(a.dataset.row) - Number(b.dataset.row) ||
        Number(a.dataset.column) - Number(b.dataset.column),
    );
    expect(reading[0]!.getAttribute('tabindex')).toBe('0');
    // A tile without a value is never a button.
    expect(tile(container, 'JP').tagName).toBe('SPAN');
  });

  it('presses the selected tiles and gives the first the tab stop', () => {
    const { container } = render(
      <GeoMap title="Visitors" data={data} dimension="Country" selected={['FR', 'JP']} />,
    );
    const fr = tile(container, 'FR');
    expect(fr.getAttribute('aria-pressed')).toBe('true');
    expect(fr.getAttribute('tabindex')).toBe('0');
    expect(tile(container, 'US').getAttribute('aria-pressed')).toBe('false');
    expect(tile(container, 'US').getAttribute('tabindex')).toBe('-1');
    // A selected code without a value has no button, so isn't shown pressed.
    expect(tile(container, 'JP').tagName).toBe('SPAN');
    expect(tile(container, 'JP').hasAttribute('aria-pressed')).toBe(false);
  });

  it('moves the tab stop when selected changes', () => {
    function Demo() {
      const [selected, setSelected] = useState<string[]>([]);
      return (
        <GeoMap
          title="Visitors"
          data={data}
          dimension="Country"
          selected={selected}
          onTileSelect={({ code }) => setSelected([code])}
        />
      );
    }
    const { container } = render(<Demo />);
    fireEvent.click(tile(container, 'DE'));
    const stops = [...container.querySelectorAll('button[tabindex="0"]')];
    expect(stops).toHaveLength(1);
    expect(stops[0]!.getAttribute('data-code')).toBe('DE');
    expect(tile(container, 'DE').getAttribute('aria-pressed')).toBe('true');
  });

  it('fires onTileSelect from a click, Enter and Space', () => {
    const onTileSelect = vi.fn();
    const { container } = render(
      <GeoMap title="Visitors" data={data} dimension="Country" onTileSelect={onTileSelect} />,
    );
    const de = tile(container, 'DE');
    fireEvent.click(de);
    expect(onTileSelect).toHaveBeenLastCalledWith({
      dimension: 'Country',
      code: 'DE',
      value: 2592,
      index: 1,
    });
    // A button turns Enter and Space into a click; jsdom doesn't, so the
    // keys are followed by the click the browser would send.
    fireEvent.keyDown(de, { key: 'Enter' });
    fireEvent.click(de);
    fireEvent.keyDown(de, { key: ' ' });
    fireEvent.keyUp(de, { key: ' ' });
    fireEvent.click(de);
    expect(onTileSelect).toHaveBeenCalledTimes(3);
  });

  it('reads the latest onTileSelect and sends the root event too', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { container, rerender } = render(
      <GeoMap title="Visitors" data={data} dimension="Country" onTileSelect={first} />,
    );
    rerender(<GeoMap title="Visitors" data={data} dimension="Country" onTileSelect={second} />);
    const root = container.firstElementChild as HTMLElement;
    const listener = vi.fn();
    root.addEventListener('tile-select', listener);
    fireEvent.click(tile(container, 'GB'));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(expect.objectContaining({ code: 'GB', value: 1893 }));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ignores the select events of a GeoMap inside its actions', () => {
    const outer = vi.fn();
    const inner = vi.fn();
    const { container } = render(
      <GeoMap
        title="Outer"
        data={data}
        dimension="Country"
        onTileSelect={outer}
        actions={<GeoMap title="Inner" data={data} dimension="Country" onTileSelect={inner} />}
      />,
    );
    const innerRoot = container.querySelectorAll<HTMLElement>('.apui-geo-map')[1]!;
    fireEvent.click(innerRoot.querySelector('button[data-code="US"]')!);
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
  });

  it('ignores an inner select after a microtask checkpoint, and clears the mark by the next task', async () => {
    const outer = vi.fn();
    const inner = vi.fn();
    const { container } = render(
      <GeoMap
        title="Outer"
        data={data}
        dimension="Country"
        onTileSelect={outer}
        actions={<GeoMap title="Inner" data={data} dimension="Country" onTileSelect={inner} />}
      />,
    );
    const [outerRoot, innerRoot] = [...container.querySelectorAll<HTMLElement>('.apui-geo-map')];
    const innerTile = innerRoot!.querySelector('button[data-code="US"]')!;
    // A browser runs microtasks between listeners: replay the outer
    // controller's event after one has run.
    fireEvent.click(innerTile);
    await Promise.resolve();
    outerRoot!.dispatchEvent(
      new CustomEvent('tile-select', {
        detail: { dimension: 'Country', code: 'US', value: 1, index: 0 },
      }),
    );
    expect(outer).not.toHaveBeenCalled();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fireEvent.click(
      outerRoot!.querySelector(':scope > [data-part="body"] button[data-code="US"]') ??
        [...outerRoot!.querySelectorAll('button[data-code="US"]')].find(
          (b) => b.closest('.apui-geo-map') === outerRoot,
        )!,
    );
    expect(outer).toHaveBeenCalledTimes(1);
  });

  it('keeps each map its own tab stop and arrow keys when one is nested in the other', () => {
    const { container } = render(
      <GeoMap
        title="Outer"
        tiles={tiles}
        data={tileData}
        dimension="Place"
        actions={<GeoMap title="Inner" tiles={tiles} data={tileData} dimension="Place" />}
      />,
    );
    const [outerRoot, innerRoot] = [...container.querySelectorAll<HTMLElement>('.apui-geo-map')];
    const own = (root: HTMLElement) =>
      [...root.querySelectorAll<HTMLElement>('button[data-part="tile"]')].filter(
        (button) => button.closest('.apui-geo-map') === root,
      );
    const stopOf = (root: HTMLElement) =>
      own(root)
        .filter((button) => button.getAttribute('tabindex') === '0')
        .map((button) => button.dataset.code);
    const outerTile = (code: string) => own(outerRoot!).find((b) => b.dataset.code === code)!;
    const innerTile = (code: string) => own(innerRoot!).find((b) => b.dataset.code === code)!;

    // Focusing the inner map leaves the outer map's stop alone.
    act(() => innerTile('CC').focus());
    expect(stopOf(innerRoot!)).toEqual(['CC']);
    expect(stopOf(outerRoot!)).toEqual(['AA']);
    // And focusing the outer map leaves the inner map's.
    act(() => outerTile('AB').focus());
    expect(stopOf(outerRoot!)).toEqual(['AB']);
    expect(stopOf(innerRoot!)).toEqual(['CC']);

    // An inner arrow key moves within the inner map only, once.
    act(() => innerTile('AA').focus());
    fireEvent.keyDown(innerTile('AA'), { key: 'ArrowRight' });
    expect(document.activeElement).toBe(innerTile('AB'));
    expect(stopOf(outerRoot!)).toEqual(['AB']);
  });

  it('lets the arrow keys of a top-level map bubble', () => {
    const onKeyDown = vi.fn();
    const { container } = render(
      <div onKeyDown={onKeyDown}>
        <GeoMap title="Places" tiles={tiles} data={tileData} dimension="Place" />
      </div>,
    );
    fireEvent.keyDown(tile(container, 'AA'), { key: 'ArrowRight' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it('does nothing on a click without onTileSelect', () => {
    const { container } = render(<GeoMap title="Visitors" data={data} dimension="Country" />);
    expect(() => fireEvent.click(tile(container, 'US'))).not.toThrow();
  });
});

describe('GeoMap keyboard', () => {
  const renderGrid = (dir?: 'rtl') =>
    render(
      <div dir={dir}>
        <GeoMap title="Places" tiles={tiles} data={tileData} dimension="Place" />
      </div>,
    );

  const press = (element: HTMLElement, key: string) => {
    act(() => element.focus());
    fireEvent.keyDown(element, { key });
    return document.activeElement as HTMLElement;
  };

  it('moves along the grid with the arrow keys and roves the tab stop', () => {
    const { container } = renderGrid();
    const aa = tile(container, 'AA');
    expect(aa.getAttribute('tabindex')).toBe('0');
    let focused = press(aa, 'ArrowRight');
    expect(focused.dataset.code).toBe('AB');
    expect(focused.getAttribute('tabindex')).toBe('0');
    expect(aa.getAttribute('tabindex')).toBe('-1');
    focused = press(focused, 'ArrowDown');
    // Straight down from AB is the hole, then CB.
    expect(focused.dataset.code).toBe('CB');
    focused = press(focused, 'ArrowLeft');
    expect(focused.dataset.code).toBe('CA');
    focused = press(focused, 'ArrowUp');
    expect(focused.dataset.code).toBe('BA');
    expect(container.querySelectorAll('button[tabindex="0"]')).toHaveLength(1);
  });

  it('goes to the ends with Home and End', () => {
    const { container } = renderGrid();
    let focused = press(tile(container, 'BC'), 'End');
    expect(focused.dataset.code).toBe('CC');
    focused = press(focused, 'Home');
    expect(focused.dataset.code).toBe('AA');
  });

  it('stays at the edge', () => {
    const { container } = renderGrid();
    const focused = press(tile(container, 'AA'), 'ArrowLeft');
    expect(focused.dataset.code).toBe('AA');
  });

  it('never mirrors the arrow keys in RTL', () => {
    const { container } = renderGrid('rtl');
    let focused = press(tile(container, 'AA'), 'ArrowRight');
    expect(focused.dataset.code).toBe('AB');
    focused = press(focused, 'ArrowLeft');
    expect(focused.dataset.code).toBe('AA');
  });

  it('skips tiles without a value', () => {
    const { container } = render(
      <GeoMap
        title="Places"
        tiles={tiles}
        data={tileData.filter((datum) => datum.code !== 'AB')}
        dimension="Place"
      />,
    );
    expect(tile(container, 'AB').tagName).toBe('SPAN');
    const focused = press(tile(container, 'AA'), 'ArrowRight');
    expect(focused.dataset.code).toBe('AC');
  });
});

describe('GeoMap tooltip', () => {
  it('shows the name and value on hover and focus, and hides on Escape', () => {
    const { container } = render(<GeoMap title="Visitors" data={data} dimension="Country" />);
    const root = container.firstElementChild as HTMLElement;
    const tooltip = q(container, 'tooltip')[0]!;
    const us = tile(container, 'US');
    fireEvent.mouseOver(us);
    expect(tooltip.hidden).toBe(false);
    expect(tooltip.textContent).toBe('United States8,240');
    expect(us.getAttribute('data-state')).toBe('active');
    fireEvent.keyDown(root, { key: 'Escape' });
    expect(tooltip.hidden).toBe(true);
    expect(us.hasAttribute('data-state')).toBe(false);
    act(() => tile(container, 'DE').focus());
    expect(tooltip.hidden).toBe(false);
    expect(tooltip.querySelector('strong')!.textContent).toBe('Germany');
  });

  it('closes an open tooltip when the data changes', () => {
    const { container, rerender } = render(<GeoMap title="Visitors" data={data} />);
    const tooltip = q(container, 'tooltip')[0]!;
    fireEvent.mouseOver(tile(container, 'US'));
    expect(tooltip.hidden).toBe(false);
    rerender(<GeoMap title="Visitors" data={[{ code: 'US', value: 9000 }, ...data.slice(1)]} />);
    expect(tooltip.hidden).toBe(true);
  });

  it('closes an open tooltip when its tile is removed', () => {
    const { container, rerender } = render(
      <GeoMap title="Visitors" layout="rank" data={data} dimension="Country" />,
    );
    const tooltip = q(container, 'tooltip')[0]!;
    fireEvent.mouseOver(tile(container, 'US'));
    expect(tooltip.hidden).toBe(false);
    rerender(<GeoMap title="Visitors" layout="rank" data={data.slice(1)} dimension="Country" />);
    expect(container.querySelector('[data-code="US"]')).toBeNull();
    expect(tooltip.hidden).toBe(true);
  });

  it('closes an open tooltip when the dimension turns its tile into a button', () => {
    const { container, rerender } = render(<GeoMap title="Visitors" data={data} />);
    const tooltip = q(container, 'tooltip')[0]!;
    fireEvent.mouseOver(tile(container, 'US'));
    expect(tooltip.hidden).toBe(false);
    rerender(<GeoMap title="Visitors" data={data} dimension="Country" />);
    expect(tile(container, 'US').tagName).toBe('BUTTON');
    expect(tooltip.hidden).toBe(true);
  });

  it('keeps an open tooltip when only the selection changes', () => {
    const { container, rerender } = render(
      <GeoMap title="Visitors" data={data} dimension="Country" />,
    );
    const tooltip = q(container, 'tooltip')[0]!;
    fireEvent.mouseOver(tile(container, 'US'));
    rerender(<GeoMap title="Visitors" data={data} dimension="Country" selected={['US']} />);
    expect(tooltip.hidden).toBe(false);
  });
});

describe('GeoMap states', () => {
  it('greys the map with "No location data" when unknown', () => {
    const { container } = render(<GeoMap title="Visitors" data={[]} state="unknown" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-state')).toBe('unknown');
    expect(q(container, 'message')[0]!.textContent).toBe('No location data');
    expect(q(container, 'message')[0]!.tagName).toBe('P');
    expect(q(container, 'scale')).toHaveLength(0);
    expect(q(container, 'grid')).toHaveLength(1);
  });

  it('greys the map with "Region not available" when unavailable', () => {
    const { container } = render(
      <GeoMap title="Visitors by region" layout="us" data={[]} state="unavailable" />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('data-state')).toBe('unavailable');
    expect(q(container, 'message')[0]!.textContent).toBe('Region not available');
    expect(q(container, 'scale')).toHaveLength(0);
    expect(tile(container, 'US-CA')).not.toBeNull();
  });

  it('has no buttons on a grey map, even with a dimension', () => {
    const { container } = render(
      <GeoMap title="Visitors" data={data} dimension="Country" state="unknown" />,
    );
    expect(container.querySelectorAll('button')).toHaveLength(0);
    expect(screen.getByRole('img', { name: 'Visitors: No location data' })).toBeTruthy();
  });
});

describe('GeoMap layouts and options', () => {
  it('picks the US layout for US states and shows the region code without its country', () => {
    const { container } = render(
      <GeoMap
        title="Visitors by state"
        data={[
          { code: 'US-CA', value: 2140 },
          { code: 'US-TX', value: 1320 },
        ]}
      />,
    );
    expect(tile(container, 'US-CA').textContent).toBe('CA');
    expect(tile(container, 'US-CA').getAttribute('data-tooltip-title')).toBe('California');
    expect(tile(container, 'US-WY').getAttribute('data-step')).toBe('0');
  });

  it('ranks regions without a layout, using their labels', () => {
    const { container } = render(
      <GeoMap
        title="Visitors by state"
        layout="rank"
        data={[
          { code: 'DE-BY', value: 640, label: 'Bayern' },
          { code: 'DE-BE', value: 812, label: 'Berlin' },
        ]}
      />,
    );
    const placed = q(container, 'tile');
    expect(placed.map((each) => each.dataset.code)).toContain('DE-BE');
    expect(tile(container, 'DE-BE').getAttribute('data-tooltip-title')).toBe('Berlin');
  });

  it('reads UK as GB', () => {
    const { container } = render(<GeoMap title="T" data={[{ code: 'uk', value: 5 }]} />);
    expect(tile(container, 'GB').getAttribute('data-step')).not.toBe('0');
  });

  it('prints prefix, suffix, compact notation and the locale', () => {
    const { container, rerender } = render(
      <GeoMap title="T" data={[{ code: 'US', value: 8240 }]} prefix="$" suffix=" USD" />,
    );
    expect(tile(container, 'US').getAttribute('data-tooltip-body')).toBe('$8,240 USD');
    rerender(<GeoMap title="T" data={[{ code: 'US', value: 8240 }]} notation="compact" />);
    expect(tile(container, 'US').getAttribute('data-tooltip-body')).toMatch(/^8\.2k$/i);
    rerender(<GeoMap title="T" data={[{ code: 'US', value: 1234.5 }]} locale="de" />);
    expect(tile(container, 'US').getAttribute('data-tooltip-body')).toBe('1.234,5');
    expect(tile(container, 'US').getAttribute('data-tooltip-title')).toBe('Vereinigte Staaten');
  });

  describe('without a locale', () => {
    /**
     * Makes the runtime's default locale French for `Intl.DisplayNames`, as
     * on a server or browser set to French, while an explicit locale still
     * goes through.
     */
    const withFrenchRuntime = (run: () => void) => {
      const Original = Intl.DisplayNames;
      class French extends Original {
        constructor(locales: Intl.LocalesArgument, options: Intl.DisplayNamesOptions) {
          super(locales === undefined ? ['fr'] : locales, options);
        }
      }
      Object.defineProperty(Intl, 'DisplayNames', { value: French, configurable: true });
      try {
        run();
      } finally {
        Object.defineProperty(Intl, 'DisplayNames', { value: Original, configurable: true });
      }
    };

    it("names countries in English, not in the runtime's locale", () => {
      withFrenchRuntime(() => {
        const { container } = render(
          <GeoMap title="t" data={[{ code: 'DE', value: 2592 }]} dimension="Country" tabular />,
        );
        expect(tile(container, 'DE').getAttribute('aria-label')).toMatch(/^Germany: 2,592\./);
        expect(tile(container, 'DE').getAttribute('data-tooltip-title')).toBe('Germany');
        expect(container.querySelector('tbody th')!.textContent).toBe('Germany');
      });
    });

    it('keeps the compact form of the built-in English values', () => {
      withFrenchRuntime(() => {
        const { container } = render(
          <GeoMap title="t" data={[{ code: 'uk', value: 2600 }]} prefix="$" notation="compact" />,
        );
        expect(tile(container, 'GB').getAttribute('data-tooltip-title')).toBe('United Kingdom');
        expect(tile(container, 'GB').getAttribute('data-tooltip-body')).toBe('$2.6k');
      });
    });

    it("keeps a datum's label and a label from the app's tiles", () => {
      withFrenchRuntime(() => {
        const { container } = render(
          <GeoMap
            title="t"
            tiles={[
              { code: 'DE', row: 0, column: 0, label: 'Deutschland (app)' },
              { code: 'FR', row: 0, column: 1 },
              { code: 'ES', row: 0, column: 2 },
            ]}
            data={[
              { code: 'DE', value: 1 },
              { code: 'FR', value: 2, label: 'Hexagone' },
              { code: 'ES', value: 3 },
            ]}
          />,
        );
        expect(tile(container, 'DE').getAttribute('data-tooltip-title')).toBe('Deutschland (app)');
        expect(tile(container, 'FR').getAttribute('data-tooltip-title')).toBe('Hexagone');
        expect(tile(container, 'ES').getAttribute('data-tooltip-title')).toBe('Spain');
      });
    });

    it('names countries in the given locale', () => {
      withFrenchRuntime(() => {
        const { container } = render(
          <GeoMap
            title="t"
            data={[{ code: 'DE', value: 5 }]}
            dimension="Country"
            locale="de"
            tabular
          />,
        );
        expect(tile(container, 'DE').getAttribute('aria-label')).toMatch(/^Deutschland/);
        expect(container.querySelector('tbody th')!.textContent).toBe('Deutschland');
      });
    });
  });

  it('takes replacement strings and per-part classes', () => {
    const { container } = render(
      <GeoMap
        title="Visitas"
        data={data}
        dimension="País"
        className="extra"
        strings={{
          tile: '{name} — {value}',
          selectHint: 'Pulsa Intro para filtrar por {dimension}.',
          fewer: 'Menos',
          more: 'Más',
        }}
        classes={{ root: 'r', grid: 'g', tile: 't', scale: 's', scaleStep: 'ss', body: 'b' }}
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toBe('apui-card apui-geo-map r extra');
    expect(q(container, 'grid')[0]!.className).toBe('g');
    expect(q(container, 'body')[0]!.className).toBe('b');
    expect(tile(container, 'US').className).toBe('t');
    expect(tile(container, 'US').getAttribute('aria-label')).toBe(
      'United States — 8,240. Pulsa Intro para filtrar por País.',
    );
    expect(q(container, 'scale')[0]!.className).toBe('s');
    expect(q(container, 'scaleStep')[0]!.className).toBe('ss');
    expect(q(container, 'scale')[0]!.firstElementChild!.textContent).toBe('Menos');
  });

  it('names an image map with strings.map, and the grey message with strings', () => {
    render(<GeoMap title="Visitas" data={data} strings={{ map: 'Mapa de {title}' }} />);
    expect(screen.getByRole('img', { name: 'Mapa de Visitas' })).toBeTruthy();
    const { container } = render(
      <GeoMap title="T" data={[]} state="unknown" strings={{ unknown: 'Sin datos' }} />,
    );
    expect(q(container, 'message')[0]!.textContent).toBe('Sin datos');
  });

  it('passes native attributes to the root', () => {
    const { container } = render(<GeoMap title="T" data={data} id="map" aria-busy="true" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.id).toBe('map');
    expect(root.getAttribute('aria-busy')).toBe('true');
  });
});
