import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { List, ListItemButton, ListItemText } from './List';

describe('List', () => {
  it('ListItemButton is keyboard-activatable and reflects selection', async () => {
    const onClick = vi.fn();
    renderWithTheme(
      <List>
        <ListItemButton selected onClick={onClick}>
          <ListItemText primary="Farshire" secondary="Borean Tundra" />
        </ListItemButton>
      </List>,
    );
    const row = screen.getByRole('button', { name: /Farshire/ });
    expect(row.getAttribute('aria-selected')).toBe('true');
    row.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(row);
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('disabled ListItemButton ignores clicks', async () => {
    const onClick = vi.fn();
    renderWithTheme(<ListItemButton disabled onClick={onClick}>Offline</ListItemButton>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });
});
