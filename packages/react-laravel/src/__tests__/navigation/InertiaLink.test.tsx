import { mergeDataIntoQueryString } from '@inertiajs/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { InertiaLink } from '../../navigation/InertiaLink';

// Mock Inertia's Link component. It renders its href as Inertia's real Link
// does (rewritten by mergeDataIntoQueryString, which throws on a malformed URL).
vi.mock('@inertiajs/react', () => ({
  Link: vi.fn(({ children, href, className, ...rest }: Record<string, unknown>) => {
    const url = typeof href === 'object' && href !== null ? (href as { url: string }).url : href;
    const rendered =
      url === undefined ? undefined : mergeDataIntoQueryString('get', url as string, {})[0];
    return (
      <a href={rendered} className={className as string} data-testid="inertia-link" {...rest}>
        {children as React.ReactNode}
      </a>
    );
  }),
}));

/** Hrefs Inertia's Link would render as `javascript:` or `data:`, or throw on, from some page. */
const REWRITTEN_INTO_A_SCHEME = [
  'https:/javascript:alert(1)',
  'http:/javascript:alert(1)',
  'http:javascript:alert(1)',
  ' https://evil.com/javascript:alert(1)',
  'ht\ttps://evil.com/javascript:alert(1)',
  '\\\\evil.com/javascript:alert(1)',
  '.\\javascript:alert(1)',
  // Inertia before 2.0.15 renders these as `javascript:alert(1)`.
  '../javascript:alert(1)',
  './javascript:alert(1)',
  // Inertia before 2.0.9 treats an uppercase scheme as a relative path.
  'HTTPS://evil.com/javascript:alert(1)',
  'https://exa mple.com',
  'http://[bad',
];

const part = (root: Element, name: string) =>
  root.querySelector(`[data-scope="button"][data-part="${name}"]`);

describe('InertiaLink', () => {
  it('renders as a plain link by default, with no button markup', () => {
    render(
      <InertiaLink href="/dashboard" className="nav">
        Dashboard
      </InertiaLink>,
    );
    const link = screen.getByTestId('inertia-link');
    expect(link).toHaveTextContent('Dashboard');
    expect(link).toHaveAttribute('href', '/dashboard');
    expect(link).toHaveAttribute('class', 'nav');
    expect(link).not.toHaveAttribute('data-variant');
  });

  it('renders the design-system Button markup with asButton', () => {
    render(
      <InertiaLink href="/settings" asButton className="extra">
        Settings
      </InertiaLink>,
    );
    const link = screen.getByTestId('inertia-link');
    expect(link).toHaveClass('apui-button', 'extra');
    expect(link).not.toHaveClass('btn');
    expect(link).toHaveAttribute('data-variant', 'solid');
    expect(link).toHaveAttribute('data-color', 'primary');
    expect(link).toHaveAttribute('data-size', 'md');
    expect(part(link, 'label')).toHaveTextContent('Settings');
  });

  it('maps color and size', () => {
    render(
      <InertiaLink href="/save" asButton color="success" size="sm">
        Save
      </InertiaLink>,
    );
    const link = screen.getByTestId('inertia-link');
    expect(link).toHaveAttribute('data-color', 'success');
    expect(link).toHaveAttribute('data-size', 'sm');
    expect(link.className).not.toMatch(/btn-/);
  });

  it.each([
    ['ghost', 'ghost'],
    ['outline', 'outline'],
  ] as const)('maps the 1.x color %s to a neutral %s button', (color, variant) => {
    render(
      <InertiaLink href="/x" asButton color={color}>
        X
      </InertiaLink>,
    );
    const link = screen.getByTestId('inertia-link');
    expect(link).toHaveAttribute('data-variant', variant);
    expect(link).toHaveAttribute('data-color', 'neutral');
  });

  it('takes a design-system variant', () => {
    render(
      <InertiaLink href="/x" asButton variant="soft" color="error">
        X
      </InertiaLink>,
    );
    const link = screen.getByTestId('inertia-link');
    expect(link).toHaveAttribute('data-variant', 'soft');
    expect(link).toHaveAttribute('data-color', 'error');
  });

  it('renders icons in the icon and iconEnd parts around the label', () => {
    render(
      <InertiaLink
        href="/icon"
        asButton
        icon={<span data-testid="icon">+</span>}
        iconRight={<span data-testid="icon-right">→</span>}
      >
        Add
      </InertiaLink>,
    );
    const link = screen.getByTestId('inertia-link');
    expect([...link.children].map((el) => el.getAttribute('data-part'))).toEqual([
      'icon',
      'label',
      'iconEnd',
    ]);
    expect(part(link, 'icon')).toContainElement(screen.getByTestId('icon'));
    expect(part(link, 'iconEnd')).toContainElement(screen.getByTestId('icon-right'));
  });

  it('renders icons before and after the children of a plain link', () => {
    render(
      <InertiaLink
        href="/icon"
        icon={<span data-testid="icon">+</span>}
        iconRight={<span data-testid="icon-right">→</span>}
      >
        <span data-testid="label">Add</span>
      </InertiaLink>,
    );
    const icon = screen.getByTestId('icon');
    const label = screen.getByTestId('label');
    const iconRight = screen.getByTestId('icon-right');
    expect(icon.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(
      label.compareDocumentPosition(iconRight) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("adds the Button's spinner part while loading", () => {
    render(
      <InertiaLink href="/loading" asButton loading>
        Saving
      </InertiaLink>,
    );
    const link = screen.getByTestId('inertia-link');
    expect(link).toHaveAttribute('aria-busy', 'true');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(part(link, 'spinner')).toBeInTheDocument();
    expect(link.querySelector('.loading, .loading-spinner')).toBeNull();
  });

  it('shows a design-system Loading in place of the icon on a plain link', () => {
    render(
      <InertiaLink href="/loading" loading icon={<span data-testid="icon">+</span>}>
        Loading
      </InertiaLink>,
    );
    const link = screen.getByTestId('inertia-link');
    expect(link.querySelector('.apui-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
  });

  it('prevents navigation and the click handler when loading', () => {
    const onClick = vi.fn();
    render(
      <InertiaLink href="/loading" loading onClick={onClick}>
        Loading
      </InertiaLink>,
    );
    const link = screen.getByTestId('inertia-link');
    expect(link).toHaveAttribute('tabindex', '-1');

    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(clickEvent);
    expect(clickEvent.defaultPrevented).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('calls the click handler when not loading', () => {
    const onClick = vi.fn();
    render(
      <InertiaLink href="/x" onClick={onClick}>
        X
      </InertiaLink>,
    );
    fireEvent.click(screen.getByTestId('inertia-link'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  describe('unsafe hrefs', () => {
    it.each([
      'javascript:alert(1)',
      ' JaVa\tScRiPt:alert(1)',
      'data:text/html,<script>x</script>',
      'vbscript:x',
      'foo/../javascript:alert(1)',
      ...REWRITTEN_INTO_A_SCHEME,
      'a/..///evil.com',
    ])("renders an anchor without an href, not Inertia's Link, for %j", (href) => {
      render(
        <InertiaLink href={href} className="nav" method="post" preserveScroll>
          Bad
        </InertiaLink>,
      );
      expect(screen.queryByTestId('inertia-link')).not.toBeInTheDocument();
      const anchor = screen.getByText('Bad').closest('a')!;
      expect(anchor).not.toHaveAttribute('href');
      expect(anchor).toHaveClass('nav');
      // Inertia's visit options don't leak onto the DOM.
      expect(anchor).not.toHaveAttribute('method');
      expect(anchor).not.toHaveAttribute('preserveScroll');
    });

    it('keeps the button markup on a dropped href', () => {
      render(
        <InertiaLink href="javascript:alert(1)" asButton>
          Bad
        </InertiaLink>,
      );
      const anchor = screen.getByText('Bad').closest('a')!;
      expect(anchor).toHaveClass('apui-button');
      expect(anchor).not.toHaveAttribute('href');
    });

    it('drops a { url, method } pair whose url Inertia would turn into a scheme', () => {
      render(
        <InertiaLink href={{ url: 'foo/../javascript:alert(1)', method: 'get' }}>Bad</InertiaLink>,
      );
      expect(screen.queryByTestId('inertia-link')).not.toBeInTheDocument();
    });

    it('drops an unsafe url in a { url, method } pair', () => {
      render(<InertiaLink href={{ url: 'javascript:alert(1)', method: 'get' }}>Bad</InertiaLink>);
      expect(screen.queryByTestId('inertia-link')).not.toBeInTheDocument();
    });

    it.each(['/users', 'https://example.com', '#top', '?page=2', '//cdn.example.com'])(
      "passes %j through to Inertia's Link",
      (href) => {
        render(<InertiaLink href={href}>Ok</InertiaLink>);
        expect(screen.getByTestId('inertia-link')).toHaveAttribute(
          'href',
          mergeDataIntoQueryString('get', href, {})[0],
        );
      },
    );

    it.each([
      'tel:xjavascript:alert(1)',
      'mailto:xjavascript:alert(1)',
      'SMS:Xjavascript:alert(1)',
    ])('renders %j as written, never as the javascript: href Inertia would make of it', (href) => {
      render(<InertiaLink href={href}>Call</InertiaLink>);
      expect(screen.queryByTestId('inertia-link')).not.toBeInTheDocument();
      expect(screen.getByText('Call').closest('a')).toHaveAttribute('href', href);
      expect(document.querySelector('[href^="javascript" i]')).toBeNull();
    });

    it('renders a malformed URL without throwing', () => {
      expect(() => render(<InertiaLink href="https://exa mple.com">x</InertiaLink>)).not.toThrow();
      expect(screen.getByText('x').closest('a')).not.toHaveAttribute('href');
    });
  });

  describe('mailto, tel and sms hrefs', () => {
    it.each(['mailto:a@example.com', 'tel:+15551234', 'sms:+15551234'])(
      "renders %j as a plain anchor, not Inertia's Link",
      (href) => {
        render(
          <InertiaLink href={href} className="nav" method="post" preserveScroll>
            Contact
          </InertiaLink>,
        );
        expect(screen.queryByTestId('inertia-link')).not.toBeInTheDocument();
        const anchor = screen.getByRole('link', { name: 'Contact' });
        expect(anchor).toHaveAttribute('href', href);
        expect(anchor).toHaveClass('nav');
        expect(anchor).not.toHaveAttribute('method');
        expect(anchor).not.toHaveAttribute('preserveScroll');
      },
    );

    it('renders a mailto href in a { url, method } pair as a plain anchor', () => {
      render(<InertiaLink href={{ url: 'mailto:a@example.com', method: 'get' }}>Mail</InertiaLink>);
      expect(screen.queryByTestId('inertia-link')).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Mail' })).toHaveAttribute(
        'href',
        'mailto:a@example.com',
      );
    });

    it('keeps the button markup, the loading state and the click handler', () => {
      const onClick = vi.fn();
      render(
        <InertiaLink href="tel:+15551234" asButton onClick={onClick}>
          Call
        </InertiaLink>,
      );
      const anchor = screen.getByRole('link', { name: 'Call' });
      expect(anchor).toHaveClass('apui-button');
      fireEvent.click(anchor);
      expect(onClick).toHaveBeenCalledOnce();
    });
  });
});
