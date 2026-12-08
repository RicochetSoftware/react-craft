import * as React from 'react';
import { Box, Button, Stack, Step, StepLabel, Stepper, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const STEPS = ['Accept the quest', 'Slay 10 Murlocs', 'Return to Goldshire'];

function StepperDemo() {
  const [active, setActive] = React.useState(1);
  return (
    <>
      <Section title="Horizontal" note="A quest chain: completed steps carry the check, the current one glows">
        <Stack spacing={2} sx={{ width: 560 }}>
          <Stepper activeStep={active}>
            {STEPS.map((s, i) => (
              <Step key={s}>
                <StepLabel optional={i === 1 ? <span>{active > 1 ? '10' : '4'}/10 slain</span> : undefined}>{s}</StepLabel>
              </Step>
            ))}
          </Stepper>
          <Stack direction="row" spacing={1}>
            <Button size="small" disabled={active === 0} onClick={() => setActive((a) => a - 1)}>
              Back
            </Button>
            <Button size="small" disabled={active === STEPS.length} onClick={() => setActive((a) => a + 1)}>
              {active >= STEPS.length - 1 ? 'Complete' : 'Next'}
            </Button>
          </Stack>
        </Stack>
      </Section>
      <Section title="Alternative label">
        <Box sx={{ width: 560 }}>
          <Stepper activeStep={2} alternativeLabel>
            <Step><StepLabel>Character</StepLabel></Step>
            <Step><StepLabel>Race</StepLabel></Step>
            <Step><StepLabel error optional="Name taken">Name</StepLabel></Step>
            <Step><StepLabel>Enter World</StepLabel></Step>
          </Stepper>
        </Box>
      </Section>
      <Section title="Vertical">
        <Stepper activeStep={1} orientation="vertical">
          <Step><StepLabel>Reach level 80</StepLabel></Step>
          <Step><StepLabel optional={<Typography variant="caption" color="disabled">3 / 4 bosses</Typography>}>Clear Naxxramas</StepLabel></Step>
          <Step><StepLabel>Defeat the Lich King</StepLabel></Step>
        </Stepper>
      </Section>
    </>
  );
}

export default { id: 'stepper', title: 'Stepper', group: 'Navigation', mui: 'Stepper, Step, StepLabel', Component: StepperDemo } satisfies Demo;
