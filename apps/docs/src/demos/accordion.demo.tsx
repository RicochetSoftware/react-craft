import * as React from 'react';
import { Accordion, AccordionActions, AccordionDetails, AccordionSummary, Button, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const ZONES = [
  { zone: 'Icecrown', quests: ['The Lich King\'s Command', 'Tirion\'s Gambit', 'The Air Stands Still'] },
  { zone: 'Storm Peaks', quests: ['The Brothers Bronzebeard', 'Loken\'s Lackeys'] },
  { zone: 'Dragonblight', quests: ['Return to Angrathar'] },
];

function AccordionDemo() {
  const [open, setOpen] = React.useState<string | false>('Icecrown');
  return (
    <>
      <Section title="Quest log" note="UI-PlusButton / UI-MinusButton, UI-QuestTitleHighlight on hover; controlled so one zone is open at a time">
        <div style={{ width: 320 }}>
          {ZONES.map((z) => (
            <Accordion key={z.zone} expanded={open === z.zone} onChange={(_, e) => setOpen(e ? z.zone : false)}>
              <AccordionSummary>{z.zone}</AccordionSummary>
              <AccordionDetails style={{ display: 'grid', gap: 4, paddingTop: 0 }}>
                {z.quests.map((q) => (
                  <Typography key={q} variant="body1" font="GameFontHighlight">
                    {q}
                  </Typography>
                ))}
              </AccordionDetails>
            </Accordion>
          ))}
          <Accordion disabled>
            <AccordionSummary>Classic dungeons (disabled)</AccordionSummary>
            <AccordionDetails>-</AccordionDetails>
          </Accordion>
        </div>
      </Section>

      <Section title="Outlined" note='variant="outlined" wraps each item in an OptionsBox border'>
        <div style={{ width: 380 }}>
          <Accordion variant="outlined" defaultExpanded>
            <AccordionSummary>Talent loadout</AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2">Arms 51 / Fury 20 / Protection 0</Typography>
            </AccordionDetails>
            <AccordionActions>
              <Button size="small" variant="text">Reset</Button>
              <Button size="small">Learn</Button>
            </AccordionActions>
          </Accordion>
          <Accordion variant="outlined">
            <AccordionSummary expandIconPosition="end" expandIcon={<span style={{ fontSize: 10 }}>▼</span>}>
              Glyphs (custom icon at end)
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2">Glyph of Mortal Strike, Glyph of Rending</Typography>
            </AccordionDetails>
          </Accordion>
        </div>
      </Section>
    </>
  );
}

export default { id: 'accordion', title: 'Accordion', group: 'Surfaces', mui: 'Accordion, AccordionSummary, AccordionDetails, AccordionActions', Component: AccordionDemo } satisfies Demo;
