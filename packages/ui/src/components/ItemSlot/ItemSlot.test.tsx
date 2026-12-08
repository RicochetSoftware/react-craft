import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { ItemSlot } from './ItemSlot';

describe('ItemSlot', () => {
  it('renders the icon from the theme icon path and labels the button', () => {
    renderWithTheme(<ItemSlot icon="INV_Sword_04" />);
    const btn = screen.getByRole('button', { name: 'INV Sword 04' });
    expect(btn.querySelector('img')!.getAttribute('src')).toBe('/wow/wotlk/icons/inv_sword_04.png');
  });

  it('shows the count only for stacks > 1', () => {
    const { rerender, container } = renderWithTheme(<ItemSlot icon="a" count={1} />);
    expect(container.querySelector('.rc-item-slot__count')).toBeNull();
    rerender(<ItemSlot icon="a" count={20} />);
    expect(container.querySelector('.rc-item-slot__count')!.textContent).toBe('20');
  });

  it('marks empty slots and exposes cooldown as a progressbar', () => {
    const { rerender } = renderWithTheme(<ItemSlot />);
    expect(screen.getByRole('button', { name: 'Empty slot' }).hasAttribute('data-empty')).toBe(true);
    rerender(<ItemSlot icon="a" cooldown={0.25} />);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('25');
  });

  it('draws a quality border only above common', () => {
    const { rerender, container } = renderWithTheme(<ItemSlot icon="a" quality="common" />);
    expect(container.querySelector('.rc-item-slot__border')).toBeNull();
    rerender(<ItemSlot icon="a" quality="epic" />);
    expect(container.querySelector('.rc-item-slot__border')).not.toBeNull();
  });

  it('reflects checked via aria-pressed and does not click when disabled', async () => {
    const onClick = vi.fn();
    const { rerender } = renderWithTheme(<ItemSlot icon="a" checked onClick={onClick} />);
    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('true');
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<ItemSlot icon="a" disabled onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
