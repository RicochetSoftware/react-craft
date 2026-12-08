import * as React from 'react';
import { Box, FormControl, IconButton, Input, InputAdornment, InputLabel, Stack, TextField, useTheme } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function TextFieldDemo() {
  const { icon } = useTheme();
  const [name, setName] = React.useState('Arthas');
  const invalid = name.length > 0 && !/^[A-Za-z]+$/.test(name);
  return (
    <>
      <Section title="Basic" note="InputBoxTemplate (Common-Input-Border), ChatFontNormal">
        <TextField label="Character name" value={name} onChange={(e) => setName(e.target.value)} />
        <TextField label="Realm" placeholder="Icecrown" />
        <TextField label="Disabled" defaultValue="Northrend" disabled />
      </Section>
      <Section title="Validation">
        <TextField
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={invalid}
          helperText={invalid ? 'Names may only contain letters.' : 'Two to twelve letters.'}
          required
        />
        <TextField label="Password" type="password" defaultValue="hunter2" helperText="Never share your password." />
      </Section>
      <Section title="Adornments & sizes">
        <Stack spacing={1.5}>
          <TextField
            label="Search"
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <img src={icon('inv_misc_spyglass_02')} alt="" />
                </InputAdornment>
              ),
            }}
          />
          <FormControl>
            <InputLabel>Buyout</InputLabel>
            <Input
              defaultValue="125"
              endAdornment={<InputAdornment position="end">gold</InputAdornment>}
              sx={{ width: 160 }}
            />
          </FormControl>
          <TextField
            label="Whisper"
            defaultValue="lf healer"
            InputProps={{ endAdornment: <IconButton variant="close" size="small" aria-label="Clear" /> }}
          />
        </Stack>
      </Section>
      <Section title="Multiline" note="OptionsBox backdrop, like the macro editor">
        <TextField
          label="Macro"
          multiline
          rows={4}
          defaultValue={'/cast [@mouseover,help] Flash Heal\n/stopmacro [@mouseover,exists]\n/cast Flash Heal'}
          sx={{ width: 300 }}
        />
      </Section>
      <Section title="Full width">
        <Box sx={{ width: 360 }}>
          <TextField label="Guild message of the day" fullWidth defaultValue="Raid tonight at 8: ICC 25" />
        </Box>
      </Section>
    </>
  );
}

export default { id: 'textfield', title: 'Text Field', group: 'Inputs', mui: 'TextField, Input, InputLabel, InputAdornment, FormHelperText', Component: TextFieldDemo } satisfies Demo;
