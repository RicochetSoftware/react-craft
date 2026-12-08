import { Paper, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function PaperDemo() {
  return (
    <Section title="Backdrops" note="Edge + background straight from FrameXML <Backdrop> definitions">
      {(['dialog', 'dark', 'tooltip', 'box', 'parchment'] as const).map((v) => (
        <Paper key={v} variant={v} style={{ width: 220, minHeight: 110 }}>
          <Typography variant={v === 'parchment' ? 'questTitle' : 'subtitle1'} gutterBottom>
            {v}
          </Typography>
          <Typography variant={v === 'parchment' ? 'quest' : 'body2'}>
            The Scourge has overrun Northrend. Speak with Highlord Bolvar Fordragon.
          </Typography>
        </Paper>
      ))}
    </Section>
  );
}

export default { id: 'paper', title: 'Paper', group: 'Surfaces', mui: 'Paper', Component: PaperDemo } satisfies Demo;
