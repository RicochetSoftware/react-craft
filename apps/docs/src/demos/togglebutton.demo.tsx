import * as React from 'react';
import { ToggleButton, ToggleButtonGroup, Typography, useTheme } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const ROLES = [
  { value: 'tank', icon: 'ability_warrior_defensivestance', label: 'Tank' },
  { value: 'healer', icon: 'spell_holy_flashheal', label: 'Healer' },
  { value: 'dps', icon: 'ability_dualwield', label: 'Damage' },
];

function ToggleButtonDemo() {
  const { icon } = useTheme();
  const [align, setAlign] = React.useState<string | null>('left');
  const [roles, setRoles] = React.useState<string[]>(['healer']);
  return (
    <>
      <Section title="Exclusive" note="Pressed = CheckButtonHilight, the gold frame of an active action button">
        <ToggleButtonGroup exclusive value={align} onChange={(_, v) => setAlign(v as string | null)} aria-label="Chat alignment">
          <ToggleButton value="left">Left</ToggleButton>
          <ToggleButton value="center">Center</ToggleButton>
          <ToggleButton value="right">Right</ToggleButton>
          <ToggleButton value="off" disabled>Off</ToggleButton>
        </ToggleButtonGroup>
        <Typography variant="body2">{String(align)}</Typography>
      </Section>
      <Section title="Multiple with icons" note="LFG role picker">
        <ToggleButtonGroup value={roles} onChange={(_, v) => setRoles(v as string[])} size="large" aria-label="Roles">
          {ROLES.map((r) => (
            <ToggleButton key={r.value} value={r.value} aria-label={r.label}>
              <img src={icon(r.icon)} alt="" />
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        <Typography variant="body2">{roles.join(', ') || 'none'}</Typography>
      </Section>
      <Section title="Standalone / sizes / vertical">
        <ToggleButton value="auto" defaultSelected>Auto Loot</ToggleButton>
        <ToggleButton value="s" size="small">Small</ToggleButton>
        <ToggleButtonGroup orientation="vertical" exclusive defaultValue="a" size="small">
          <ToggleButton value="a">Say</ToggleButton>
          <ToggleButton value="b">Party</ToggleButton>
          <ToggleButton value="c">Guild</ToggleButton>
        </ToggleButtonGroup>
      </Section>
    </>
  );
}

export default { id: 'togglebutton', title: 'Toggle Button', group: 'Inputs', mui: 'ToggleButton, ToggleButtonGroup', Component: ToggleButtonDemo } satisfies Demo;
