import { act, screen } from '@testing-library/react';
import { renderWithTheme, testTheme } from '../../../test/render';
import { ThemeProvider } from '../../theme/ThemeProvider';
import { LinearProgress } from './LinearProgress';
import { CircularProgress } from '../CircularProgress/CircularProgress';

describe('LinearProgress', () => {
  it('exposes determinate values to assistive tech', () => {
    renderWithTheme(<LinearProgress variant="determinate" value={42} label="42 / 100" />);
    const bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe('42');
    expect(screen.getByText('42 / 100')).toBeTruthy();
  });

  it('clamps the fill width and omits aria-valuenow when indeterminate', () => {
    const { container, rerender } = renderWithTheme(<LinearProgress variant="determinate" value={150} />);
    // the bar texture is uncovered by its clip box, not stretched
    expect((container.querySelector('.rc-lp__bar--value')!.parentElement as HTMLElement).style.width).toBe('100%');
    rerender(<LinearProgress />);
    expect(screen.getByRole('progressbar').hasAttribute('aria-valuenow')).toBe(false);
  });

  it('maps power colors to theme variables', () => {
    const { container } = renderWithTheme(<LinearProgress variant="determinate" value={10} color="mana" />);
    expect((container.querySelector('.rc-lp') as HTMLElement).style.getPropertyValue('--lp-color')).toBe('var(--rc-power-mana)');
  });

  it('cast bar shows a spark mid-cast and flashes on completion', () => {
    const { container, rerender } = renderWithTheme(<LinearProgress variant="cast" value={50} />);
    expect(container.querySelector('.rc-lp__spark')).toBeTruthy();
    expect(container.querySelector('.rc-lp__flash')).toBeNull();
    // keep the same tree (provider included) so the component isn't remounted
    act(() => rerender(<ThemeProvider theme={testTheme}><LinearProgress variant="cast" value={100} /></ThemeProvider>));
    expect(container.querySelector('.rc-lp__spark')).toBeNull();
    expect(container.querySelector('.rc-lp__flash')).toBeTruthy();
  });

  it('xp bar renders the rested buffer', () => {
    const { container } = renderWithTheme(<LinearProgress variant="xp" value={30} valueBuffer={60} />);
    expect((container.querySelector('.rc-lp__bar--buffer')!.parentElement as HTMLElement).style.width).toBe('60%');
  });
});

describe('CircularProgress', () => {
  it('determinate cooldown sets the sweep and hides it when done', () => {
    const { container, rerender } = renderWithTheme(<CircularProgress variant="determinate" value={25} label="8" />);
    const root = screen.getByRole('progressbar');
    expect(root.style.getPropertyValue('--cp-p')).toBe('25%');
    expect(container.querySelector('.rc-cp__swipe')).toBeTruthy();
    expect(screen.getByText('8')).toBeTruthy();
    rerender(<CircularProgress variant="determinate" value={100} />);
    expect(container.querySelector('.rc-cp__swipe')).toBeNull();
  });
});
