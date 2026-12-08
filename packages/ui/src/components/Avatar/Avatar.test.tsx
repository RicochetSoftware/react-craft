import { fireEvent, screen } from '@testing-library/react';
import { renderWithTheme } from '../../../test/render';
import { Avatar, AvatarGroup } from './Avatar';

describe('Avatar', () => {
  it('resolves icon names through the theme', () => {
    renderWithTheme(<Avatar icon="Spell_Holy_HolyBolt" alt="Holy Light" />);
    expect(screen.getByRole('img', { name: 'Holy Light' }).getAttribute('src')).toBe('/wow/wotlk/icons/spell_holy_holybolt.png');
  });

  it('falls back to children when the image fails', () => {
    renderWithTheme(<Avatar src="/missing.png" alt="x">AT</Avatar>);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByText('AT')).toBeTruthy();
  });

  it('AvatarGroup shows a +N surplus avatar', () => {
    renderWithTheme(
      <AvatarGroup max={3}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Avatar key={i}>{i}</Avatar>
        ))}
      </AvatarGroup>,
    );
    expect(screen.getByText('+3')).toBeTruthy();
    expect(screen.queryByText('3')).toBeNull();
  });
});
