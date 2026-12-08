import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Switch } from './Switch';

describe('Switch', () => {
  it('is a switch that toggles and reports (event, checked)', async () => {
    const onChange = vi.fn();
    renderWithTheme(<Switch aria-label="Sound" onChange={onChange} />);
    const sw = screen.getByRole('switch', { name: 'Sound' });
    expect(sw.getAttribute('aria-checked')).toBe('false');
    await userEvent.click(sw);
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(onChange).toHaveBeenCalledWith(expect.anything(), true);
  });

  it('maps power colors to the fill variable', () => {
    renderWithTheme(<Switch aria-label="m" color="mana" />);
    expect(screen.getByRole('switch').getAttribute('style')).toContain('--sw-fill: var(--rc-power-mana)');
  });
});
