import { Box, Button, ItemSlot, ItemTooltip, Stack, Tooltip, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function TooltipDemo() {
  return (
    <>
      <Section title="Basic" note="GameTooltip backdrop, Base UI positioning">
        <Stack direction="row" spacing={2}>
          <Tooltip title="Hearthstone to Dalaran">
            <Button>Hover me</Button>
          </Tooltip>
          <Tooltip title="Opens to the right" placement="right">
            <Button variant="outlined">Right</Button>
          </Tooltip>
          <Tooltip title="Follows your cursor" followCursor>
            <Button variant="text">Follow cursor</Button>
          </Tooltip>
        </Stack>
      </Section>
      <Section title="Rich content">
        <Tooltip
          placement="right-start"
          title={
            <>
              <Typography variant="h6">Frostbolt</Typography>
              <Typography variant="body2">
                <span style={{ float: 'right' }}>30 yd range</span>11% of base mana
              </Typography>
              <Typography variant="body2">2.5 sec cast</Typography>
              <Typography variant="body2" color="primary">
                Launches a bolt of frost at the enemy, causing 803 to 866 Frost damage and slowing movement speed by 40% for 9 sec.
              </Typography>
            </>
          }
        >
          <ItemSlot icon="spell_frost_frostbolt02" size={36} hotkey="1" />
        </Tooltip>
      </Section>
      <Section title="Open (static)">
        <Box sx={{ height: 120 }}>
          <Tooltip open title="Always open" placement="bottom-start">
            <Typography>Anchor</Typography>
          </Tooltip>
        </Box>
      </Section>
      <Section title="ItemTooltip inside Tooltip">
        <Tooltip
          placement="right-start"
          title={
            <ItemTooltip
              name="Shadowmourne"
              quality="legendary"
              lines={['Binds when picked up', 'Unique', { text: 'Two-Hand', right: 'Axe' }, { text: '954 - 1592 Damage', right: 'Speed 3.70' }]}
            />
          }
        >
          <ItemSlot icon="inv_axe_09" quality="legendary" />
        </Tooltip>
      </Section>
    </>
  );
}

export default { id: 'tooltip', title: 'Tooltip', group: 'Data display', mui: 'Tooltip', Component: TooltipDemo } satisfies Demo;
