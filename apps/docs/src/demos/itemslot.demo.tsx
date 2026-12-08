import * as React from 'react';
import { ItemSlot, ItemTooltip, Stack, Tooltip, QUALITIES } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function ItemSlotDemo() {
  const [cd, setCd] = React.useState(0.65);
  const [checked, setChecked] = React.useState(1);
  React.useEffect(() => {
    const t = setInterval(() => setCd((c) => (c <= 0 ? 1 : Math.max(0, c - 0.02))), 100);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      <Section title="Bag slots" note="ItemButtonTemplate: icon, UI-Quickslot2 frame, stack count">
        <Stack direction="row" spacing={0.5}>
          <ItemSlot icon="inv_misc_food_15" count={20} />
          <ItemSlot icon="inv_potion_54" count={5} />
          <ItemSlot icon="inv_misc_herb_07" count={1} />
          <ItemSlot />
          <ItemSlot />
        </Stack>
      </Section>
      <Section title="Quality borders">
        <Stack direction="row" spacing={0.5}>
          {QUALITIES.map((q) => (
            <ItemSlot key={q} icon="inv_sword_04" quality={q} label={q} />
          ))}
        </Stack>
      </Section>
      <Section title="Action bar" note="hotkeys, cooldown swipe, checked, disabled, unusable">
        <Stack direction="row" spacing={0.5}>
          <ItemSlot size={36} icon="spell_frost_frostbolt02" hotkey="1" />
          <ItemSlot size={36} icon="spell_fire_fireball02" hotkey="2" cooldown={cd} />
          {['ability_warrior_offensivestance', 'ability_warrior_defensivestance', 'ability_racial_avatar'].map((i, n) => (
            <ItemSlot key={i} size={36} icon={i} hotkey={`${n + 3}`} checked={checked === n} onClick={() => setChecked(n)} />
          ))}
          <ItemSlot size={36} icon="spell_holy_heal" hotkey="6" disabled />
          <ItemSlot size={36} icon="inv_sword_39" hotkey="7" unusable />
        </Stack>
      </Section>
      <Section title="Sizes">
        <Stack direction="row" spacing={1} alignItems="center">
          <ItemSlot size={24} icon="inv_misc_gem_01" />
          <ItemSlot icon="inv_misc_gem_01" />
          <ItemSlot size={56} icon="inv_misc_gem_01" quality="epic" />
        </Stack>
      </Section>
      <Section title="With ItemTooltip">
        <Tooltip
          placement="right-start"
          title={
            <ItemTooltip
              name="Thunderfury, Blessed Blade of the Windseeker"
              quality="legendary"
              lines={[
                'Binds when picked up',
                'Unique',
                { text: 'One-Hand', right: 'Sword' },
                { text: '44 - 115 Damage', right: 'Speed 1.90' },
                '(41.9 damage per second)',
                '+5 Agility',
                '+8 Stamina',
                'Chance on hit: Blasts your enemy with lightning, dealing 300 Nature damage.',
              ]}
              sellPrice={161403}
            />
          }
        >
          <ItemSlot icon="inv_sword_39" quality="legendary" />
        </Tooltip>
      </Section>
    </>
  );
}

export default { id: 'itemslot', title: 'ItemSlot', group: 'WoW', Component: ItemSlotDemo } satisfies Demo;
