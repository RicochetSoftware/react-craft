import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { ToggleButton, ToggleButtonGroup } from './ToggleButton';

describe('ToggleButtonGroup', () => {
  it('exclusive mode reports a single value', async () => {
    const onChange = vi.fn();
    renderWithTheme(
      <ToggleButtonGroup exclusive defaultValue="a" onChange={onChange}>
        <ToggleButton value="a">A</ToggleButton>
        <ToggleButton value="b">B</ToggleButton>
      </ToggleButtonGroup>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'B' }));
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), 'b');
    expect(screen.getByRole('button', { name: 'B' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('multiple mode reports an array', async () => {
    const onChange = vi.fn();
    renderWithTheme(
      <ToggleButtonGroup defaultValue={['a']} onChange={onChange}>
        <ToggleButton value="a">A</ToggleButton>
        <ToggleButton value="b">B</ToggleButton>
      </ToggleButtonGroup>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'B' }));
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), ['a', 'b']);
  });
});
