import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Rating } from './Rating';

describe('Rating', () => {
  it('selects a value and clears it when clicked again', async () => {
    const onChange = vi.fn();
    renderWithTheme(<Rating onChange={onChange} />);
    await userEvent.click(screen.getByLabelText('3 Stars'));
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), 3);
    await userEvent.click(screen.getByLabelText('3 Stars'));
    expect(onChange).toHaveBeenLastCalledWith(expect.anything(), null);
  });

  it('read-only renders an image with a label', () => {
    renderWithTheme(<Rating value={4} readOnly />);
    expect(screen.getByRole('img', { name: '4 Stars' })).toBeTruthy();
  });
});
