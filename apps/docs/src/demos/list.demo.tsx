import * as React from 'react';
import { Avatar, Chip, List, ListItem, ListItemAvatar, ListItemButton, ListItemIcon, ListItemText, ListSubheader, Paper, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const QUESTS = [
  { zone: 'Borean Tundra', quests: ['Too Close for Comfort', 'Plug the Sinkholes', 'Farshire'] },
  { zone: 'Howling Fjord', quests: ['Hell Has Frozen Over...', 'Daggercap Divin\'', 'The Lodestone'] },
];

function ListDemo() {
  const [selected, setSelected] = React.useState('Plug the Sinkholes');
  return (
    <>
      <Section title="Quest log" note="ListSubheader + ListItemButton with UI-QuestTitleHighlight">
        <Paper style={{ width: 300, maxHeight: 260, overflow: 'auto' }}>
          <List dense disablePadding>
            {QUESTS.map((z) => (
              <React.Fragment key={z.zone}>
                <ListSubheader>{z.zone}</ListSubheader>
                {z.quests.map((q) => (
                  <ListItemButton key={q} selected={selected === q} onClick={() => setSelected(q)}>
                    <ListItemText primary={`[${70 + q.length % 9}] ${q}`} />
                  </ListItemButton>
                ))}
              </React.Fragment>
            ))}
          </List>
        </Paper>
      </Section>
      <Section title="Friends list" note="avatars, two-line text, secondary action">
        <Paper style={{ width: 320 }} variant="tooltip">
          <List disablePadding>
            {[
              ['Arthas', 'Level 80 Death Knight - Icecrown', 'spell_shadow_deathcoil', 'deathknight'],
              ['Jaina', 'Level 80 Mage - Dalaran', 'spell_frost_frostbolt02', 'mage'],
              ['Thrall', 'Offline', 'spell_nature_bloodlust', 'shaman'],
            ].map(([name, info, icon, cls]) => (
              <ListItem key={name} disablePadding secondaryAction={<Chip size="small" label="Whisper" onClick={() => {}} />}>
                <ListItemButton disabled={info === 'Offline'}>
                  <ListItemAvatar>
                    <Avatar icon={icon} size={28} />
                  </ListItemAvatar>
                  <ListItemText
                    primary={<span style={{ color: info === 'Offline' ? undefined : `var(--rc-class-${cls})` }}>{name}</span>}
                    secondary={info}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Paper>
      </Section>
      <Section title="Plain items with icons">
        <List style={{ width: 260 }}>
          {['Character', 'Spellbook', 'Talents'].map((t, i) => (
            <ListItem key={t} divider={i < 2}>
              <ListItemIcon>
                <img src={`/wow/wotlk/icons/${['inv_misc_book_09', 'inv_misc_book_11', 'ability_marksmanship'][i]}.png`} alt="" />
              </ListItemIcon>
              <ListItemText primary={t} />
            </ListItem>
          ))}
        </List>
        <Typography variant="caption" color="disabled">
          ListItem divider uses a faded gold rule.
        </Typography>
      </Section>
    </>
  );
}

export default { id: 'list', title: 'List', group: 'Data display', mui: 'List, ListItem, ListItemButton, ListItemText, ListItemIcon, ListItemAvatar, ListSubheader', Component: ListDemo } satisfies Demo;
