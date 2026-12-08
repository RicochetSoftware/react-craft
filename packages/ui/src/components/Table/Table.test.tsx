import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Table, TableBody, TableCell, TableHead, TableRow, TableSortLabel } from './Table';

function Grid({ onSort = () => {} }: { onSort?: () => void }) {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell sortDirection="desc">
            <TableSortLabel active direction="desc" onClick={onSort}>
              Level
            </TableSortLabel>
          </TableCell>
          <TableCell>Name</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow selected>
          <TableCell>80</TableCell>
          <TableCell>Tirion</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

describe('Table', () => {
  it('renders header cells as th and body cells as td', () => {
    renderWithTheme(<Grid />);
    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    expect(screen.getAllByRole('cell')).toHaveLength(2);
  });

  it('exposes aria-sort on the sorted column', () => {
    renderWithTheme(<Grid />);
    expect(screen.getByRole('columnheader', { name: 'Level' }).getAttribute('aria-sort')).toBe('descending');
  });

  it('TableSortLabel is a button that reports clicks and active state', async () => {
    const onSort = vi.fn();
    renderWithTheme(<Grid onSort={onSort} />);
    const btn = screen.getByRole('button', { name: 'Level' });
    expect(btn.hasAttribute('data-active')).toBe(true);
    expect(btn.className).toContain('rc-table-sort-label--desc');
    await userEvent.click(btn);
    expect(onSort).toHaveBeenCalledTimes(1);
  });

  it('hides the sort icon when inactive and hideSortIcon', () => {
    const { container } = renderWithTheme(<TableSortLabel hideSortIcon>Name</TableSortLabel>);
    expect(container.querySelector('.rc-table-sort-label__icon')).toBeNull();
  });
});
