import { createRef, useRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkReactParity } from '@artisanpack-ui/testing/react';
import { Outline, type OutlineProps } from '../../components/navigation/Outline/Outline';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof OutlineProps)[] = [
  'items',
  'target',
  'minLevel',
  'maxLevel',
  'layout',
  'open',
  'defaultOpen',
  'offset',
  'idPrefix',
  'title',
  'hideTitle',
  'classes',
];
const declaredEvents: (keyof OutlineProps)[] = ['onOpenChange'];

const items = [
  { id: 'getting-started', label: 'Getting started', level: 2 },
  { id: 'install', label: 'Install', level: 3 },
  { id: 'configure', label: 'Configure', level: 3 },
  { id: 'usage', label: 'Usage', level: 2 },
  { id: 'troubleshooting', label: 'Troubleshooting', level: 2 },
];

const part = (name: string, scope: ParentNode = document) =>
  scope.querySelector<HTMLElement>(`[data-scope="outline"][data-part="${name}"]`)!;
const parts = (name: string, scope: ParentNode = document) => [
  ...scope.querySelectorAll<HTMLElement>(`[data-scope="outline"][data-part="${name}"]`),
];
const linkTexts = () => parts('link').map((link) => link.textContent);

/** The headings an article renders, for the `target` tests. */
function Article({ extra = false }: { extra?: boolean }) {
  return (
    <>
      <h1>Help center</h1>
      <h2>Getting started</h2>
      <h3 id="install">Install</h3>
      <h2>Usage</h2>
      {extra ? <h2>Troubleshooting</h2> : null}
    </>
  );
}

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

describe('Outline parity', () => {
  // Known gap (ArtisanPack-UI/design-system#217): the manifest's fixture is a
  // panel, so the gate never renders the collapsible layout's trigger and icon
  // or sees open take effect. Every other check must pass; drop this list (and
  // use expectReactParity) once a manifest with collapsible fixtures ships.
  const UPSTREAM_GAPS = [
    'prop open: true renders none of open, data-state=open, aria-expanded=true',
    'part trigger: missing [data-scope="outline"][data-part="trigger"]',
    'part icon: missing [data-scope="outline"][data-part="icon"]',
  ];

  it('matches the design-system manifest, apart from the fixture gaps upstream', async () => {
    const problems = await checkReactParity(Outline, 'Outline', {
      declared: { props: declaredProps, events: declaredEvents },
      // items wins over target; target, offset and idPrefix only change what
      // the browser reads after mount and where a jump lands; maxLevel needs
      // an entry deeper than the fixture's level 3 (#217); defaultOpen only
      // shows in the collapsible layout. The tests below cover each.
      ignoreEffects: ['target', 'offset', 'idPrefix', 'maxLevel', 'defaultOpen'],
    });
    expect(problems.sort()).toEqual([...UPSTREAM_GAPS].sort());
  });
});

describe('Outline', () => {
  it('renders a named nav landmark with a nested list from items', () => {
    const ref = createRef<HTMLElement>();
    render(<Outline ref={ref} id="toc" className="extra" items={items} />);
    const nav = screen.getByRole('navigation', { name: 'On this page' });
    expect(ref.current).toBe(nav);
    expect(nav).toBe(part('root'));
    expect(nav).toHaveAttribute('id', 'toc');
    expect(nav).toHaveClass('apui-outline', 'extra');
    expect(nav).toHaveAttribute('data-layout', 'panel');
    expect(nav).not.toHaveAttribute('data-state');
    expect(nav).not.toHaveAttribute('hidden');
    const title = part('title');
    expect(title.tagName).toBe('P');
    expect(nav).toHaveAttribute('aria-labelledby', title.id);
    expect(part('trigger')).toBeNull();
    expect(part('content')).not.toHaveAttribute('hidden');

    const lists = parts('list');
    expect(lists).toHaveLength(2);
    expect(lists[0].tagName).toBe('UL');
    const top = [...lists[0].children] as HTMLElement[];
    expect(top.map((item) => item.getAttribute('data-level'))).toEqual(['2', '2', '2']);
    expect(part('list', top[0])).toBe(lists[1]);
    expect([...lists[1].children].map((item) => item.getAttribute('data-level'))).toEqual([
      '3',
      '3',
    ]);
    expect(linkTexts()).toEqual([
      'Getting started',
      'Install',
      'Configure',
      'Usage',
      'Troubleshooting',
    ]);
    expect(screen.getByRole('link', { name: 'Install' })).toHaveAttribute('href', '#install');
  });

  it('renders the list from items on the server', () => {
    const html = renderToString(<Outline items={items} />);
    expect(html).toContain('href="#getting-started"');
    expect(html).toContain('data-level="3"');
    expect(html).not.toContain('hidden=""');
  });

  it('cleans items: levels outside the range, missing ids or labels, repeats and leading #', () => {
    render(
      <Outline
        items={[
          { id: 'title', label: 'Title', level: 1 },
          { id: '#a', label: 'A', level: 2 },
          { id: '', label: 'No id', level: 2 },
          { id: 'b', label: '', level: 2 },
          { id: 'a', label: 'Repeat', level: 2 },
          { id: 'deep', label: 'Deep', level: 4 },
          { id: 'c', label: 'C' },
        ]}
      />,
    );
    expect(linkTexts()).toEqual(['A', 'C']);
    expect(screen.getByRole('link', { name: 'A' })).toHaveAttribute('href', '#a');
  });

  it('nests a skipped level under the nearest shallower heading and honors minLevel and maxLevel', () => {
    render(
      <Outline
        minLevel={1}
        maxLevel={4}
        items={[
          { id: 'top', label: 'Top', level: 1 },
          { id: 'deep', label: 'Deep', level: 4 },
        ]}
      />,
    );
    const top = parts('item')[0];
    expect(top).toHaveAttribute('data-level', '1');
    expect(part('item', part('list', top))).toHaveAttribute('data-level', '4');
  });

  it('hides the root while there is nothing to list', () => {
    render(<Outline items={[]} />);
    expect(part('root')).toHaveAttribute('hidden');
    expect(part('list')).toBeNull();
  });

  it('takes a title, translates the default, and hides a panel title visually', () => {
    const { unmount } = render(<Outline items={items} title="In this article" hideTitle />);
    expect(screen.getByRole('navigation', { name: 'In this article' })).toBeInTheDocument();
    expect(part('title')).toHaveClass('apui-sr-only');
    unmount();
    render(
      <TranslationProvider locale="de" messages={{ 'On this page': 'Auf dieser Seite' }}>
        <Outline items={items} />
      </TranslationProvider>,
    );
    expect(screen.getByRole('navigation', { name: 'Auf dieser Seite' })).toBeInTheDocument();
    expect(part('title')).not.toHaveClass('apui-sr-only');
  });

  it('keeps the default name for a blank title', () => {
    render(<Outline items={items} title="  " />);
    expect(screen.getByRole('navigation', { name: 'On this page' })).toBeInTheDocument();
  });

  it("keeps a caller's hidden, and hides an empty outline whatever hidden says", () => {
    const { rerender } = render(<Outline items={items} hidden />);
    expect(part('root')).toHaveAttribute('hidden');
    rerender(<Outline items={[]} hidden={false} />);
    expect(part('root')).toHaveAttribute('hidden');
    rerender(<Outline items={items} hidden={false} />);
    expect(part('root')).not.toHaveAttribute('hidden');
  });

  describe('target', () => {
    it('lists the headings of a ref after mount', async () => {
      function Page() {
        const article = useRef<HTMLElement>(null);
        return (
          <>
            <Outline target={article} />
            <article ref={article}>
              <Article />
            </article>
          </>
        );
      }
      render(<Page />);
      await waitFor(() => expect(linkTexts()).toEqual(['Getting started', 'Install', 'Usage']));
      expect(screen.getByRole('heading', { name: 'Getting started' })).toHaveAttribute(
        'id',
        'getting-started',
      );
      expect(screen.getByRole('link', { name: 'Install' })).toHaveAttribute('href', '#install');
      expect(part('root')).not.toHaveAttribute('hidden');
    });

    it('renders nothing for a target on the server', () => {
      const html = renderToString(<Outline target="#article" />);
      expect(html).not.toContain('data-part="link"');
      expect(html).toContain('hidden=""');
    });

    it('lists the headings of an element and a selector, with idPrefix', async () => {
      const article = document.createElement('article');
      article.id = 'doc';
      article.innerHTML = '<h2>Config</h2><h2 id="kept">Kept</h2>';
      document.body.append(article);
      try {
        const { unmount } = render(<Outline target={article} idPrefix="user-content-" />);
        await waitFor(() => expect(linkTexts()).toEqual(['Config', 'Kept']));
        expect(screen.getByRole('link', { name: 'Config' })).toHaveAttribute(
          'href',
          '#user-content-config',
        );
        expect(screen.getByRole('link', { name: 'Kept' })).toHaveAttribute('href', '#kept');
        unmount();
        render(<Outline target="#doc" />);
        await waitFor(() => expect(linkTexts()).toEqual(['Config', 'Kept']));
      } finally {
        article.remove();
      }
    });

    it('builds the list again when the content changes', async () => {
      function Page() {
        const article = useRef<HTMLElement>(null);
        const [extra, setExtra] = useState(false);
        return (
          <>
            <button type="button" onClick={() => setExtra(true)}>
              Add
            </button>
            <Outline target={article} />
            <article ref={article}>
              <Article extra={extra} />
            </article>
          </>
        );
      }
      render(<Page />);
      await waitFor(() => expect(linkTexts()).toHaveLength(3));
      fireEvent.click(screen.getByRole('button', { name: 'Add' }));
      await waitFor(() =>
        expect(linkTexts()).toEqual(['Getting started', 'Install', 'Usage', 'Troubleshooting']),
      );
    });

    it('prefers items over target', async () => {
      function Page() {
        const article = useRef<HTMLElement>(null);
        return (
          <>
            <Outline target={article} items={[{ id: 'only', label: 'Only', level: 2 }]} />
            <article ref={article}>
              <Article />
            </article>
          </>
        );
      }
      render(<Page />);
      await act(async () => {});
      expect(linkTexts()).toEqual(['Only']);
    });
  });

  describe('jumps', () => {
    function Page(props: Partial<OutlineProps>) {
      const article = useRef<HTMLElement>(null);
      return (
        <>
          <Outline target={article} {...props} />
          <article ref={article}>
            <Article />
          </article>
        </>
      );
    }

    it('jumps to the heading, moves focus there and records it in the URL', async () => {
      render(<Page />);
      const link = await screen.findByRole('link', { name: 'Usage' });
      const heading = screen.getByRole('heading', { name: 'Usage' });
      const scroll = vi.fn();
      heading.scrollIntoView = scroll;
      expect(fireEvent.click(link)).toBe(false);
      expect(scroll).toHaveBeenCalled();
      expect(heading).toHaveFocus();
      expect(window.location.hash).toBe('#usage');
      await waitFor(() => expect(link).toHaveAttribute('aria-current', 'location'));
      expect(screen.getByRole('link', { name: 'Install' })).not.toHaveAttribute('aria-current');
    });

    it('lands a jump offset px below the top', async () => {
      render(<Page offset={64} />);
      const link = await screen.findByRole('link', { name: 'Usage' });
      const heading = screen.getByRole('heading', { name: 'Usage' });
      // jsdom's style declaration drops scroll-margin-block-start, so read the write.
      const setProperty = vi.spyOn(heading.style, 'setProperty');
      fireEvent.click(link);
      expect(setProperty).toHaveBeenCalledWith('scroll-margin-block-start', '64px');
    });

    it('keeps the browser meaning of modified clicks', async () => {
      render(<Page />);
      const link = await screen.findByRole('link', { name: 'Usage' });
      for (const modifier of ['ctrlKey', 'metaKey', 'shiftKey', 'altKey']) {
        expect(fireEvent.click(link, { [modifier]: true })).toBe(true);
      }
      expect(screen.getByRole('heading', { name: 'Usage' })).not.toHaveFocus();
      expect(window.location.hash).toBe('');
    });

    it('leaves a link to a missing heading to the browser', () => {
      render(<Outline items={[{ id: 'nowhere', label: 'Nowhere', level: 2 }]} />);
      expect(fireEvent.click(screen.getByRole('link', { name: 'Nowhere' }))).toBe(true);
    });
  });

  describe('collapsible', () => {
    it('renders the title inside a trigger that shows and hides the content', () => {
      const onOpenChange = vi.fn();
      render(<Outline items={items} layout="collapsible" onOpenChange={onOpenChange} />);
      const nav = part('root');
      expect(nav).toHaveAttribute('data-layout', 'collapsible');
      expect(nav).toHaveAttribute('data-state', 'closed');
      const trigger = screen.getByRole('button', { name: 'On this page' });
      expect(trigger).toBe(part('trigger'));
      expect(trigger).toHaveAttribute('type', 'button');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      const content = part('content');
      expect(trigger).toHaveAttribute('aria-controls', content.id);
      expect(content).toHaveAttribute('hidden');
      const title = part('title', trigger);
      expect(title.tagName).toBe('SPAN');
      expect(nav).toHaveAttribute('aria-labelledby', title.id);
      const icon = part('icon', trigger);
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(icon.querySelector('svg')).not.toBeNull();

      fireEvent.click(trigger);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(nav).toHaveAttribute('data-state', 'open');
      expect(content).not.toHaveAttribute('hidden');
      expect(onOpenChange).toHaveBeenLastCalledWith(true);
      fireEvent.click(trigger);
      expect(content).toHaveAttribute('hidden');
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it('always shows the title in the trigger, even with hideTitle', () => {
      render(<Outline items={items} layout="collapsible" hideTitle />);
      expect(part('title')).not.toHaveClass('apui-sr-only');
    });

    it('starts open with defaultOpen', () => {
      render(<Outline items={items} layout="collapsible" defaultOpen />);
      expect(part('root')).toHaveAttribute('data-state', 'open');
      expect(part('content')).not.toHaveAttribute('hidden');
    });

    it('follows a controlled open, and setting it fires nothing', () => {
      const onOpenChange = vi.fn();
      const { rerender } = render(
        <Outline items={items} layout="collapsible" open={false} onOpenChange={onOpenChange} />,
      );
      fireEvent.click(part('trigger'));
      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(part('root')).toHaveAttribute('data-state', 'closed');
      onOpenChange.mockClear();
      rerender(<Outline items={items} layout="collapsible" open onOpenChange={onOpenChange} />);
      expect(part('root')).toHaveAttribute('data-state', 'open');
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it('asks from the controlled open each time when the parent turns requests down', () => {
      const onOpenChange = vi.fn();
      render(
        <Outline items={items} layout="collapsible" open={false} onOpenChange={onOpenChange} />,
      );
      fireEvent.click(part('trigger'));
      fireEvent.click(part('trigger'));
      expect(onOpenChange.mock.calls).toEqual([[true], [true]]);
      expect(part('root')).toHaveAttribute('data-state', 'closed');
    });

    it('asks a controlled parent to close after every jump it turned down', async () => {
      const onOpenChange = vi.fn();
      function Page() {
        const article = useRef<HTMLElement>(null);
        return (
          <>
            <Outline target={article} layout="collapsible" open onOpenChange={onOpenChange} />
            <article ref={article}>
              <Article />
            </article>
          </>
        );
      }
      render(<Page />);
      fireEvent.click(await screen.findByRole('link', { name: 'Usage' }));
      fireEvent.click(screen.getByRole('link', { name: 'Install' }));
      expect(onOpenChange.mock.calls).toEqual([[false], [false]]);
      expect(part('root')).toHaveAttribute('data-state', 'open');
      // A modified click isn't a jump, so it asks nothing.
      fireEvent.click(screen.getByRole('link', { name: 'Usage' }), { metaKey: true });
      expect(onOpenChange).toHaveBeenCalledTimes(2);
    });

    it('closes after a jump and reports it', async () => {
      const onOpenChange = vi.fn();
      function Page() {
        const article = useRef<HTMLElement>(null);
        return (
          <>
            <Outline
              target={article}
              layout="collapsible"
              defaultOpen
              onOpenChange={onOpenChange}
            />
            <article ref={article}>
              <Article />
            </article>
          </>
        );
      }
      render(<Page />);
      fireEvent.click(await screen.findByRole('link', { name: 'Usage' }));
      expect(part('root')).toHaveAttribute('data-state', 'closed');
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('stays a panel, always open, for an unknown layout', () => {
      render(<Outline items={items} layout={'nope' as never} open={false} />);
      expect(part('root')).toHaveAttribute('data-layout', 'panel');
      expect(part('content')).not.toHaveAttribute('hidden');
    });
  });

  it('applies classes to every part', () => {
    render(
      <Outline
        items={items}
        layout="collapsible"
        classes={{
          root: 'r',
          title: 't',
          trigger: 'g',
          icon: 'i',
          content: 'c',
          list: 'l',
          item: 'm',
          link: 'k',
        }}
      />,
    );
    const expected = {
      root: 'r',
      title: 't',
      trigger: 'g',
      icon: 'i',
      content: 'c',
      list: 'l',
      item: 'm',
      link: 'k',
    };
    for (const [name, cls] of Object.entries(expected)) expect(part(name)).toHaveClass(cls);
  });
});
