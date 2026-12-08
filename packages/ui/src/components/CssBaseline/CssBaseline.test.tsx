import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { CssBaseline } from './CssBaseline';
import { ThemeProvider } from '../../theme/ThemeProvider';
import { renderWithTheme, testTheme } from '../../../test/render';

afterEach(cleanup);

describe('CssBaseline', () => {
  it('styles the body with the page texture and restores it on unmount', () => {
    document.body.style.margin = '8px';
    const theme = {
      ...testTheme,
      textures: { ...testTheme.textures, 'page/background': { url: 'page/background.png', w: 504, h: 464 } },
    };
    const { unmount } = render(
      <ThemeProvider theme={theme}>
        <CssBaseline />
      </ThemeProvider>,
    );
    expect(document.body.style.margin).toBe('0px');
    expect(document.body.style.backgroundImage).toContain('page/background.png');
    unmount();
    expect(document.body.style.margin).toBe('8px');
    expect(document.body.style.backgroundImage).toBe('');
  });

  it('background="none" uses flat black', () => {
    renderWithTheme(<CssBaseline background="none" />);
    expect(document.body.style.backgroundImage).toBe('none');
  });
});
