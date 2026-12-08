import { screen } from '@testing-library/react';
import { renderWithTheme } from '../../../test/render';
import { Badge } from './Badge';

const badge = () => document.querySelector('.rc-badge__badge')!;

describe('Badge', () => {
  it('caps at max and defaults to the bottom-right stack-count position', () => {
    renderWithTheme(<Badge badgeContent={250}><span>x</span></Badge>);
    expect(screen.getByText('99+')).toBeTruthy();
    expect(badge().className).toContain('rc-badge__badge--bottom-right');
  });

  it('hides zero unless showZero; dot is always shown', () => {
    const { rerender } = renderWithTheme(<Badge badgeContent={0}><span>x</span></Badge>);
    expect(badge().className).toContain('--invisible');
    rerender(<Badge badgeContent={0} showZero><span>x</span></Badge>);
    expect(badge().className).not.toContain('--invisible');
    rerender(<Badge variant="dot"><span>x</span></Badge>);
    expect(badge().className).not.toContain('--invisible');
    expect(badge().textContent).toBe('');
  });
});
