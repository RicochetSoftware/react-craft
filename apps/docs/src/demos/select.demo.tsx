import * as React from 'react';
import { MenuDivider, MenuItem, MenuLabel, NativeSelect, Select, Stack, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const REALMS = ['Icecrown', 'Lordaeron', 'Blackrock', 'Frostmourne', 'Onyxia'];

function SelectDemo() {
  const [realm, setRealm] = React.useState('Lordaeron');
  const [classes, setClasses] = React.useState<string[]>(['Warrior', 'Priest']);
  return (
    <>
      <Section title="Basic" note="UIDropDownMenuTemplate; the list opens below like WoW's">
        <div>
          <Select label="Realm" value={realm} onChange={(e) => setRealm(e.target.value as string)}>
            {REALMS.map((r) => (
              <MenuItem key={r} value={r}>
                {r}
              </MenuItem>
            ))}
          </Select>
        </div>
      </Section>
      <Section title="Placeholder, sizes, disabled">
        <Stack direction="row" spacing={3} alignItems="flex-end">
          <Select label="Faction" placeholder="Choose…" displayEmpty defaultValue="">
            <MenuItem value="alliance">Alliance</MenuItem>
            <MenuItem value="horde">Horde</MenuItem>
          </Select>
          <Select size="small" width={110} defaultValue="enUS">
            <MenuItem value="enUS">English</MenuItem>
            <MenuItem value="deDE">Deutsch</MenuItem>
          </Select>
          <Select label="Locked" disabled defaultValue="a">
            <MenuItem value="a">Unavailable</MenuItem>
          </Select>
        </Stack>
      </Section>
      <Section title="Multiple">
        <Select
          label="Classes"
          multiple
          width={200}
          value={classes}
          onChange={(e) => setClasses(e.target.value as string[])}
        >
          <MenuLabel>Melee</MenuLabel>
          <MenuItem value="Warrior">Warrior</MenuItem>
          <MenuItem value="Rogue">Rogue</MenuItem>
          <MenuDivider />
          <MenuLabel>Caster</MenuLabel>
          <MenuItem value="Priest">Priest</MenuItem>
          <MenuItem value="Mage">Mage</MenuItem>
        </Select>
        <Typography variant="body2">{classes.join(' + ') || 'none'}</Typography>
      </Section>
      <Section title="NativeSelect">
        <NativeSelect label="Loot threshold" defaultValue="2">
          <option value="2">Uncommon</option>
          <option value="3">Rare</option>
          <option value="4">Epic</option>
        </NativeSelect>
      </Section>
    </>
  );
}

export default { id: 'select', title: 'Select', group: 'Inputs', mui: 'Select, NativeSelect', Component: SelectDemo } satisfies Demo;
