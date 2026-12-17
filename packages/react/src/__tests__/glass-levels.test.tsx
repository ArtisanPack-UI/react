import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Table } from '../components/data/Table/Table';
import { Alert } from '../components/feedback/Alert/Alert';
import { Toast } from '../components/feedback/Toast/Toast';
import { Card } from '../components/layout/Card/Card';
import { Dialog } from '../components/layout/Dialog/Dialog';
import { Drawer } from '../components/layout/Drawer/Drawer';
import { DropdownMenu } from '../components/layout/DropdownMenu/DropdownMenu';
import { Modal } from '../components/layout/Modal/Modal';
import { UserMenu } from '../components/layout/UserMenu/UserMenu';
import { Navbar } from '../components/navigation/Navbar/Navbar';

/** The three glass levels (D-089), each emitted unchanged as `data-surface`. */
const LEVELS = ['glass-subtle', 'glass', 'glass-strong'] as const;
type Level = (typeof LEVELS)[number];

/** Each component that takes a glass surface, and the element that carries it. */
const COMPONENTS: [string, (surface: Level) => ReactElement, string][] = [
  ['Card', (surface) => <Card surface={surface} />, '.apui-card'],
  [
    'Dialog',
    (surface) => <Dialog open portal={false} surface={surface} title="T" />,
    '.apui-dialog',
  ],
  [
    'Modal',
    (surface) => <Modal open onClose={vi.fn()} portal={false} surface={surface} title="T" />,
    '.apui-dialog',
  ],
  [
    'Drawer',
    (surface) => <Drawer open portal={false} surface={surface} title="T" />,
    '.apui-drawer',
  ],
  [
    'DropdownMenu',
    (surface) => <DropdownMenu portal={false} label="Options" surface={surface} />,
    '.apui-dropdown-menu',
  ],
  ['Navbar', (surface) => <Navbar surface={surface} label="Primary" />, '.apui-navbar'],
  ['Alert', (surface) => <Alert surface={surface} title="Heads up" />, '.apui-alert'],
  [
    'Table',
    (surface) => (
      <Table
        surface={surface}
        headers={[{ key: 'name', label: 'Name' }]}
        rows={[{ id: 1, name: 'A' }]}
      />
    ),
    '.apui-table',
  ],
  ['Toast', (surface) => <Toast surface={surface} title="Saved" />, '.apui-toast'],
  [
    'UserMenu',
    (surface) => <UserMenu portal={false} user={{ name: 'Olivia Rhye' }} surface={surface} />,
    '.apui-user-menu',
  ],
];

describe('glass levels', () => {
  describe.each(COMPONENTS)('%s', (_name, ui, selector) => {
    it.each(LEVELS)('emits surface="%s" as data-surface', (surface) => {
      render(ui(surface));
      const element = document.querySelector(selector);
      expect(element).not.toBeNull();
      expect(element).toHaveAttribute('data-surface', surface);
    });
  });
});
