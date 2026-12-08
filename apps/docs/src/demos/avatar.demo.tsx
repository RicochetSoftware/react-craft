import { Avatar, AvatarGroup, Stack } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const ICONS = ['inv_sword_04', 'spell_holy_holybolt', 'ability_warrior_charge', 'spell_frost_frostbolt02', 'inv_helmet_03', 'spell_nature_lightning', 'ability_rogue_sprint'];

function AvatarDemo() {
  return (
    <>
      <Section title="Variants" note="circular = unit portrait, square = item-slot frame (UI-Quickslot2), rounded">
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar icon="spell_holy_holybolt" />
          <Avatar icon="inv_sword_04" variant="square" />
          <Avatar icon="spell_frost_frostbolt02" variant="rounded" />
          <Avatar>AT</Avatar>
          <Avatar />
        </Stack>
      </Section>
      <Section title="Sizes & quality rings">
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar icon="inv_helmet_03" size={24} quality="uncommon" />
          <Avatar icon="inv_helmet_03" size={40} quality="rare" />
          <Avatar icon="inv_helmet_03" size={56} quality="epic" />
          <Avatar icon="inv_helmet_03" size={64} quality="legendary" />
        </Stack>
      </Section>
      <Section title="AvatarGroup">
        <Stack spacing={2}>
          <AvatarGroup max={5}>
            {ICONS.map((i) => (
              <Avatar key={i} icon={i} />
            ))}
          </AvatarGroup>
          <AvatarGroup max={4} spacing="small">
            {ICONS.map((i) => (
              <Avatar key={i} icon={i} variant="rounded" />
            ))}
          </AvatarGroup>
        </Stack>
      </Section>
    </>
  );
}

export default { id: 'avatar', title: 'Avatar', group: 'Data display', mui: 'Avatar, AvatarGroup', Component: AvatarDemo } satisfies Demo;
