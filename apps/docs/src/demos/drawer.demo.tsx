import * as React from 'react';
import { Button, Drawer, Stack, Typography, type DrawerAnchor } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function DrawerDemo() {
  const [anchor, setAnchor] = React.useState<DrawerAnchor | null>(null);
  const [persistent, setPersistent] = React.useState(true);
  return (
    <>
      <Section title="Temporary" note="Base UI Dialog sliding from an edge">
        {(['left', 'right', 'top', 'bottom'] as const).map((a) => (
          <Button key={a} data-open={`drawer-${a}`} onClick={() => setAnchor(a)}>
            {a}
          </Button>
        ))}
        <Drawer anchor={anchor ?? 'left'} open={anchor != null} onClose={() => setAnchor(null)} showCloseButton>
          <Typography variant="h5" gutterBottom>
            Spellbook
          </Typography>
          <Stack spacing={1}>
            {['Mortal Strike', 'Overpower', 'Execute', 'Bladestorm'].map((s) => (
              <Typography key={s}>{s}</Typography>
            ))}
          </Stack>
        </Drawer>
      </Section>

      <Section title="Persistent & permanent" note="in-flow panels">
        <Stack direction="row" spacing={2} style={{ height: 220, width: '100%' }}>
          <Drawer variant="permanent" anchor="left" style={{ width: 200 }}>
            <Typography variant="subtitle1">Permanent</Typography>
            <Typography variant="body2">Always visible.</Typography>
          </Drawer>
          <div style={{ flex: 1 }}>
            <Button size="small" onClick={() => setPersistent((p) => !p)}>
              Toggle persistent
            </Button>
          </div>
          <Drawer variant="persistent" anchor="right" open={persistent} backdropVariant="dark" style={{ width: 200 }}>
            <Typography variant="subtitle1">Persistent</Typography>
            <Typography variant="body2">Shown while open.</Typography>
          </Drawer>
        </Stack>
      </Section>
    </>
  );
}

export default { id: 'drawer', title: 'Drawer', group: 'Surfaces', mui: 'Drawer', Component: DrawerDemo } satisfies Demo;
