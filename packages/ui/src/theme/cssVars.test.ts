import { buildThemeCss, varName } from './cssVars';
import { testTheme } from '../../test/render';

describe('buildThemeCss', () => {
  const css = buildThemeCss(testTheme, '/wow');

  it('scopes texture variables to the era class', () => {
    expect(css).toContain('.rc-theme-wotlk {');
    expect(css).toContain('--rc-button-panel-up: url("/wow/wotlk/button/panel-up.png")');
    expect(css).toContain('--rc-backdrop-dialog-edge-size: 32');
  });

  it('emits @font-face and font object classes', () => {
    expect(css).toContain('font-family: "rc-wotlk-frizqt"');
    expect(css).toMatch(/\.rc-theme-wotlk \.rc-font-GameFontNormal[^{]*\{[^}]*color: rgba\(255, 209, 0, 1\)/);
  });

  it('builds variable names from texture keys', () => {
    expect(varName('tab/bottom-active', 'slice-l')).toBe('--rc-tab-bottom-active-slice-l');
  });
});
