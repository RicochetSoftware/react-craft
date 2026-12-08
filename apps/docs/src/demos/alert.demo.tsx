import * as React from 'react';
import { Alert, AlertTitle, Button, Stack } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const SEVERITIES = ['success', 'info', 'warning', 'error'] as const;
const TEXT = {
  success: 'Quest completed: The Lich King\'s Command.',
  info: 'You are now in the queue for Wintergrasp.',
  warning: 'Your equipment is badly damaged.',
  error: 'You cannot do that while dead.',
};

function AlertDemo() {
  const [shown, setShown] = React.useState(true);
  return (
    <>
      {(['standard', 'outlined', 'filled'] as const).map((variant) => (
        <Section key={variant} title={variant} note={{ standard: 'GameTooltip backdrop', outlined: 'OptionsBox border', filled: 'UI-DialogBox, like a StaticPopup' }[variant]}>
          <Stack spacing={1} style={{ width: 460 }}>
            {SEVERITIES.map((s) => (
              <Alert key={s} severity={s} variant={variant}>
                {TEXT[s]}
              </Alert>
            ))}
          </Stack>
        </Section>
      ))}
      <Section title="Title, action, close">
        <Stack spacing={1} style={{ width: 460 }}>
          <Alert severity="warning" variant="filled">
            <AlertTitle>Durability</AlertTitle>
            Your Shadowmourne will break soon. Visit a repair vendor.
          </Alert>
          <Alert severity="info" action={<Button size="small">Join</Button>}>
            Ready check initiated by Tirion.
          </Alert>
          {shown ? (
            <Alert severity="success" onClose={() => setShown(false)}>
              Achievement earned: Fall of the Lich King.
            </Alert>
          ) : (
            <Button size="small" variant="text" onClick={() => setShown(true)}>
              Show again
            </Button>
          )}
        </Stack>
      </Section>
    </>
  );
}

export default { id: 'alert', title: 'Alert', group: 'Feedback', mui: 'Alert, AlertTitle', Component: AlertDemo } satisfies Demo;
