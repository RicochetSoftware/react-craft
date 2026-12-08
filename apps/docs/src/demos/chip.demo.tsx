import * as React from 'react';
import { Avatar, Chip, Stack } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function ChipDemo() {
  const [roles, setRoles] = React.useState(['Tank', 'Healer', 'Damage']);
  return (
    <>
      <Section title="Basic">
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <Chip label="Raid" />
          <Chip label="Outlined" variant="outlined" />
          <Chip label="Clickable" onClick={() => {}} />
          <Chip label="Disabled" disabled />
          <Chip label="Small" size="small" />
        </Stack>
      </Section>
      <Section title="Colors" note="palette names and item qualities">
        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Chip label="Uncommon" color="uncommon" />
          <Chip label="Rare" color="rare" />
          <Chip label="Epic" color="epic" />
          <Chip label="Legendary" color="legendary" />
          <Chip label="Hostile" color="error" variant="outlined" />
        </Stack>
      </Section>
      <Section title="Deletable, with avatar">
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {roles.map((r) => (
            <Chip
              key={r}
              label={r}
              avatar={<Avatar icon={{ Tank: 'ability_warrior_defensivestance', Healer: 'spell_holy_heal', Damage: 'ability_dualwield' }[r]} variant="rounded" />}
              onDelete={() => setRoles((xs) => xs.filter((x) => x !== r))}
            />
          ))}
          {roles.length < 3 && <Chip label="Reset" variant="outlined" onClick={() => setRoles(['Tank', 'Healer', 'Damage'])} />}
        </Stack>
      </Section>
    </>
  );
}

export default { id: 'chip', title: 'Chip', group: 'Data display', mui: 'Chip', Component: ChipDemo } satisfies Demo;
