import { renderWithTheme } from '../../../test/render';
import { Grid } from './Grid';

describe('Grid', () => {
  it('sizes items from the parent container columns and gap', () => {
    const { container } = renderWithTheme(
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>a</Grid>
      </Grid>,
    );
    const item = container.querySelector('.rc-grid--item') as HTMLElement;
    expect(item.className).toContain('rc-grid--xs');
    expect(item.className).toContain('rc-grid--md');
    expect(item.style.getPropertyValue('--rc-gw-md')).toContain('* 6 / 12');
  });
});
