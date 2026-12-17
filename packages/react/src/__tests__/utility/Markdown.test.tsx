import { createRef, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { renderMarkdown } from '@artisanpack-ui/behavior';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import { Markdown, type MarkdownProps } from '../../components/utility/Markdown/Markdown';

const declaredProps: (keyof MarkdownProps)[] = [
  'source',
  'mode',
  'sanitize',
  'tabsLabel',
  'writeLabel',
  'previewLabel',
  'splitLabel',
  'editorLabel',
  'outputLabel',
  'toolbar',
  'shortcuts',
  'toolbarLabel',
  'heading2Label',
  'heading3Label',
  'boldLabel',
  'italicLabel',
  'bulletListLabel',
  'orderedListLabel',
  'taskListLabel',
  'quoteLabel',
  'codeLabel',
  'linkLabel',
  'linkUrlLabel',
  'classes',
];

const SOURCE = `## Viewing checklist

Bring **photo ID** and proof of income.

- [x] Confirm time with agent
- [ ] Measure the living room

> Viewings run 30 minutes.

| Unit | Rent |
|---|---:|
| 2B | $1,400 |
`;

/** The HTML as the DOM serializes it, so `<br />` compares with `<br>`. */
const serialized = (html: string) => {
  const host = document.createElement('div');
  host.innerHTML = html;
  return host.innerHTML;
};

describe('Markdown', () => {
  it('matches the design-system manifest', async () => {
    // sanitize only changes raw HTML, which the fixture source has none of;
    // the gate's shortcuts sample names no command, and linkUrlLabel only
    // shows once a link is inserted (both are tested below).
    await expectReactParity(Markdown, 'Markdown', {
      declared: { props: declaredProps, events: ['onSourceChange'] },
      ignoreEffects: ['sanitize', 'shortcuts', 'linkUrlLabel'],
    });
  });

  it('renders the shared HTML in the prose root', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<Markdown ref={ref} source={SOURCE} className="extra" />);
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.className).toBe('apui-markdown apui-prose extra');
    expect(root.getAttribute('data-mode')).toBe('preview');
    expect(root.innerHTML).toBe(serialized(renderMarkdown(SOURCE)));
    expect(root.querySelector('h2')!.textContent).toBe('Viewing checklist');
    expect(root.querySelector('th[data-align="end"]')!.textContent).toBe('Rent');
  });

  it('renders task items as disabled, labelled checkboxes', () => {
    render(<Markdown source={SOURCE} />);
    const done = screen.getByRole('checkbox', { name: 'Confirm time with agent' });
    expect(done).toBeDisabled();
    expect(done).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Measure the living room' })).not.toBeChecked();
    expect(done.closest('li')!.getAttribute('data-part')).toBe('task');
  });

  it('escapes raw HTML and drops unsafe URLs, and filters it with sanitize off', () => {
    const source = '<b onclick="x()">b</b> <script>alert(1)</script> [x](javascript:alert(1))';
    const { container: safe } = render(<Markdown source={source} />);
    expect(safe.querySelector('b, script, a')).toBeNull();
    expect(safe.textContent).toContain('<b onclick="x()">b</b>');
    const { container: raw } = render(<Markdown source={source} sanitize={false} />);
    const bold = raw.querySelector('b')!;
    expect(bold.attributes).toHaveLength(0);
    expect(raw.querySelector('script, a')).toBeNull();
  });

  it('opens split mode on the split tab with one Textarea beside the preview', () => {
    const { container } = render(<Markdown source={SOURCE} mode="split" />);
    const root = container.firstElementChild!;
    expect(root.className).toBe('apui-markdown');
    expect(root.getAttribute('data-mode')).toBe('split');
    expect(screen.getByRole('tablist', { name: 'Markdown mode' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Split' })).toHaveAttribute('aria-selected', 'true');
    expect(container.querySelectorAll('textarea')).toHaveLength(1);
    const split = root.querySelector('[data-scope="markdown"][data-part="split"]')!;
    expect(split.querySelector('[data-part="editor"] textarea')).toHaveValue(SOURCE);
    const preview = screen.getByRole('region', { name: 'Rendered preview' });
    expect(preview.className).toBe('apui-prose');
    expect(preview.querySelector('h2')).not.toBeNull();
    // It scrolls inside the split row, so the keyboard can reach it.
    expect(preview.getAttribute('tabindex')).toBe('0');
    expect(screen.getByRole('textbox', { name: 'Markdown source' })).toBeInTheDocument();
  });

  it('switches tabs and keeps the draft', async () => {
    render(<Markdown source="# One" mode="write" />);
    const textarea = screen.getByRole('textbox', { name: 'Markdown source' });
    fireEvent.change(textarea, { target: { value: '# Two' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('tab', { name: 'Preview' }));
    });
    expect(screen.queryByRole('textbox')).toBeNull();
    const preview = screen.getByRole('region', { name: 'Rendered preview' });
    expect(preview.innerHTML).toBe('<h1>Two</h1>\n');
    expect(preview.hasAttribute('tabindex')).toBe(false);
  });

  it('reports edits with onSourceChange and follows a controlled source', () => {
    const onSourceChange = vi.fn();
    function Controlled() {
      const [source, setSource] = useState('a');
      return (
        <Markdown
          source={source}
          mode="split"
          onSourceChange={(next) => {
            onSourceChange(next);
            setSource(next.toUpperCase());
          }}
        />
      );
    }
    render(<Controlled />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'b' } });
    expect(onSourceChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('textbox')).toHaveValue('B');
    expect(screen.getByRole('region').innerHTML).toBe('<p>B</p>\n');
  });

  it('keeps a rejected controlled edit out of the editor and the preview', () => {
    const onSourceChange = vi.fn();
    render(<Markdown source="kept" mode="split" onSourceChange={onSourceChange} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'rejected' } });
    expect(onSourceChange).toHaveBeenCalledWith('rejected');
    expect(screen.getByRole('textbox')).toHaveValue('kept');
    expect(screen.getByRole('region').innerHTML).toBe('<p>kept</p>\n');
  });

  it('shows the draft when the parent switches from write to preview', () => {
    const { rerender, container } = render(<Markdown source="# One" mode="write" />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '# Draft' } });
    rerender(<Markdown source="# One" mode="preview" />);
    expect(container.firstElementChild!.innerHTML).toBe('<h1>Draft</h1>\n');
    // A new source still replaces the draft.
    rerender(<Markdown source="# New" mode="preview" />);
    expect(container.firstElementChild!.innerHTML).toBe('<h1>New</h1>\n');
  });

  it('renders nothing while only the Write tab shows', async () => {
    const behavior = await import('@artisanpack-ui/behavior');
    const spy = vi.spyOn(behavior, 'renderMarkdown');
    render(<Markdown source="# One" mode="write" />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '# Two' } });
    expect(spy).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.click(screen.getByRole('tab', { name: 'Split' }));
    });
    expect(spy).toHaveBeenLastCalledWith('# Two', { sanitize: true });
    spy.mockRestore();
  });

  it('takes translated labels and per-part classes', () => {
    const { container } = render(
      <Markdown
        source="x"
        mode="split"
        tabsLabel="Modo"
        writeLabel="Escribir"
        previewLabel="Vista previa"
        splitLabel="Dividir"
        editorLabel="Fuente"
        outputLabel="Vista"
        classes={{ root: 'r', editor: 'e', preview: 'p', split: 's' }}
      />,
    );
    expect(screen.getByRole('tablist', { name: 'Modo' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Escribir',
      'Vista previa',
      'Dividir',
    ]);
    expect(screen.getByRole('textbox', { name: 'Fuente' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Vista' }).className).toBe('apui-prose p');
    expect(container.firstElementChild!.className).toBe('apui-markdown r');
    expect(container.querySelector('[data-part="editor"]')!.className).toBe('e');
    expect(container.querySelector('[data-part="split"]')!.className).toBe('s');
  });

  it('renders nothing inside for an empty source', () => {
    const { container } = render(<Markdown />);
    expect(container.firstElementChild!.innerHTML).toBe('');
  });
});

describe('Markdown toolbar', () => {
  const buttons = () => [
    ...document.querySelectorAll<HTMLButtonElement>('[data-scope="markdown"][data-part="button"]'),
  ];

  it('renders the default toolbar between the tabs and the source', () => {
    const { container } = render(<Markdown source="x" mode="write" />);
    const toolbar = screen.getByRole('toolbar', { name: 'Formatting' });
    expect(toolbar.getAttribute('data-part')).toBe('toolbar');
    const textarea = screen.getByRole('textbox', { name: 'Markdown source' });
    expect(toolbar.getAttribute('aria-controls')).toBe(textarea.id);
    expect(buttons().map((button) => button.getAttribute('data-command'))).toEqual([
      'heading2',
      'heading3',
      'bold',
      'italic',
      'bulletList',
      'orderedList',
      'taskList',
      'quote',
      'code',
      'link',
    ]);
    expect(toolbar.querySelectorAll('[data-part="divider"]')).toHaveLength(3);
    expect(buttons().map((button) => button.tabIndex)).toEqual([
      0, -1, -1, -1, -1, -1, -1, -1, -1, -1,
    ]);
    const bold = screen.getByRole('button', { name: 'Bold' });
    expect(bold.getAttribute('aria-keyshortcuts')).toBe('Meta+B Control+B');
    expect(bold.querySelector('svg')).not.toBeNull();
    // Tabs, then the toolbar, then the source.
    const order = [...container.querySelectorAll('[role="tablist"], [role="toolbar"], textarea')];
    expect(
      order.map((el) =>
        el.tagName.toLowerCase() === 'textarea' ? 'source' : el.getAttribute('role'),
      ),
    ).toEqual(['tablist', 'toolbar', 'source']);
  });

  it('shows each label and its shortcut keys in a tooltip', () => {
    render(<Markdown source="x" mode="write" />);
    const tooltips = [...document.querySelectorAll('.apui-tooltip')];
    const bold = tooltips.find((tooltip) => tooltip.textContent?.startsWith('Bold'))!;
    expect([...bold.querySelectorAll('kbd')].map((kbd) => kbd.textContent)).toEqual(['Ctrl', 'B']);
  });

  it('renders a custom toolbar, and none when it is turned off', () => {
    const { rerender } = render(
      <Markdown source="x" mode="split" toolbar={['bold', '|', '|', 'link', 'nope', '|']} />,
    );
    expect(buttons().map((button) => button.getAttribute('data-command'))).toEqual([
      'bold',
      'link',
    ]);
    expect(document.querySelectorAll('[data-part="divider"]')).toHaveLength(1);
    rerender(<Markdown source="x" mode="split" toolbar={false} />);
    expect(screen.queryByRole('toolbar')).toBeNull();
    rerender(<Markdown source="x" mode="split" toolbar="none" />);
    expect(screen.queryByRole('toolbar')).toBeNull();
    rerender(<Markdown source="x" mode="preview" />);
    expect(screen.queryByRole('toolbar')).toBeNull();
  });

  it('runs a command on the selection and reports the edit', () => {
    const onSourceChange = vi.fn();
    function Controlled() {
      const [source, setSource] = useState('hello');
      return (
        <Markdown
          source={source}
          mode="write"
          onSourceChange={(next) => {
            onSourceChange(next);
            setSource(next);
          }}
        />
      );
    }
    render(<Controlled />);
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');
    textarea.setSelectionRange(0, 5);
    fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
    expect(onSourceChange).toHaveBeenCalledTimes(1);
    expect(onSourceChange).toHaveBeenCalledWith('**hello**');
    expect(textarea).toHaveValue('**hello**');
  });

  it('keeps focus in the source when a button is pressed', () => {
    render(<Markdown source="x" mode="write" />);
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    screen.getByRole('button', { name: 'Bold' }).dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('runs the default shortcuts in the source, and the remapped and disabled ones', () => {
    const { unmount } = render(<Markdown source="hello" mode="write" />);
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');
    textarea.setSelectionRange(0, 5);
    fireEvent.keyDown(textarea, { key: 'b', code: 'KeyB', ctrlKey: true });
    expect(textarea).toHaveValue('**hello**');
    unmount();

    render(
      <Markdown source="hello" mode="write" shortcuts={{ bold: 'mod+shift+b', italic: false }} />,
    );
    const remapped = screen.getByRole<HTMLTextAreaElement>('textbox');
    expect(remapped).toHaveValue('hello');
    expect(screen.getByRole('button', { name: 'Bold' }).getAttribute('aria-keyshortcuts')).toBe(
      'Meta+Shift+B Control+Shift+B',
    );
    expect(screen.getByRole('button', { name: 'Italic' }).hasAttribute('aria-keyshortcuts')).toBe(
      false,
    );
    remapped.setSelectionRange(0, 5);
    const plain = fireEvent.keyDown(remapped, { key: 'b', code: 'KeyB', ctrlKey: true });
    expect(plain).toBe(true);
    expect(remapped).toHaveValue('hello');
    fireEvent.keyDown(remapped, { key: 'i', code: 'KeyI', ctrlKey: true });
    expect(remapped).toHaveValue('hello');
    const handled = fireEvent.keyDown(remapped, {
      key: 'B',
      code: 'KeyB',
      ctrlKey: true,
      shiftKey: true,
    });
    expect(handled).toBe(false);
    expect(remapped).toHaveValue('**hello**');
  });

  it('inserts a link with the translated placeholder URL', () => {
    render(<Markdown source="" mode="write" linkUrlLabel="enlace" />);
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');
    fireEvent.click(screen.getByRole('button', { name: 'Link' }));
    expect(textarea.value).toContain('(enlace)');
  });

  it('moves focus with roving tab stops, and Escape returns to the source', () => {
    render(<Markdown source="x" mode="write" />);
    const textarea = screen.getByRole('textbox');
    textarea.focus();
    fireEvent.keyDown(textarea, { key: 'T', code: 'KeyT', altKey: true, shiftKey: true });
    const [first, second] = buttons();
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(second);
    expect(second!.tabIndex).toBe(0);
    expect(first!.tabIndex).toBe(-1);
    fireEvent.keyDown(second!, { key: 'End' });
    expect(document.activeElement).toBe(buttons().at(-1));
    fireEvent.keyDown(document.activeElement!, { key: 'Home' });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first!, { key: 'Escape' });
    expect(document.activeElement).toBe(textarea);
  });

  it('flips the arrows in RTL', () => {
    // jsdom doesn't inherit `direction`, which the roving helper reads.
    const original = window.getComputedStyle;
    const spy = vi
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((element, pseudo) =>
        Object.assign(original(element, pseudo), { direction: 'rtl' }),
      );
    render(<Markdown source="x" mode="write" />);
    const [first, second] = buttons();
    first!.focus();
    fireEvent.keyDown(first!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(second);
    fireEvent.keyDown(second!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(first);
    spy.mockRestore();
  });

  it('runs a shortcut from the toolbar on the source', () => {
    render(<Markdown source="hello" mode="write" />);
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');
    textarea.setSelectionRange(0, 5);
    const [first] = buttons();
    first!.focus();
    fireEvent.keyDown(first!, { key: 'i', code: 'KeyI', ctrlKey: true });
    expect(textarea).toHaveValue('_hello_');
  });

  it('renders the toolbar through renderToolbar', () => {
    render(
      <Markdown
        source="hello"
        mode="write"
        renderToolbar={(toolbar) => <div data-testid="dock">{toolbar}</div>}
      />,
    );
    const toolbar = screen.getByRole('toolbar');
    expect(screen.getByTestId('dock').contains(toolbar)).toBe(true);
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');
    textarea.focus();
    fireEvent.keyDown(textarea, { key: 'T', code: 'KeyT', altKey: true, shiftKey: true });
    expect(document.activeElement).toBe(buttons()[0]);
  });

  it('renders a command listed twice without a key clash', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<Markdown source="x" mode="write" toolbar={['bold', 'bold']} />);
    const clashes = error.mock.calls.filter((call) => String(call[0]).includes('same key'));
    error.mockRestore();
    expect(clashes).toEqual([]);
    expect(buttons()).toHaveLength(2);
  });

  it('reports a repeated edit the parent rejected each time', () => {
    const onSourceChange = vi.fn();
    render(<Markdown source="hello" mode="write" onSourceChange={onSourceChange} />);
    const textarea = screen.getByRole('textbox');
    for (let attempt = 0; attempt < 3; attempt += 1) {
      fireEvent.change(textarea, { target: { value: 'hello!' } });
    }
    expect(onSourceChange).toHaveBeenCalledTimes(3);
    expect(textarea).toHaveValue('hello');
  });

  it('puts the source back when the parent rejects a toolbar command, every time', () => {
    const onSourceChange = vi.fn();
    render(<Markdown source="hello" mode="write" onSourceChange={onSourceChange} />);
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');
    for (let attempt = 0; attempt < 2; attempt += 1) {
      textarea.setSelectionRange(0, 5);
      fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
      expect(textarea.value).toBe('hello');
    }
    expect(onSourceChange).toHaveBeenCalledTimes(2);
    expect(onSourceChange).toHaveBeenLastCalledWith('**hello**');
  });

  it("edits through the browser's insertText where it has one, reporting once", () => {
    // jsdom has no editing commands; stand one in that inserts like a browser,
    // so the toolbar takes the insertText path (the one that joins undo).
    const execCommand = vi.fn((command: string, _ui?: boolean, text?: string) => {
      const textarea = document.activeElement as HTMLTextAreaElement;
      if (command !== 'insertText' || !(textarea instanceof HTMLTextAreaElement)) return false;
      const { selectionStart, selectionEnd, value } = textarea;
      textarea.value = value.slice(0, selectionStart) + (text ?? '') + value.slice(selectionEnd);
      textarea.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
      return true;
    });
    Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });
    const onSourceChange = vi.fn();
    function Controlled() {
      const [source, setSource] = useState('hello');
      return (
        <Markdown
          source={source}
          mode="write"
          onSourceChange={(next) => {
            onSourceChange(next);
            setSource(next);
          }}
        />
      );
    }
    render(<Controlled />);
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');
    textarea.setSelectionRange(0, 5);
    fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
    expect(execCommand).toHaveBeenCalledWith('insertText', false, '**hello**');
    expect(onSourceChange).toHaveBeenCalledTimes(1);
    expect(textarea).toHaveValue('**hello**');
    delete (document as { execCommand?: unknown }).execCommand;
  });

  it('takes translated toolbar labels', () => {
    render(
      <Markdown
        source="x"
        mode="write"
        toolbarLabel="Formato"
        heading2Label="Título 2"
        heading3Label="Título 3"
        boldLabel="Negrita"
        italicLabel="Cursiva"
        bulletListLabel="Viñetas"
        orderedListLabel="Numerada"
        taskListLabel="Tareas"
        quoteLabel="Cita"
        codeLabel="Código"
        linkLabel="Enlace"
        classes={{ toolbar: 't', button: 'b', divider: 'd' }}
      />,
    );
    const toolbar = screen.getByRole('toolbar', { name: 'Formato' });
    expect(toolbar.className).toBe('t');
    expect(buttons().map((button) => button.getAttribute('aria-label'))).toEqual([
      'Título 2',
      'Título 3',
      'Negrita',
      'Cursiva',
      'Viñetas',
      'Numerada',
      'Tareas',
      'Cita',
      'Código',
      'Enlace',
    ]);
    expect(buttons()[0]!.className).toBe('b');
    expect(toolbar.querySelector('[data-part="divider"]')!.className).toBe('d');
  });

  it('links the split panes while split mode shows, and syncs after an edit', async () => {
    const behavior = await import('@artisanpack-ui/behavior');
    const stop = vi.fn();
    const sync = vi.fn();
    const spy = vi
      .spyOn(behavior, 'linkMarkdownScroll')
      .mockImplementation(() => Object.assign(stop, { sync }));
    render(<Markdown source="# One" mode="split" />);
    expect(spy).toHaveBeenCalledTimes(1);
    const [source, preview] = spy.mock.calls[0]!;
    expect(source).toBe(screen.getByRole('textbox'));
    expect(preview).toBe(screen.getByRole('region'));
    sync.mockClear();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '# Two' } });
    expect(sync).toHaveBeenCalled();
    await act(async () => {
      fireEvent.click(screen.getByRole('tab', { name: 'Write' }));
    });
    expect(stop).toHaveBeenCalled();
    spy.mockRestore();
  });
});
