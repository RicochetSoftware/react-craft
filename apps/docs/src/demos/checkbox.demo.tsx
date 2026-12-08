import * as React from 'react';
import { Checkbox, FormControl, FormControlLabel, FormGroup, FormHelperText, FormLabel, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function CheckboxDemo() {
  const [loot, setLoot] = React.useState({ green: true, blue: true, purple: false });
  const all = Object.values(loot);
  return (
    <>
      <Section title="Basic" note="UICheckButtonTemplate">
        <Checkbox defaultChecked aria-label="checked" />
        <Checkbox aria-label="unchecked" />
        <Checkbox indeterminate aria-label="indeterminate" />
        <Checkbox disabled aria-label="disabled" />
        <Checkbox disabled defaultChecked aria-label="disabled checked" />
      </Section>
      <Section title="Sizes">
        <Checkbox size="small" defaultChecked aria-label="small" />
        <Checkbox defaultChecked aria-label="medium" />
        <Checkbox size="large" defaultChecked aria-label="large" />
      </Section>
      <Section title="With labels">
        <FormGroup>
          <FormControlLabel control={<Checkbox defaultChecked />} label="Show Enemy Nameplates" />
          <FormControlLabel control={<Checkbox />} label="Auto Loot" />
          <FormControlLabel control={<Checkbox />} label="Disabled option" disabled />
          <FormControlLabel control={<Checkbox />} label="Label on the left" labelPlacement="start" />
        </FormGroup>
      </Section>
      <Section title="Parent / indeterminate">
        <FormControl>
          <FormLabel>Auto-roll on loot</FormLabel>
          <FormControlLabel
            label="All qualities"
            control={
              <Checkbox
                checked={all.every(Boolean)}
                indeterminate={all.some(Boolean) && !all.every(Boolean)}
                onChange={(_, c) => setLoot({ green: c, blue: c, purple: c })}
              />
            }
          />
          <FormGroup sx={{ pl: 3 }}>
            {(['green', 'blue', 'purple'] as const).map((k) => (
              <FormControlLabel
                key={k}
                label={<Typography component="span" color={k === 'green' ? 'uncommon' : k === 'blue' ? 'rare' : 'epic'}>{k}</Typography>}
                control={<Checkbox size="small" checked={loot[k]} onChange={(_, c) => setLoot({ ...loot, [k]: c })} />}
              />
            ))}
          </FormGroup>
          <FormHelperText>Applies to group loot only.</FormHelperText>
        </FormControl>
      </Section>
    </>
  );
}

export default { id: 'checkbox', title: 'Checkbox', group: 'Inputs', mui: 'Checkbox, FormControlLabel, FormGroup', Component: CheckboxDemo } satisfies Demo;
