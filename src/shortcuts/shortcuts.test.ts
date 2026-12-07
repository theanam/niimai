import { matchShortcut, shortcutLabel } from './shortcuts';

const key = (k: string, mods: Partial<KeyboardEvent> = {}, target: EventTarget | null = document.body) =>
  ({ key: k, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, target, ...mods }) as KeyboardEvent;

describe('shortcuts', () => {
  it('maps Cmd shortcuts on macOS', () => {
    expect(matchShortcut(key('n', { metaKey: true }), true)?.action).toBe('new');
    expect(matchShortcut(key('s', { metaKey: true }), true)?.action).toBe('save');
    expect(matchShortcut(key('S', { metaKey: true, shiftKey: true }), true)?.action).toBe('saveAs');
    expect(matchShortcut(key('z', { metaKey: true, shiftKey: true }), true)?.action).toBe('redo');
    expect(matchShortcut(key('n', { ctrlKey: true }), true)).toBeNull();
  });

  it('maps Ctrl shortcuts elsewhere, including Ctrl+Y for redo', () => {
    expect(matchShortcut(key('o', { ctrlKey: true }), false)?.action).toBe('open');
    expect(matchShortcut(key('p', { ctrlKey: true }), false)?.action).toBe('print');
    expect(matchShortcut(key('y', { ctrlKey: true }), false)?.action).toBe('redo');
  });

  it('selects everything with Mod+A, but not inside a text field', () => {
    expect(matchShortcut(key('a', { metaKey: true }), true)?.action).toBe('selectAll');
    expect(matchShortcut(key('a', { ctrlKey: true }), false)?.action).toBe('selectAll');
    expect(matchShortcut(key('a', { metaKey: true }, document.createElement('textarea')), true)).toBeNull();
  });

  it('groups with Mod+G, ungroups with Mod+Shift+G and locks with Mod+Shift+L', () => {
    expect(matchShortcut(key('g', { metaKey: true }), true)?.action).toBe('group');
    expect(matchShortcut(key('G', { ctrlKey: true, shiftKey: true }), false)?.action).toBe('ungroup');
    expect(matchShortcut(key('L', { metaKey: true, shiftKey: true }), true)?.action).toBe('lock');
    expect(matchShortcut(key('l', { metaKey: true }), true)?.action).toBe('library');
    expect(matchShortcut(key('g', { metaKey: true }, document.createElement('input')), true)).toBeNull();
  });

  it('makes text bold with Mod+B and italic with Mod+I, even while typing', () => {
    expect(matchShortcut(key('b', { metaKey: true }), true)?.action).toBe('bold');
    expect(matchShortcut(key('i', { ctrlKey: true }), false)?.action).toBe('italic');
    expect(matchShortcut(key('b', { metaKey: true }, document.createElement('textarea')), true)?.action).toBe('bold');
    expect(matchShortcut(key('B', { metaKey: true, shiftKey: true }), true)).toBeNull();
  });

  it('keeps native editing shortcuts inside text fields', () => {
    const input = document.createElement('input');
    expect(matchShortcut(key('z', { metaKey: true }, input), true)).toBeNull();
    expect(matchShortcut(key('Backspace', {}, input), true)).toBeNull();
    expect(matchShortcut(key('s', { metaKey: true }, input), true)?.action).toBe('save');
  });

  it('nudges with arrows, further with shift', () => {
    expect(matchShortcut(key('ArrowLeft'), true)).toEqual({ action: 'nudge', dx: -0.1, dy: 0 });
    expect(matchShortcut(key('ArrowDown', { shiftKey: true }), true)).toEqual({ action: 'nudge', dx: 0, dy: 1 });
  });

  it('deletes and deselects', () => {
    expect(matchShortcut(key('Delete'), true)?.action).toBe('delete');
    expect(matchShortcut(key('Escape'), true)?.action).toBe('deselect');
    expect(matchShortcut(key('Enter'), true)?.action).toBe('edit');
    expect(matchShortcut(key('Enter', {}, document.createElement('textarea')), true)).toBeNull();
  });

  it('formats labels per platform', () => {
    expect(shortcutLabel('Mod+Shift+S', true)).toBe('⌘⇧S');
    expect(shortcutLabel('Mod+Shift+S', false)).toBe('Ctrl+Shift+S');
  });

  it('maps the page zoom keys to canvas zoom', () => {
    expect(matchShortcut(key('=', { metaKey: true }), true)?.action).toBe('zoomIn');
    expect(matchShortcut(key('+', { ctrlKey: true, shiftKey: true }), false)?.action).toBe('zoomIn');
    expect(matchShortcut(key('-', { metaKey: true }), true)?.action).toBe('zoomOut');
    expect(matchShortcut(key('0', { ctrlKey: true }), false)?.action).toBe('zoomFit');
  });
});
