import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Pagination, paginationRange } from './Pagination';

describe('Pagination', () => {
  it('spellbook variant pages with prev/next and disables the ends', async () => {
    const onChange = vi.fn();
    renderWithTheme(<Pagination count={3} defaultPage={1} onChange={onChange} />);
    expect(screen.getByText('Page 1')).toBeTruthy();
    expect((screen.getByLabelText('Go to previous page') as HTMLButtonElement).disabled).toBe(true);
    await userEvent.click(screen.getByLabelText('Go to next page'));
    expect(onChange.mock.calls[0][1]).toBe(2);
    expect(screen.getByText('Page 2')).toBeTruthy();
  });

  it('controlled numbered variant marks the current page', async () => {
    const onChange = vi.fn();
    renderWithTheme(<Pagination variant="numbered" count={10} page={5} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'page 5' }).getAttribute('aria-current')).toBe('page');
    await userEvent.click(screen.getByRole('button', { name: 'Go to page 6' }));
    expect(onChange.mock.calls[0][1]).toBe(6);
    // controlled: stays on 5 until the parent updates
    expect(screen.getByRole('button', { name: 'page 5' })).toBeTruthy();
  });

  it('computes MUI-style ranges with ellipses', () => {
    expect(paginationRange(1, 10)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 10]);
    expect(paginationRange(5, 10)).toEqual([1, 'start-ellipsis', 4, 5, 6, 'end-ellipsis', 10]);
    expect(paginationRange(2, 3)).toEqual([1, 2, 3]);
  });
});
