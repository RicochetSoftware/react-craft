import { Avatar, Badge, ItemSlot, Stack, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function BadgeDemo() {
  return (
    <>
      <Section title="Standard" note="Bag-item stack count: NumberFontNormal, bottom-right">
        <Stack direction="row" spacing={3} alignItems="center">
          <Badge badgeContent={20}>
            <Avatar icon="inv_misc_food_15" variant="rounded" size={37} />
          </Badge>
          <Badge badgeContent={5} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} color="primary">
            <Avatar icon="inv_potion_54" variant="rounded" size={37} />
          </Badge>
          <Badge badgeContent={250} max={200} color="success">
            <Avatar icon="inv_misc_gem_01" variant="rounded" size={37} />
          </Badge>
        </Stack>
      </Section>
      <Section title="Pill & dot">
        <Stack direction="row" spacing={3} alignItems="center" sx={{ pt: 1.5 }}>
          <Badge badgeContent={4} variant="pill" anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
            <Avatar icon="inv_letter_15" />
          </Badge>
          <Badge badgeContent={120} variant="pill" anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
            <Avatar icon="inv_misc_note_01" />
          </Badge>
          <Badge variant="dot" anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
            <Typography>New mail</Typography>
          </Badge>
          <Badge variant="dot" color="success" anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
            <Avatar icon="spell_holy_sealofwisdom" />
          </Badge>
          <Badge badgeContent={0} variant="pill">
            <Typography>Hidden at zero</Typography>
          </Badge>
          <Badge badgeContent={0} showZero variant="pill" anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
            <Typography>showZero</Typography>
          </Badge>
        </Stack>
      </Section>
      <Section title="On an ItemSlot">
        <ItemSlot icon="inv_misc_herb_07" count={17} />
      </Section>
    </>
  );
}

export default { id: 'badge', title: 'Badge', group: 'Data display', mui: 'Badge', Component: BadgeDemo } satisfies Demo;
