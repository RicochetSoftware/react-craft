import * as React from 'react';
import { Alert, Button, Snackbar, SnackbarContent, Stack } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const ERRORS = ['Not enough rage.', 'You are too far away.', 'Target needs to be in front of you.', 'Ability is not ready yet.'];

function SnackbarDemo() {
  const [err, setErr] = React.useState<string | null>(null);
  const [n, setN] = React.useState(0);
  const [toast, setToast] = React.useState(false);
  const [alertOpen, setAlertOpen] = React.useState(false);
  return (
    <>
      <Section title="UIErrorsFrame" note='variant="error": red ErrorFont, top centre, 5s then fades'>
        <Button
          data-open="error"
          onClick={() => {
            setErr(ERRORS[n % ERRORS.length]);
            setN(n + 1);
          }}
        >
          Cast Mortal Strike
        </Button>
        <Snackbar variant="error" open={err != null} message={err} onClose={(_, r) => r === 'timeout' && setErr(null)} />
      </Section>

      <Section title="Toast" note="default: tooltip backdrop, bottom-left, autoHideDuration">
        <Button data-open="toast" onClick={() => setToast(true)}>
          Save layout
        </Button>
        <Snackbar
          open={toast}
          autoHideDuration={4000}
          onClose={() => setToast(false)}
          message="Interface settings saved."
          action={
            <Button size="small" variant="text" onClick={() => setToast(false)}>
              Undo
            </Button>
          }
        />
        <Button onClick={() => setAlertOpen(true)}>With Alert</Button>
        <Snackbar open={alertOpen} autoHideDuration={4000} onClose={() => setAlertOpen(false)} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
          <Alert severity="success" variant="filled" onClose={() => setAlertOpen(false)}>
            Auction sold: [Frostmourne]
          </Alert>
        </Snackbar>
      </Section>

      <Section title="Inline previews" note="disablePortal renders in place">
        <Stack spacing={1.5}>
          <Snackbar open disablePortal variant="error" message="Not enough mana." autoHideDuration={null} />
          <SnackbarContent message="You have been invited to join a group." action={<Button size="small">Accept</Button>} />
        </Stack>
      </Section>
    </>
  );
}

export default { id: 'snackbar', title: 'Snackbar', group: 'Feedback', mui: 'Snackbar, SnackbarContent', Component: SnackbarDemo } satisfies Demo;
