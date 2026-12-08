import * as React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { MenuItem } from '../Menu/Menu';
import { NativeSelect, Select } from './Select';

describe('Select', () => {
  it('shows the selected item label and reports event.target.value', async () => {
    const onChange = vi.fn();
    function Demo() {
      const [v, setV] = React.useState('horde');
      return (
        <Select
          label="Faction"
          name="faction"
          value={v}
          onChange={(e) => {
            onChange(e.target.value, e.target.name);
            setV(e.target.value as string);
          }}
        >
          <MenuItem value="alliance">Alliance</MenuItem>
          <MenuItem value="horde">Horde</MenuItem>
        </Select>
      );
    }
    renderWithTheme(<Demo />);
    const trigger = screen.getByRole('combobox');
    expect(trigger.textContent).toContain('Horde');
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: 'Alliance' }));
    expect(onChange).toHaveBeenCalledWith('alliance', 'faction');
    expect(screen.getByRole('combobox').textContent).toContain('Alliance');
  });

  it('renders the placeholder for an empty value', () => {
    renderWithTheme(
      <Select defaultValue="" placeholder="Choose…" displayEmpty>
        <MenuItem value="a">A</MenuItem>
      </Select>,
    );
    expect(screen.getByRole('combobox').textContent).toContain('Choose…');
  });

  it('supports multiple selection with array values', async () => {
    const onChange = vi.fn();
    renderWithTheme(
      <Select multiple defaultValue={['war']} onChange={(e) => onChange(e.target.value)}>
        <MenuItem value="war">Warrior</MenuItem>
        <MenuItem value="pri">Priest</MenuItem>
      </Select>,
    );
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(await screen.findByRole('option', { name: 'Priest' }));
    expect(onChange).toHaveBeenLastCalledWith(['war', 'pri']);
  });

  it('NativeSelect is a labelled native select', () => {
    renderWithTheme(
      <NativeSelect label="Loot" defaultValue="3">
        <option value="2">Uncommon</option>
        <option value="3">Rare</option>
      </NativeSelect>,
    );
    expect((screen.getByLabelText('Loot') as HTMLSelectElement).value).toBe('3');
  });
});
