import { screen } from '@testing-library/react';
import { renderWithTheme } from '../../../test/render';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('gives stock variants an accessible name', () => {
    renderWithTheme(<IconButton variant="close" />);
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
  });
  it('keeps an explicit aria-label', () => {
    renderWithTheme(<IconButton variant="next" aria-label="Next talents" />);
    expect(screen.getByRole('button', { name: 'Next talents' })).toBeTruthy();
  });
});
