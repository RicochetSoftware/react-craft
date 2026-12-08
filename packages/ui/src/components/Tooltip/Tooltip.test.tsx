import { vi } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithTheme } from '../../../test/render';
import { ItemTooltip } from '../ItemTooltip/ItemTooltip';
import { Tooltip } from './Tooltip';

describe('Tooltip', () => {
  it('opens on hover and closes on leave', async () => {
    renderWithTheme(
      <Tooltip title="Hearthstone" enterDelay={0}>
        <button>Use</button>
      </Tooltip>,
    );
    expect(screen.queryByText('Hearthstone')).toBeNull();
    await userEvent.hover(screen.getByRole('button', { name: 'Use' }));
    await waitFor(() => expect(screen.getByText('Hearthstone')).toBeTruthy());
    await userEvent.unhover(screen.getByRole('button', { name: 'Use' }));
    await waitFor(() => expect(screen.queryByText('Hearthstone')).toBeNull());
  });

  it('renders the popup in a portal with the theme class', async () => {
    renderWithTheme(
      <Tooltip title="Portaled" open>
        <span>anchor</span>
      </Tooltip>,
    );
    const text = await screen.findByText('Portaled');
    const popup = text.closest('.rc-tooltip')!;
    expect(popup.className).toContain('rc-bd--tooltip');
    expect(popup.closest('.rc-theme-wotlk')).not.toBeNull();
    expect(popup.closest('[data-rc-ready]')).not.toBeNull();
  });

  it('is disabled when title is empty', async () => {
    renderWithTheme(
      <Tooltip title="" enterDelay={0}>
        <button>Nothing</button>
      </Tooltip>,
    );
    await userEvent.hover(screen.getByRole('button'));
    await act(() => new Promise((r) => setTimeout(r, 50)));
    expect(document.querySelector('.rc-tooltip')).toBeNull();
  });

  it('calls onOpen / onClose', async () => {
    const onOpen = vi.fn();
    const onClose = vi.fn();
    renderWithTheme(
      <Tooltip title="t" enterDelay={0} onOpen={onOpen} onClose={onClose}>
        <button>x</button>
      </Tooltip>,
    );
    await userEvent.hover(screen.getByRole('button'));
    await waitFor(() => expect(onOpen).toHaveBeenCalled());
    await userEvent.unhover(screen.getByRole('button'));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('ItemTooltip skips its own backdrop inside a Tooltip popup', async () => {
    renderWithTheme(
      <Tooltip open title={<ItemTooltip name="Shadowmourne" quality="legendary" lines={['Use: Unleash.']} />}>
        <span>axe</span>
      </Tooltip>,
    );
    const name = await screen.findByText('Shadowmourne');
    const item = name.closest('.rc-item-tooltip')!;
    expect(item.className).not.toContain('rc-bd');
    expect((screen.getByText('Use: Unleash.') as HTMLElement).style.color).toBe('var(--rc-color-green)');
  });
});
