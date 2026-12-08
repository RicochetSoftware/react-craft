import * as React from 'react';
import { Backdrop, Button, CircularProgress, Stack, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function BackdropDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <Section title="Loading overlay" note="click the overlay to dismiss">
      <Button data-open="backdrop" onClick={() => setOpen(true)}>
        Enter World
      </Button>
      <Backdrop open={open} onClick={() => setOpen(false)}>
        <Stack alignItems="center" spacing={1.5}>
          <CircularProgress size={48} />
          <Typography variant="glue">Retrieving character list</Typography>
        </Stack>
      </Backdrop>
    </Section>
  );
}

export default { id: 'backdrop', title: 'Backdrop', group: 'Feedback', mui: 'Backdrop', Component: BackdropDemo } satisfies Demo;
