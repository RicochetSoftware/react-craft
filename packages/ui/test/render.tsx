import * as React from 'react';
import { render } from '@testing-library/react';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import type { WowThemeData } from '../src/theme/types';

/** Minimal theme so tests never fetch. */
export const testTheme: WowThemeData = {
  era: 'wotlk',
  textures: {
    'button/panel-up': { url: 'button/panel-up.png', w: 80, h: 22, slice: { left: 12, right: 12 } },
    'backdrop/dialog': { edge: 'backdrop/dialog.edge.png', bg: 'backdrop/dialog.bg.png', edgeSize: 32, edgeSource: 32 },
  },
  typography: { GameFontNormal: { family: 'frizqt__', size: 12, color: [1, 0.82, 0, 1] } },
  icons: false,
  fonts: ['frizqt__.ttf'],
};

export function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={testTheme}>{ui}</ThemeProvider>);
}
