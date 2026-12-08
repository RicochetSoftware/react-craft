import { FormControlLabel, FormGroup, Switch } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function SwitchDemo() {
  return (
    <>
      <Section title="Basic" note="Built from the OptionsSlider groove, UI-StatusBar fill and slider knob">
        <Switch defaultChecked aria-label="on" />
        <Switch aria-label="off" />
        <Switch disabled aria-label="disabled" />
        <Switch disabled defaultChecked aria-label="disabled on" />
        <Switch size="small" defaultChecked aria-label="small" />
      </Section>
      <Section title="Power colors">
        {(['health', 'mana', 'rage', 'energy', 'runic'] as const).map((c) => (
          <Switch key={c} color={c} defaultChecked aria-label={c} />
        ))}
      </Section>
      <Section title="With labels">
        <FormGroup>
          <FormControlLabel control={<Switch defaultChecked />} label="Enable Sound" />
          <FormControlLabel control={<Switch color="mana" />} label="Ambience" />
          <FormControlLabel control={<Switch />} label="Disabled" disabled />
        </FormGroup>
      </Section>
    </>
  );
}

export default { id: 'switch', title: 'Switch', group: 'Inputs', mui: 'Switch', Component: SwitchDemo } satisfies Demo;
