import { Box, Button, Stack } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function ButtonDemo() {
  return (
    <>
      <Section title="Variants" note="contained = UIPanelButtonTemplate, outlined = tooltip edge, text = bare label">
        <Button>Accept</Button>
        <Button variant="outlined">Details</Button>
        <Button variant="text">Show quest</Button>
      </Section>
      <Section title="Sizes">
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button size="small">Small</Button>
          <Button>Medium</Button>
          <Button size="large">Large</Button>
        </Stack>
      </Section>
      <Section title="States">
        <Button disabled>Disabled</Button>
        <Button variant="outlined" disabled>Disabled</Button>
        <Button glow>Glow</Button>
      </Section>
      <Section title="Full width">
        <Box sx={{ width: 300 }}>
          <Button fullWidth>Enter World</Button>
        </Box>
      </Section>
    </>
  );
}

export default { id: 'button', title: 'Button', group: 'Inputs', mui: 'Button', Component: ButtonDemo } satisfies Demo;
