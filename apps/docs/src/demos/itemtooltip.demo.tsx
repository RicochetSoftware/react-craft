import { ItemTooltip, Money, Stack, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function ItemTooltipDemo() {
  return (
    <>
      <Section title="ItemTooltip" note="standalone: draws its own GameTooltip backdrop">
        <Stack direction="row" spacing={2} alignItems="flex-start" flexWrap="wrap">
          <ItemTooltip
            name="Shadow's Edge"
            quality="epic"
            lines={[
              'Binds when picked up',
              { text: 'Two-Hand', right: 'Axe' },
              { text: '531 - 797 Damage', right: 'Speed 3.40' },
              '(195.3 damage per second)',
              '+75 Strength',
              '+68 Stamina',
              { text: 'Durability 120 / 120' },
              { text: 'Requires Level 80' },
              'Equip: Increases your critical strike rating by 46.',
              'Use: Absorb 10% of nearby shadow energy.',
            ]}
            flavor="A shard of the soul of a tormented hero."
          />
          <ItemTooltip
            name="Linen Cloth"
            quality="common"
            lines={[{ text: 'Max Stack: 20' }]}
            sellPrice={13}
          />
          <ItemTooltip name="Broken Fang" quality="poor" sellPrice={7} />
          <ItemTooltip
            name="Tome of Polymorph: Turtle"
            quality="rare"
            lines={[{ text: 'Requires Mage', color: 'red' }, 'Use: Teaches you how to cast Polymorph: Turtle.']}
            flavor="Some ink still smells of seawater."
            sellPrice={2500}
          />
        </Stack>
      </Section>
    </>
  );
}

export default { id: 'itemtooltip', title: 'ItemTooltip', group: 'WoW', Component: ItemTooltipDemo } satisfies Demo;
