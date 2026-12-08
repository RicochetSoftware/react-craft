import { Stack, Typography, QUALITIES } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const VARIANTS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'subtitle1', 'subtitle2', 'body1', 'body2', 'caption', 'overline', 'number', 'error', 'glue', 'chat'] as const;

function TypographyDemo() {
  return (
    <>
      <Section title="Variants" note="Each maps to a FrameXML Font object (fonts.xml)">
        <Stack spacing={0.5}>
          {VARIANTS.map((v) => (
            <Typography key={v} variant={v}>
              {v}: Lok'tar ogar!
            </Typography>
          ))}
        </Stack>
      </Section>
      <Section title="Item quality colors">
        <Stack spacing={0.25}>
          {QUALITIES.map((q) => (
            <Typography key={q} color={q}>
              [{q[0].toUpperCase() + q.slice(1)} item]
            </Typography>
          ))}
        </Stack>
      </Section>
      <Section title="Any font object">
        <Typography font="GameFontGreen">GameFontGreen</Typography>
        <Typography font="GameFontRed">GameFontRed</Typography>
        <Typography font="CombatTextFont">-1337</Typography>
      </Section>
    </>
  );
}

export default { id: 'typography', title: 'Typography', group: 'Data display', mui: 'Typography', Component: TypographyDemo } satisfies Demo;
