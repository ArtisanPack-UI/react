import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { InertiaBreadcrumbs } from '../../navigation/InertiaBreadcrumbs';

vi.mock('@inertiajs/react', () => ({
  Link: vi.fn(
    ({
      children,
      href,
      ...rest
    }: {
      children: React.ReactNode;
      href: string;
      [key: string]: unknown;
    }) => (
      <a href={href} data-testid={`inertia-link-${href}`} {...rest}>
        {children}
      </a>
    ),
  ),
}));

describe('InertiaBreadcrumbs', () => {
  it('renders breadcrumb items with Inertia Links', () => {
    render(
      <InertiaBreadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Products', href: '/products' },
          { label: 'Detail' },
        ]}
      />,
    );

    expect(screen.getByTestId('inertia-link-/')).toHaveTextContent('Home');
    expect(screen.getByTestId('inertia-link-/products')).toHaveTextContent('Products');
    expect(screen.getByText('Detail')).toBeInTheDocument();
  });

  it('renders last item as text without a link', () => {
    render(
      <InertiaBreadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Current Page' }]} />,
    );

    expect(screen.getByText('Current Page')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Current Page' })).not.toBeInTheDocument();
  });

  it('has proper navigation aria label', () => {
    render(<InertiaBreadcrumbs items={[{ label: 'Home', href: '/' }]} />);

    expect(screen.getByRole('navigation')).toHaveAttribute('aria-label', 'Breadcrumb');
  });

  it('renders the design-system Breadcrumbs markup, with the Inertia links as its link parts', () => {
    const { container } = render(
      <InertiaBreadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Users' }]} />,
    );
    expect(screen.getByRole('navigation')).toHaveClass('apui-breadcrumbs');
    const link = screen.getByTestId('inertia-link-/');
    expect(link).toHaveAttribute('data-scope', 'breadcrumbs');
    expect(link).toHaveAttribute('data-part', 'link');
    expect(container.querySelector('.breadcrumbs, .text-sm, ul')).toBeNull();
  });

  it.each([
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,x',
    'foo/../javascript:alert(1)',
  ])('renders an item with an unsafe href (%j) as text, not a link', (href) => {
    render(<InertiaBreadcrumbs items={[{ label: 'Bad', href }, { label: 'Current' }]} />);
    expect(screen.queryByRole('link', { name: 'Bad' })).not.toBeInTheDocument();
    expect(screen.getByText('Bad').closest('a')).toBeNull();
    expect(document.querySelector('[href^="javascript" i]')).toBeNull();
  });

  it('keeps allowed schemes as Inertia links', () => {
    render(
      <InertiaBreadcrumbs
        items={[{ label: 'Site', href: 'https://example.com' }, { label: 'Current' }]}
      />,
    );
    expect(screen.getByTestId('inertia-link-https://example.com')).toBeInTheDocument();
  });
});
