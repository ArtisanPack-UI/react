import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  DashboardWidget,
  type DashboardWidgetProps,
} from '../../components/layout/DashboardWidget/DashboardWidget';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof DashboardWidgetProps)[] = [
  'widgetId',
  'title',
  'description',
  'sizes',
  'editing',
  'removable',
  'loading',
  'empty',
  'emptyText',
  'error',
  'actions',
  'footer',
  'emptyState',
  'errorState',
  'classes',
];

const q = (container: HTMLElement, part: string) =>
  container.querySelector<HTMLElement>(`[data-scope="dashboard-widget"][data-part="${part}"]`);

const rootOf = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.apui-dashboard-widget')!;

describe('DashboardWidget', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(DashboardWidget, 'DashboardWidget', {
      declared: { props: declaredProps, events: [] },
      // Each only shows with another prop: the remove button in edit mode, and
      // the empty and error content in their states. The tests below cover each.
      ignoreEffects: ['removable', 'emptyText', 'emptyState', 'errorState'],
    });
  });

  it('renders a group named by its title on its own, with the defaults', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <DashboardWidget
        ref={ref}
        widgetId="revenue"
        title="Revenue"
        className="extra"
        classes={{ root: 'r', body: 'b' }}
      >
        $48,200
      </DashboardWidget>,
    );
    const root = rootOf(container);
    expect(ref.current).toBe(root);
    expect(root.className).toBe('apui-dashboard-widget r extra');
    expect(root.getAttribute('data-scope')).toBe('dashboard-widget');
    expect(root.getAttribute('data-part')).toBe('root');
    expect(root.getAttribute('data-widget-id')).toBe('revenue');
    // A listitem only inside a grid's list (DashboardGrid's tests cover that).
    expect(screen.getByRole('group', { name: 'Revenue' })).toBe(root);
    expect(screen.queryByRole('listitem')).toBeNull();
    expect(q(container, 'title')!.tagName).toBe('H3');
    expect(q(container, 'body')!.textContent).toBe('$48,200');
    expect(q(container, 'body')!.className).toBe('b');
    expect(root.hasAttribute('aria-busy')).toBe(false);
    expect(root.hasAttribute('data-sizes')).toBe(false);
    for (const part of [
      'grip',
      'description',
      'sizeChip',
      'actions',
      'remove',
      'state',
      'footer',
      'resize',
    ]) {
      expect(q(container, part)).toBeNull();
    }
  });

  it('renders the description, actions and footer', () => {
    const { container } = render(
      <DashboardWidget
        widgetId="revenue"
        title="Revenue"
        description="This month"
        actions={<button type="button">Menu</button>}
        footer="Updated 2 minutes ago"
      />,
    );
    expect(q(container, 'description')!.tagName).toBe('P');
    expect(q(container, 'description')!.textContent).toBe('This month');
    expect(q(container, 'actions')!.textContent).toBe('Menu');
    expect(q(container, 'footer')!.textContent).toBe('Updated 2 minutes ago');
  });

  it('emits the sizes it supports as data-sizes', () => {
    const { container } = render(
      <DashboardWidget widgetId="revenue" title="Revenue" sizes={['s', 'm']} />,
    );
    expect(rootOf(container).getAttribute('data-sizes')).toBe('s m');
  });

  it('shows the edit tools on its own when editing', () => {
    const { container } = render(
      <DashboardWidget
        widgetId="revenue"
        title="Revenue"
        editing
        sizes={['m', 'l']}
        actions={<button type="button">Menu</button>}
      >
        content
      </DashboardWidget>,
    );
    const header = q(container, 'header')!;
    expect([...header.children].map((el) => el.getAttribute('data-part'))).toEqual([
      'grip',
      'titleGroup',
      'sizeChip',
      'actions',
      'remove',
    ]);
    const grip = q(container, 'grip')!;
    expect(grip.getAttribute('type')).toBe('button');
    expect(grip.getAttribute('aria-label')).toBe('Move Revenue');
    expect(grip.getAttribute('aria-pressed')).toBe('false');
    expect(document.getElementById(grip.getAttribute('aria-describedby')!)!.textContent).toMatch(
      /^Press Space or Enter/,
    );
    // On its own the chip shows the smallest size the widget supports.
    expect(q(container, 'sizeChip')!.textContent).toBe('Medium');
    expect(q(container, 'sizeChip')!.getAttribute('aria-label')).toBe(
      'Change size of Revenue, now Medium',
    );
    expect(q(container, 'remove')!.getAttribute('aria-label')).toBe('Remove Revenue');
    expect(q(container, 'resize')!.getAttribute('aria-hidden')).toBe('true');
    expect(q(container, 'body')!.hasAttribute('inert')).toBe(true);
  });

  it('hides the remove button when it is not removable', () => {
    const { container } = render(
      <DashboardWidget widgetId="revenue" title="Revenue" editing removable={false} />,
    );
    expect(q(container, 'remove')).toBeNull();
    expect(q(container, 'grip')).not.toBeNull();
  });

  it('shows the loading state and sets aria-busy', () => {
    const { container } = render(
      <DashboardWidget widgetId="revenue" title="Revenue" loading>
        content
      </DashboardWidget>,
    );
    const root = rootOf(container);
    expect(root.getAttribute('aria-busy')).toBe('true');
    expect(root.hasAttribute('data-loading')).toBe(true);
    const state = q(container, 'state')!;
    expect(state.getAttribute('data-state')).toBe('loading');
    expect(state.querySelectorAll('.apui-skeleton')).toHaveLength(3);
    expect(state.querySelector('.apui-sr-only')!.textContent).toBe('Loading');
    expect(q(container, 'body')!.textContent).not.toContain('content');
  });

  it('takes the loading text from loadingLabel', () => {
    const { container } = render(
      <TranslationProvider locale="de" messages={{ Loading: 'Wird geladen' }}>
        <DashboardWidget
          widgetId="revenue"
          title="Revenue"
          loading
          loadingLabel="Fetching revenue"
        />
      </TranslationProvider>,
    );
    expect(q(container, 'state')!.querySelector('.apui-sr-only')!.textContent).toBe(
      'Fetching revenue',
    );
  });

  it('translates the default loading text', () => {
    const { container } = render(
      <TranslationProvider locale="de" messages={{ Loading: 'Wird geladen' }}>
        <DashboardWidget widgetId="revenue" title="Revenue" loading />
      </TranslationProvider>,
    );
    expect(q(container, 'state')!.querySelector('.apui-sr-only')!.textContent).toBe('Wird geladen');
  });

  it('shows the empty state with its text, or the emptyState content', () => {
    const { container, rerender } = render(
      <DashboardWidget widgetId="goals" title="Goals" empty>
        content
      </DashboardWidget>,
    );
    expect(q(container, 'state')!.getAttribute('data-state')).toBe('empty');
    expect(q(container, 'state')!.textContent).toBe('Nothing to show yet.');

    rerender(<DashboardWidget widgetId="goals" title="Goals" empty emptyText="No goals yet." />);
    expect(q(container, 'state')!.textContent).toBe('No goals yet.');

    rerender(
      <DashboardWidget
        widgetId="goals"
        title="Goals"
        empty
        emptyText="No goals yet."
        emptyState={<button type="button">Add a goal</button>}
      />,
    );
    expect(q(container, 'state')!.textContent).toBe('Add a goal');
  });

  it('shows the error message, or the errorState content', () => {
    const { container, rerender } = render(
      <DashboardWidget widgetId="orders" title="Orders" error="Couldn't load orders." empty>
        content
      </DashboardWidget>,
    );
    const state = q(container, 'state')!;
    expect(state.getAttribute('data-state')).toBe('error');
    expect(state.textContent).toBe("Couldn't load orders.");
    expect(state.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');

    rerender(
      <DashboardWidget
        widgetId="orders"
        title="Orders"
        error="Couldn't load orders."
        errorState={<button type="button">Try again</button>}
      />,
    );
    expect(q(container, 'state')!.textContent).toBe('Try again');
  });

  it('leaves errorState and emptyState alone without their states', () => {
    const { container } = render(
      <DashboardWidget widgetId="orders" title="Orders" emptyState="Empty" errorState="Broken">
        content
      </DashboardWidget>,
    );
    expect(q(container, 'state')).toBeNull();
    expect(q(container, 'body')!.textContent).toBe('content');
  });

  it('translates its built-in text', () => {
    const { container } = render(
      <TranslationProvider
        locale="es"
        messages={{
          'Nothing to show yet.': 'Aún no hay nada que mostrar.',
          'Remove {name}': 'Quitar {name}',
        }}
      >
        <DashboardWidget widgetId="goals" title="Metas" editing empty />
      </TranslationProvider>,
    );
    expect(q(container, 'state')!.textContent).toBe('Aún no hay nada que mostrar.');
    expect(q(container, 'remove')!.getAttribute('aria-label')).toBe('Quitar Metas');
  });
});
