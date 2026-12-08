import * as React from 'react';
import { Autocomplete, Stack, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const ZONES = [
  'Borean Tundra', 'Crystalsong Forest', 'Dalaran', 'Dragonblight', 'Grizzly Hills', 'Howling Fjord',
  'Icecrown', 'Sholazar Basin', 'The Storm Peaks', "Wintergrasp", "Zul'Drak",
];

interface Spec { label: string; cls: string }
const SPECS: Spec[] = [
  { label: 'Holy', cls: 'paladin' }, { label: 'Protection', cls: 'paladin' }, { label: 'Retribution', cls: 'paladin' },
  { label: 'Discipline', cls: 'priest' }, { label: 'Shadow', cls: 'priest' },
  { label: 'Frost', cls: 'deathknight' }, { label: 'Unholy', cls: 'deathknight' },
  { label: 'Arcane', cls: 'mage' }, { label: 'Fire', cls: 'mage' },
];

function AutocompleteDemo() {
  const [zone, setZone] = React.useState<string | null>('Icecrown');
  return (
    <>
      <Section title="Single" note="Combobox in an InputBoxTemplate field; DropDownList popup">
        <Stack spacing={1}>
          <Autocomplete label="Zone" options={ZONES} value={zone} onChange={(_, v) => setZone(v)} placeholder="Type a zone…" />
          <Typography variant="body2">Selected: {zone ?? '—'}</Typography>
        </Stack>
        <Autocomplete label="Disabled" options={ZONES} defaultValue="Dalaran" disabled />
      </Section>
      <Section title="Objects, custom option, multiple">
        <Autocomplete<Spec, true>
          label="Wanted specs"
          multiple
          options={SPECS}
          defaultValue={[SPECS[0], SPECS[3]]}
          getOptionLabel={(s) => `${s.label} ${s.cls[0].toUpperCase()}${s.cls.slice(1)}`}
          renderOption={(s) => (
            <span>
              {s.label} <span style={{ color: `var(--rc-class-${s.cls})` }}>{s.cls}</span>
            </span>
          )}
          sx={{ width: 300 }}
        />
      </Section>
      <Section title="Error / helper text">
        <Autocomplete label="Realm" options={['Icecrown', 'Lordaeron', 'Blackrock']} error helperText="Realm is full." />
      </Section>
    </>
  );
}

export default { id: 'autocomplete', title: 'Autocomplete', group: 'Inputs', mui: 'Autocomplete', Component: AutocompleteDemo } satisfies Demo;
