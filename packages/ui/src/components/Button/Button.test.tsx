import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Button } from './Button';

describe('Button', () => {
  it('renders a native button with type="button"', () => {
    renderWithTheme(<Button>Accept</Button>);
    const btn = screen.getByRole('button', { name: 'Accept' });
    expect(btn).toHaveProperty('type', 'button');
  });

  it('fires onClick, but not when disabled', async () => {
    const onClick = vi.fn();
    const { rerender } = renderWithTheme(<Button onClick={onClick}>Go</Button>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<Button onClick={onClick} disabled>Go</Button>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders as a link with href', () => {
    renderWithTheme(<Button href="/realms">Realms</Button>);
    expect(screen.getByRole('link', { name: 'Realms' }).getAttribute('href')).toBe('/realms');
  });
});
