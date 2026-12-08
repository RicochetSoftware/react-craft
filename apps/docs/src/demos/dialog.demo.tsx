import * as React from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function DialogDemo() {
  const [popup, setPopup] = React.useState(false);
  const [panel, setPanel] = React.useState(false);
  const [confirm, setConfirm] = React.useState(false);
  const [last, setLast] = React.useState('');

  return (
    <>
      <Section title="StaticPopup" note="320 units wide, UI-DialogBox backdrop, buttons centred along the bottom">
        <Button data-open="popup" onClick={() => setPopup(true)}>
          Delete character
        </Button>
        <Dialog open={popup} onClose={(_, reason) => { setPopup(false); setLast(reason); }} maxWidth="xs">
          <DialogContentText>
            Do you want to permanently delete Arthas? This cannot be undone.
          </DialogContentText>
          <DialogActions>
            <Button onClick={() => { setPopup(false); setLast('accept'); }}>Okay</Button>
            <Button onClick={() => { setPopup(false); setLast('cancel'); }}>Cancel</Button>
          </DialogActions>
        </Dialog>
      </Section>

      <Section title="Panel with header" note="DialogTitle draws UI-DialogBox-Header over the top edge; showCloseButton adds UIPanelCloseButton">
        <Button data-open="panel" onClick={() => setPanel(true)}>
          Game Menu
        </Button>
        <Dialog open={panel} onClose={(_, reason) => { setPanel(false); setLast(reason); }} showCloseButton maxWidth="xs">
          <DialogTitle>Game Menu</DialogTitle>
          <DialogContent>
            <div style={{ display: 'grid', gap: 6, padding: '0 20px' }}>
              {['Help', 'Video', 'Sound', 'Interface', 'Key Bindings', 'Macros', 'Logout', 'Exit Game'].map((l) => (
                <Button key={l} fullWidth onClick={() => setPanel(false)}>
                  {l}
                </Button>
              ))}
            </div>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPanel(false)}>Return to Game</Button>
          </DialogActions>
        </Dialog>
      </Section>

      <Section title="Alert dialog" note='role="alertdialog": no outside-click dismissal'>
        <Button data-open="confirm" onClick={() => setConfirm(true)}>
          Abandon quest
        </Button>
        <Dialog role="alertdialog" open={confirm} onClose={() => setConfirm(false)} maxWidth="sm" variant="dark">
          <DialogTitle variant="plain">Abandon "The Lich King's Command"?</DialogTitle>
          <DialogContent dividers>
            <DialogContentText>Items given to you for this quest will be destroyed.</DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirm(false)}>Accept</Button>
            <Button variant="outlined" onClick={() => setConfirm(false)}>Cancel</Button>
          </DialogActions>
        </Dialog>
      </Section>

      {last && (
        <Typography variant="body2" color="disabled">
          Last close: {last}
        </Typography>
      )}
    </>
  );
}

export default { id: 'dialog', title: 'Dialog', group: 'Feedback', mui: 'Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions', Component: DialogDemo } satisfies Demo;
