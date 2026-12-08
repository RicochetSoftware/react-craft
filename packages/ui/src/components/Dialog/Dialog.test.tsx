import * as React from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Dialog, DialogActions, DialogContentText, DialogTitle } from './Dialog';

function Harness({ onClose, role }: { onClose: (r: string) => void; role?: 'dialog' | 'alertdialog' }) {
  const [open, setOpen] = React.useState(true);
  return (
    <>
      <button onClick={() => setOpen(true)}>reopen</button>
      <Dialog
        open={open}
        role={role}
        showCloseButton
        onClose={(_, reason) => {
          onClose(reason);
          setOpen(false);
        }}
      >
        <DialogTitle>Game Menu</DialogTitle>
        <DialogContentText>Logout?</DialogContentText>
        <DialogActions>
          <button onClick={() => setOpen(false)}>Okay</button>
        </DialogActions>
      </Dialog>
    </>
  );
}

describe('Dialog', () => {
  it('renders an accessible dialog labelled by its title and described by its text', async () => {
    renderWithTheme(<Harness onClose={() => {}} />);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveProperty('textContent');
    expect(dialog.getAttribute('aria-labelledby')).toBe(screen.getByText('Game Menu').closest('[id]')!.id);
    expect(dialog.getAttribute('aria-describedby')).toBe(screen.getByText('Logout?').id);
  });

  it('calls onClose with escapeKeyDown and closeButton reasons', async () => {
    const onClose = vi.fn();
    renderWithTheme(<Harness onClose={onClose} />);
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenLastCalledWith('escapeKeyDown');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    await userEvent.click(screen.getByText('reopen'));
    await userEvent.click(await screen.findByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenLastCalledWith('closeButton');
  });

  it('uses role="alertdialog" for alert dialogs', async () => {
    renderWithTheme(<Harness onClose={() => {}} role="alertdialog" />);
    expect(await screen.findByRole('alertdialog')).toBeTruthy();
  });

  it('renders nothing while closed', () => {
    renderWithTheme(
      <Dialog open={false}>
        <DialogContentText>hidden</DialogContentText>
      </Dialog>,
    );
    expect(screen.queryByText('hidden')).toBeNull();
  });
});
