import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Radio, RadioGroup } from './Radio';
import { FormControlLabel } from '../FormControl/FormControl';

describe('RadioGroup', () => {
  it('selects via label click and reports (event, value)', async () => {
    const onChange = vi.fn();
    renderWithTheme(
      <RadioGroup defaultValue="ffa" onChange={onChange}>
        <FormControlLabel value="ffa" control={<Radio />} label="Free for All" />
        <FormControlLabel value="group" control={<Radio />} label="Group Loot" />
      </RadioGroup>,
    );
    expect(screen.getByRole('radio', { name: 'Free for All' }).getAttribute('aria-checked')).toBe('true');
    await userEvent.click(screen.getByText('Group Loot'));
    expect(screen.getByRole('radio', { name: 'Group Loot' }).getAttribute('aria-checked')).toBe('true');
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), 'group');
  });

  it('forwards disabled from FormControlLabel', () => {
    renderWithTheme(
      <RadioGroup>
        <FormControlLabel value="x" control={<Radio />} label="Nope" disabled />
      </RadioGroup>,
    );
    expect(screen.getByRole('radio', { name: 'Nope' }).hasAttribute('data-disabled')).toBe(true);
  });
});
