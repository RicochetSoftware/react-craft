import { IconButton, Stack, Typography, useTheme } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const STOCK = ['close', 'plus', 'minus', 'prev', 'next', 'scrollUp', 'scrollDown'] as const;

function IconButtonDemo() {
  const { icon } = useTheme();
  return (
    <>
      <Section title="Stock buttons" note="UIPanelCloseButton, UI-Plus/MinusButton, spellbook page arrows, scroll buttons">
        <Stack direction="row" spacing={2} alignItems="center">
          {STOCK.map((v) => (
            <Stack key={v} alignItems="center" spacing={0.5}>
              <IconButton variant={v} />
              <Typography variant="caption" color="disabled">
                {v}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Section>
      <Section title="Disabled">
        {STOCK.map((v) => (
          <IconButton key={v} variant={v} disabled />
        ))}
      </Section>
      <Section title="Sizes">
        <Stack direction="row" spacing={1} alignItems="center">
          <IconButton variant="close" size="small" />
          <IconButton variant="close" />
          <IconButton variant="close" size="large" />
        </Stack>
      </Section>
      <Section title="Custom icon" note="default variant: any icon with UI-Common-MouseHilight on hover">
        <IconButton aria-label="Hearthstone">
          <img src={icon('inv_misc_rune_01')} alt="" />
        </IconButton>
        <IconButton aria-label="Settings">
          <img src={icon('trade_engineering')} alt="" />
        </IconButton>
        <IconButton aria-label="Help" size="large">
          ?
        </IconButton>
      </Section>
    </>
  );
}

export default { id: 'iconbutton', title: 'Icon Button', group: 'Inputs', mui: 'IconButton', Component: IconButtonDemo } satisfies Demo;
