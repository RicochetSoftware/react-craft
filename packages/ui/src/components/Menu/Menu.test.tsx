import * as React from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Button } from '../Button/Button';
import { Menu, MenuCheckboxItem, MenuItem, MenuList } from './Menu';

describe('Menu', () => {
  it('opens from a trigger and fires item clicks', async () => {
    const onClick = vi.fn();
    renderWithTheme(
      <Menu trigger={<Button>Open</Button>}>
        <MenuItem onClick={onClick}>Whisper</MenuItem>
        <MenuItem disabled>Trade</MenuItem>
      </Menu>,
    );
    expect(screen.queryByRole('menu')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    const item = await screen.findByRole('menuitem', { name: 'Whisper' });
    await userEvent.click(item);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('supports the MUI anchorEl/open/onClose API', async () => {
    function Demo({ onClose }: { onClose: () => void }) {
      const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
      return (
        <>
          <button onClick={(e) => setAnchor(e.currentTarget)}>anchor</button>
          <Menu
            anchorEl={anchor}
            open={!!anchor}
            onClose={() => {
              onClose();
              setAnchor(null);
            }}
          >
            <MenuItem>Follow</MenuItem>
          </Menu>
        </>
      );
    }
    const onClose = vi.fn();
    renderWithTheme(<Demo onClose={onClose} />);
    await userEvent.click(screen.getByText('anchor'));
    expect(await screen.findByRole('menuitem', { name: 'Follow' })).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('toggles checkbox items', async () => {
    const onChange = vi.fn();
    renderWithTheme(
      <Menu defaultOpen modal={false}>
        <MenuCheckboxItem onCheckedChange={onChange}>Show Raid Frames</MenuCheckboxItem>
      </Menu>,
    );
    await userEvent.click(await screen.findByRole('menuitemcheckbox'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('MenuList moves focus with arrow keys and skips disabled items', async () => {
    renderWithTheme(
      <MenuList autoFocusItem>
        <MenuItem>Normal</MenuItem>
        <MenuItem disabled>Heroic</MenuItem>
        <MenuItem>Mythic</MenuItem>
      </MenuList>,
    );
    expect(document.activeElement?.textContent).toBe('Normal');
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('Mythic');
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('Normal');
  });
});
