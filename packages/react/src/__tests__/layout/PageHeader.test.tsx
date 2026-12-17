import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { loadManifest } from '@artisanpack-ui/manifest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import { PageHeader, type PageHeaderProps } from '../../components/layout/PageHeader/PageHeader';

const declaredProps: (keyof PageHeaderProps)[] = [
  'title',
  'description',
  'level',
  'breadcrumbs',
  'meta',
  'media',
  'actions',
  'tabs',
  'classes',
];

describe('PageHeader', () => {
  it('matches the design-system manifest', async () => {
    // The 1.1 manifest's fixture leaves `media` out of its parts, so the part
    // gate never sees the media part; add it until the manifest does.
    const manifest = loadManifest('PageHeader');
    const withMedia = {
      ...manifest,
      fixture: { ...manifest.fixture, parts: { ...manifest.fixture?.parts, media: 'OR' } },
    };
    await expectReactParity(PageHeader, withMedia, {
      declared: { props: declaredProps, events: [] },
    });
  });

  it('renders the title as the page h1, with every part in order', () => {
    const { container } = render(
      <PageHeader
        title="Dashboard"
        description="Income and profit."
        breadcrumbs="Crumbs"
        meta="Draft"
        media="OR"
        actions={<button type="button">Share</button>}
        tabs="Tabs"
      />,
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Dashboard' }).getAttribute('data-part'),
    ).toBe('title');
    const parts = [...container.querySelectorAll('[data-scope="page-header"]')].map((el) =>
      el.getAttribute('data-part'),
    );
    expect(parts).toEqual([
      'breadcrumbs',
      'row',
      'meta',
      'media',
      'title',
      'description',
      'actions',
      'tabs',
    ]);
  });

  it('renders only the parts it has, and lowers the level', () => {
    const { container } = render(<PageHeader title="Settings" level={2} />);
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
    expect(container.querySelector('[data-part="actions"]')).toBeNull();
    expect(container.querySelector('[data-part="description"]')).toBeNull();
    expect(container.querySelector('[data-part="media"]')).toBeNull();
  });

  it('puts the media between the meta and the title, without naming it', () => {
    const { container } = render(
      <PageHeader title="Olivia Rhye" meta="Active" media={<span data-testid="mark">OR</span>} />,
    );
    const media = container.querySelector('[data-scope="page-header"][data-part="media"]')!;
    expect(media.contains(screen.getByTestId('mark'))).toBe(true);
    expect(media.previousElementSibling?.getAttribute('data-part')).toBe('meta');
    expect(media.nextElementSibling?.getAttribute('data-part')).toBe('title');
    expect(media.hasAttribute('role')).toBe(false);
    expect(media.hasAttribute('aria-label')).toBe(false);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Olivia Rhye');
  });

  it('forwards the ref and classes', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <PageHeader ref={ref} title="T" media="M" classes={{ root: 'r', title: 't', media: 'm' }} />,
    );
    expect(ref.current?.className).toBe('apui-page-header r');
    expect(screen.getByRole('heading').className).toBe('t');
    expect(container.querySelector('[data-part="media"]')?.className).toBe('m');
  });
});
