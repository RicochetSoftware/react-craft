import * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from './ThemeProvider';
import { SoundEngine } from './sound';
import { testTheme } from '../../test/render';
import { Button } from '../components/Button/Button';
import { IconButton } from '../components/IconButton/IconButton';
import { Checkbox } from '../components/Checkbox/Checkbox';
import { Dialog } from '../components/Dialog/Dialog';

const theme = {
  ...testTheme,
  sounds: {
    igMainMenuOption: ['sound/igmainmenuoption-1.wav'],
    igMainMenuOptionCheckBoxOn: ['sound/on.wav'],
    igMainMenuOptionCheckBoxOff: ['sound/off.wav'],
    igAbiliityPageTurn: ['sound/turn-1.wav', 'sound/turn-2.wav'],
    igMainMenuOpen: ['sound/open.wav'],
    igMainMenuClose: ['sound/close.wav'],
  },
};

function setup(ui: React.ReactElement, props: Partial<React.ComponentProps<typeof ThemeProvider>> = {}) {
  const play = vi.spyOn(SoundEngine.prototype, 'play').mockImplementation(() => {});
  const r = render(
    <ThemeProvider theme={theme} assetBase="/wow" {...props}>
      {ui}
    </ThemeProvider>,
  );
  const played = () => play.mock.calls.map(([urls]) => urls?.[0]);
  return { ...r, played };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('UI sounds', () => {
  it('Button plays igMainMenuOption, resolved against the asset base', () => {
    const { played } = setup(<Button>Accept</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    expect(played()).toEqual(['/wow/wotlk/sound/igmainmenuoption-1.wav']);
  });

  it('`sound` overrides or silences the default', () => {
    const { played } = setup(
      <>
        <Button sound="igMainMenuOpen">A</Button>
        <Button sound={false}>B</Button>
        <Button disabled>C</Button>
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'A' }));
    fireEvent.click(screen.getByRole('button', { name: 'B' }));
    fireEvent.click(screen.getByRole('button', { name: 'C' }));
    expect(played()).toEqual(['/wow/wotlk/sound/open.wav']);
  });

  it('IconButton picks the stock button sound by variant (close plays none)', () => {
    const { played } = setup(
      <>
        <IconButton variant="next" />
        <IconButton variant="close" />
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(played()).toHaveLength(1);
    expect(played()[0]).toContain('/sound/turn-');
  });

  it('Checkbox plays CheckBoxOn when checked and CheckBoxOff when cleared', () => {
    const { played } = setup(<Checkbox aria-label="Loot" />);
    const box = screen.getByRole('checkbox');
    fireEvent.click(box);
    fireEvent.click(box);
    expect(played()).toEqual(['/wow/wotlk/sound/on.wav', '/wow/wotlk/sound/off.wav']);
  });

  it('Dialog plays open/close on changes of `open`, not on first render', () => {
    const Harness = ({ open }: { open: boolean }) => (
      <Dialog open={open}>
        <span>Body</span>
      </Dialog>
    );
    const { played, rerender } = setup(<Harness open={false} />);
    expect(played()).toEqual([]);
    act(() => rerender(<ThemeProvider theme={theme} assetBase="/wow"><Harness open /></ThemeProvider>));
    act(() => rerender(<ThemeProvider theme={theme} assetBase="/wow"><Harness open={false} /></ThemeProvider>));
    expect(played()).toEqual(['/wow/wotlk/sound/open.wav', '/wow/wotlk/sound/close.wav']);
  });

  it('music blocked by the autoplay policy starts on the first interaction', async () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockRejectedValueOnce(Object.assign(new Error('blocked'), { name: 'NotAllowedError' }))
      .mockResolvedValue(undefined);
    const engine = new SoundEngine();
    engine.setMusic(true, '/wow/wotlk/sound/menu-music.mp3');
    await Promise.resolve();
    await Promise.resolve();
    expect(play).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event('pointerdown'));
    expect(play).toHaveBeenCalledTimes(2);
    engine.dispose();
  });

  it('the engine stays quiet when effects are off', () => {
    const engine = new SoundEngine();
    engine.sfx = false;
    expect(() => engine.play(['/x.wav'])).not.toThrow();
  });
});
