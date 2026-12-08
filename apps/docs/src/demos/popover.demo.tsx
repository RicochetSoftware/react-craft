import * as React from 'react';
import { Box, Button, Popover, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function PopoverDemo() {
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
  const ref = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(true);
  return (
    <>
      <Section title="Tooltip popover" note="Trigger API, GameTooltip backdrop (shown open)">
        <Box sx={{ height: 130 }}>
          <Button ref={ref} variant="outlined" onClick={() => setOpen((o) => !o)}>
            Hearthstone
          </Button>
          <Popover open={open} onClose={() => setOpen(false)} anchorEl={() => ref.current} title="Hearthstone">
            <Typography variant="body2">Use: Returns you to Goldshire.</Typography>
            <Typography variant="body2" color="disabled">
              Cooldown remaining: 23 min
            </Typography>
          </Popover>
        </Box>
      </Section>
      <Section title="MUI anchorEl + dialog variant">
        <Button onClick={(e) => setAnchor(e.currentTarget)}>Open</Button>
        <Popover
          open={!!anchor}
          anchorEl={anchor}
          onClose={() => setAnchor(null)}
          variant="dialog"
          title="Ready Check"
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Typography variant="body2" gutterBottom>
            Are you ready?
          </Typography>
          <Button size="small" onClick={() => setAnchor(null)}>
            Ready
          </Button>
        </Popover>
        <Popover trigger={<Button variant="text">Hover me</Button>} openOnHover>
          <Typography variant="body2">Opens on hover.</Typography>
        </Popover>
      </Section>
    </>
  );
}

export default { id: 'popover', title: 'Popover', group: 'Surfaces', mui: 'Popover', Component: PopoverDemo } satisfies Demo;
