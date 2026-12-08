import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { TextField } from './TextField';

describe('TextField', () => {
  it('links label, input and helper text', () => {
    renderWithTheme(<TextField label="Character name" helperText="Two to twelve letters." />);
    const input = screen.getByLabelText('Character name');
    expect(input.tagName).toBe('INPUT');
    const helper = screen.getByText('Two to twelve letters.');
    expect(input.getAttribute('aria-describedby')).toBe(helper.id);
  });

  it('fires onChange with typed text', async () => {
    const onChange = vi.fn();
    renderWithTheme(<TextField label="Name" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Name'), 'Jaina');
    expect(onChange).toHaveBeenCalledTimes(5);
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Jaina');
  });

  it('marks errors and disabled state', () => {
    renderWithTheme(<TextField label="Realm" error disabled required />);
    const input = screen.getByLabelText(/Realm/);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input).toHaveProperty('disabled', true);
    expect(input).toHaveProperty('required', true);
  });

  it('renders a textarea when multiline', () => {
    renderWithTheme(<TextField label="Macro" multiline rows={3} />);
    expect(screen.getByLabelText('Macro').tagName).toBe('TEXTAREA');
  });
});
