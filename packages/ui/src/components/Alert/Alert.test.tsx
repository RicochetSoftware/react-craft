import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Alert, AlertTitle } from './Alert';

describe('Alert', () => {
  it('uses role alert for errors and status for success', () => {
    renderWithTheme(
      <>
        <Alert severity="error">dead</Alert>
        <Alert severity="success">done</Alert>
      </>,
    );
    expect(screen.getByRole('alert').textContent).toContain('dead');
    expect(screen.getByRole('status').textContent).toContain('done');
  });

  it('renders a title and a close button when onClose is given', async () => {
    const onClose = vi.fn();
    renderWithTheme(
      <Alert severity="warning" onClose={onClose}>
        <AlertTitle>Durability</AlertTitle>
        Repair soon
      </Alert>,
    );
    expect(screen.getByText('Durability')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
