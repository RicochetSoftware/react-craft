import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import * as React from 'react';
import { renderWithTheme } from '../../../test/render';
import { Checkbox } from './Checkbox';
import { FormControlLabel } from '../FormControl/FormControl';

describe('Checkbox', () => {
  it('toggles uncontrolled and reports (event, checked)', async () => {
    const onChange = vi.fn();
    renderWithTheme(<FormControlLabel control={<Checkbox onChange={onChange} />} label="Auto Loot" />);
    const box = screen.getByRole('checkbox', { name: 'Auto Loot' });
    expect(box.getAttribute('aria-checked')).toBe('false');
    await userEvent.click(screen.getByText('Auto Loot'));
    expect(box.getAttribute('aria-checked')).toBe('true');
    expect(onChange).toHaveBeenCalledWith(expect.anything(), true);
  });

  it('respects controlled checked', async () => {
    function Controlled() {
      const [c, setC] = React.useState(true);
      return <Checkbox aria-label="c" checked={c} onChange={(_, v) => setC(v)} />;
    }
    renderWithTheme(<Controlled />);
    const box = screen.getByRole('checkbox');
    expect(box.getAttribute('aria-checked')).toBe('true');
    await userEvent.click(box);
    expect(box.getAttribute('aria-checked')).toBe('false');
  });

  it('exposes the mixed state and ignores clicks when disabled', async () => {
    const onChange = vi.fn();
    const { rerender } = renderWithTheme(<Checkbox aria-label="m" indeterminate />);
    expect(screen.getByRole('checkbox').getAttribute('aria-checked')).toBe('mixed');
    rerender(<Checkbox aria-label="m" disabled onChange={onChange} />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
