import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Chip } from './Chip';

describe('Chip', () => {
  it('is a static element without onClick', () => {
    renderWithTheme(<Chip label="Raid" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Raid')).toBeTruthy();
  });

  it('is a button when clickable, activated by click and Enter', async () => {
    const onClick = vi.fn();
    renderWithTheme(<Chip label="Join" onClick={onClick} />);
    const chip = screen.getByRole('button', { name: 'Join' });
    await userEvent.click(chip);
    chip.focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('calls onDelete from the delete button and Backspace, without triggering onClick', async () => {
    const onClick = vi.fn();
    const onDelete = vi.fn();
    renderWithTheme(<Chip label="Tank" onClick={onClick} onDelete={onDelete} />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
    screen.getByRole('button', { name: /Tank/ }).focus();
    await userEvent.keyboard('{Backspace}');
    expect(onDelete).toHaveBeenCalledTimes(2);
  });

  it('ignores interaction when disabled', async () => {
    const onClick = vi.fn();
    renderWithTheme(<Chip label="Nope" onClick={onClick} disabled />);
    await userEvent.click(screen.getByText('Nope'));
    expect(onClick).not.toHaveBeenCalled();
  });
});
