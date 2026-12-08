import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Autocomplete } from './Autocomplete';

const ZONES = ['Dalaran', 'Dragonblight', 'Icecrown'];

describe('Autocomplete', () => {
  it('filters options while typing and selects one', async () => {
    const onChange = vi.fn();
    renderWithTheme(<Autocomplete label="Zone" options={ZONES} onChange={onChange} />);
    const input = screen.getByLabelText('Zone');
    await userEvent.type(input, 'dra');
    const options = await screen.findAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual(['Dragonblight']);
    await userEvent.click(options[0]);
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), 'Dragonblight');
    expect((input as HTMLInputElement).value).toBe('Dragonblight');
  });

  it('shows the no-options text', async () => {
    renderWithTheme(<Autocomplete label="Zone" options={ZONES} noOptionsText="Nothing found" />);
    await userEvent.type(screen.getByLabelText('Zone'), 'zzz');
    expect(await screen.findByText('Nothing found')).toBeTruthy();
  });

  it('uses getOptionLabel for object options', async () => {
    renderWithTheme(
      <Autocomplete label="Spec" options={[{ id: 1, name: 'Holy' }, { id: 2, name: 'Shadow' }]} getOptionLabel={(o) => o.name} />,
    );
    await userEvent.type(screen.getByLabelText('Spec'), 'sh');
    expect((await screen.findAllByRole('option')).map((o) => o.textContent)).toEqual(['Shadow']);
  });
});
