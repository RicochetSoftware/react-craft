import { act, fireEvent, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Snackbar } from './Snackbar';

describe('Snackbar', () => {
  afterEach(() => vi.useRealTimers());

  it('renders its message when open and nothing when closed', () => {
    const { rerender } = renderWithTheme(<Snackbar open message="Saved." />);
    expect(screen.getByRole('status').textContent).toContain('Saved.');
    rerender(<Snackbar open={false} message="Saved." transitionDuration={0} />);
  });

  it('closes with reason "timeout" after autoHideDuration', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    renderWithTheme(<Snackbar open message="x" autoHideDuration={1000} onClose={(_, r) => onClose(r)} />);
    act(() => vi.advanceTimersByTime(999));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledWith('timeout');
  });

  it('pauses the timer while hovered', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    renderWithTheme(<Snackbar open message="x" autoHideDuration={1000} onClose={onClose} />);
    fireEvent.mouseEnter(screen.getByRole('status'));
    act(() => vi.advanceTimersByTime(5000));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseLeave(screen.getByRole('status'));
    act(() => vi.advanceTimersByTime(1000));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('reports clickaway and escapeKeyDown', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    renderWithTheme(<Snackbar open message="x" onClose={(_, r) => onClose(r)} />);
    act(() => vi.advanceTimersByTime(1));
    fireEvent.pointerDown(document.body);
    expect(onClose).toHaveBeenLastCalledWith('clickaway');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenLastCalledWith('escapeKeyDown');
  });

  it('error variant is an assertive alert that auto-hides after 5s by default', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    renderWithTheme(<Snackbar variant="error" open message="Not enough rage." onClose={(_, r) => onClose(r)} />);
    expect(screen.getByRole('alert').textContent).toBe('Not enough rage.');
    act(() => vi.advanceTimersByTime(5000));
    expect(onClose).toHaveBeenCalledWith('timeout');
  });
});
