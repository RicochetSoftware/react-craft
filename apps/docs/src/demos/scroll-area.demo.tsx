import { Paper, ScrollArea, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const LINES = Array.from({ length: 24 }, (_, i) => `[${i + 1}] Quest: ${['Wanted: Hogger', 'Report to Goldshire', 'Kobold Camp Cleanup', 'Lost Necklace', 'The Fargodeep Mine', 'Bounty on Murlocs'][i % 6]}`);

function ScrollAreaDemo() {
  return (
    <>
      <Section title="UIPanelScrollBar" note="Up/down buttons (hold to repeat), draggable knob, disabled ends">
        <Paper style={{ width: 300 }}>
          <ScrollArea height={160}>
            {LINES.map((l) => (
              <Typography key={l} variant="body2" style={{ padding: '2px 0' }}>
                {l}
              </Typography>
            ))}
          </ScrollArea>
        </Paper>
        <Paper variant="parchment" style={{ width: 260 }}>
          <ScrollArea height={160} hideButtons>
            <Typography variant="quest">
              {'The Defias Brotherhood has been causing trouble in Westfall. Speak with Gryan Stoutmantle at Sentinel Hill. '.repeat(6)}
            </Typography>
          </ScrollArea>
        </Paper>
      </Section>
      <Section title="No overflow" note="The bar hides when the content fits">
        <Paper style={{ width: 300 }}>
          <ScrollArea height={60}>
            <Typography variant="body2">Short content.</Typography>
          </ScrollArea>
        </Paper>
      </Section>
    </>
  );
}

export default { id: 'scroll-area', title: 'ScrollArea', group: 'Layout', mui: '(scroll container)', Component: ScrollAreaDemo } satisfies Demo;
