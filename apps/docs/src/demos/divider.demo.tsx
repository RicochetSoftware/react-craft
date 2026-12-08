import { Divider, Paper, Stack, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function DividerDemo() {
  return (
    <>
      <Section title="Horizontal" note="UI-DialogBox-Divider, 3-sliced">
        <Paper style={{ width: 360 }}>
          <Typography>Are you sure you want to abandon this quest?</Typography>
          <Divider />
          <Typography variant="body2">Collected items will be lost.</Typography>
          <Divider look="line" />
          <Typography variant="body2">A thin gold line variant.</Typography>
        </Paper>
      </Section>
      <Section title="With text">
        <Stack spacing={1} style={{ width: 420 }}>
          <Divider>Talents</Divider>
          <Divider textAlign="left">Left</Divider>
          <Divider textAlign="right" look="line">
            Right
          </Divider>
        </Stack>
      </Section>
      <Section title="Vertical">
        <Stack direction="row" alignItems="center" style={{ height: 30 }}>
          <Typography>Gold</Typography>
          <Divider orientation="vertical" flexItem />
          <Typography>Silver</Typography>
          <Divider orientation="vertical" flexItem look="line" />
          <Typography>Copper</Typography>
        </Stack>
      </Section>
    </>
  );
}

export default { id: 'divider', title: 'Divider', group: 'Data display', mui: 'Divider', Component: DividerDemo } satisfies Demo;
