import { Box, Button, ButtonGroup } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function ButtonGroupDemo() {
  return (
    <>
      <Section title="Horizontal">
        <ButtonGroup>
          <Button>Accept</Button>
          <Button>Decline</Button>
        </ButtonGroup>
        <ButtonGroup variant="outlined" size="small">
          <Button>Need</Button>
          <Button>Greed</Button>
          <Button>Pass</Button>
        </ButtonGroup>
      </Section>
      <Section title="Vertical">
        <ButtonGroup orientation="vertical">
          <Button>Continue</Button>
          <Button>Options</Button>
          <Button>Logout</Button>
          <Button>Exit Game</Button>
        </ButtonGroup>
      </Section>
      <Section title="Full width / disabled">
        <Box sx={{ width: 320 }}>
          <ButtonGroup fullWidth disabled>
            <Button>Buy</Button>
            <Button>Sell</Button>
          </ButtonGroup>
        </Box>
      </Section>
    </>
  );
}

export default { id: 'buttongroup', title: 'Button Group', group: 'Inputs', mui: 'ButtonGroup', Component: ButtonGroupDemo } satisfies Demo;
