import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initTheme, readStoredTheme, useTheme } from './theme';

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  useTheme.setState({ theme: 'light' });
});

afterEach(() => vi.restoreAllMocks());

describe('theme', () => {
  it('is light by default and leaves the page without a theme attribute', () => {
    expect(readStoredTheme()).toBe('light');
    initTheme();
    expect(document.documentElement).not.toHaveAttribute('data-theme');
  });

  it('switches to dark, marks the page and remembers the choice', () => {
    useTheme.getState().toggle();
    expect(useTheme.getState().theme).toBe('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(window.localStorage.getItem('lis.theme')).toBe('dark');
    expect(readStoredTheme()).toBe('dark');
  });

  it('switches back to light and removes the attribute', () => {
    useTheme.getState().setTheme('dark');
    useTheme.getState().toggle();
    expect(useTheme.getState().theme).toBe('light');
    expect(document.documentElement).not.toHaveAttribute('data-theme');
  });

  it('applies the stored theme before the first render', () => {
    window.localStorage.setItem('lis.theme', 'dark');
    useTheme.setState({ theme: readStoredTheme() });
    initTheme();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('ignores a stored value it does not know', () => {
    window.localStorage.setItem('lis.theme', 'neon');
    expect(readStoredTheme()).toBe('light');
  });

  it('still works when the browser refuses storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(readStoredTheme()).toBe('light');
    useTheme.getState().setTheme('dark');
    expect(useTheme.getState().theme).toBe('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });
});
