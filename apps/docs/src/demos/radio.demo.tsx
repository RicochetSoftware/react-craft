import * as React from 'react';
import { FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function RadioDemo() {
  const [loot, setLoot] = React.useState('group');
  return (
    <>
      <Section title="Radio group" note="UIRadioButtonTemplate">
        <FormControl>
          <FormLabel>Loot method</FormLabel>
          <RadioGroup value={loot} onChange={(_, v) => setLoot(v)} name="loot">
            <FormControlLabel value="ffa" control={<Radio />} label="Free for All" />
            <FormControlLabel value="rr" control={<Radio />} label="Round Robin" />
            <FormControlLabel value="master" control={<Radio />} label="Master Looter" />
            <FormControlLabel value="group" control={<Radio />} label="Group Loot" />
            <FormControlLabel value="nbg" control={<Radio />} label="Need Before Greed" disabled />
          </RadioGroup>
        </FormControl>
        <Typography variant="body2">Selected: {loot}</Typography>
      </Section>
      <Section title="Row / sizes">
        <RadioGroup row defaultValue="m">
          <FormControlLabel value="s" control={<Radio size="small" />} label="Small" />
          <FormControlLabel value="m" control={<Radio />} label="Medium" />
          <FormControlLabel value="l" control={<Radio size="large" />} label="Large" />
        </RadioGroup>
      </Section>
    </>
  );
}

export default { id: 'radio', title: 'Radio', group: 'Inputs', mui: 'Radio, RadioGroup', Component: RadioDemo } satisfies Demo;
