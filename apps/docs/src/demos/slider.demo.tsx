import * as React from 'react';
import { Slider, Stack, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function SliderDemo() {
  const [vol, setVol] = React.useState(70);
  return (
    <>
      <Section title="Options slider" note="OptionsSliderTemplate with Low/High labels; WoW sliders have no fill (track={false})">
        <Slider label="Master Volume" value={vol} onChange={(_, v) => setVol(v as number)} limits={['0%', '100%']} track={false} />
        <Typography variant="body2">{vol}%</Typography>
      </Section>
      <Section title="With fill and value label">
        <Stack spacing={3} sx={{ width: 240 }}>
          <Slider defaultValue={30} valueLabelDisplay="auto" aria-label="Field of view" style={{ width: '100%' }} />
          <Slider defaultValue={[20, 60]} valueLabelDisplay="on" aria-label="Level range" min={1} max={80} style={{ width: '100%' }} />
        </Stack>
      </Section>
      <Section title="Marks">
        <Slider
          label="UI Scale"
          defaultValue={1}
          min={0.64}
          max={1.15}
          step={0.01}
          marks={[
            { value: 0.64, label: '0.64' },
            { value: 0.9, label: '0.9' },
            { value: 1, label: '1.0' },
            { value: 1.15, label: '1.15' },
          ]}
          style={{ width: 260 }}
        />
        <Slider label="Spell detail" defaultValue={2} min={0} max={5} step={1} marks track={false} limits={['Low', 'High']} />
      </Section>
      <Section title="Vertical / small / disabled">
        <Slider orientation="vertical" defaultValue={40} aria-label="Vertical" limits />
        <Slider size="small" defaultValue={50} aria-label="Small" />
        <Slider disabled defaultValue={50} aria-label="Disabled" limits />
      </Section>
    </>
  );
}

export default { id: 'slider', title: 'Slider', group: 'Inputs', mui: 'Slider', Component: SliderDemo } satisfies Demo;
