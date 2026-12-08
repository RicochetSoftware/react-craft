import * as React from 'react';
import {
  Button, Menu, MenuCheckboxItem, MenuDivider, MenuItem, MenuLabel, MenuList, MenuRadioGroup, MenuRadioItem, SubMenu, Typography, useTheme,
} from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function MenuDemo() {
  const { icon } = useTheme();
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
  const [last, setLast] = React.useState('');
  const [loot, setLoot] = React.useState('group');
  const [open, setOpen] = React.useState(true);
  const openRef = React.useRef<HTMLButtonElement>(null);
  return (
    <>
      <Section title="Unit popup" note="Trigger API; check items, radio group, submenu, title rows">
        <div style={{ height: 230 }}>
          <Button ref={openRef} onClick={() => setOpen((o) => !o)}>
            Thrall
          </Button>
          <Menu open={open} onClose={() => setOpen(false)} anchorEl={() => openRef.current} modal={false}>
            <MenuLabel>Thrall</MenuLabel>
            <MenuItem onClick={() => setLast('whisper')}>Whisper</MenuItem>
            <MenuItem onClick={() => setLast('invite')}>Invite</MenuItem>
            <MenuItem disabled>Trade</MenuItem>
            <SubMenu label="Loot Method">
              <MenuRadioGroup value={loot} onValueChange={setLoot}>
                <MenuRadioItem value="free">Free for All</MenuRadioItem>
                <MenuRadioItem value="group">Group Loot</MenuRadioItem>
                <MenuRadioItem value="master">Master Looter</MenuRadioItem>
              </MenuRadioGroup>
            </SubMenu>
            <MenuCheckboxItem defaultChecked>Show Raid Frames</MenuCheckboxItem>
            <MenuDivider />
            <MenuItem secondary="Ctrl+I" icon={<img src={icon('inv_misc_spyglass_02')} alt="" />}>
              Inspect
            </MenuItem>
            <MenuItem>Cancel</MenuItem>
          </Menu>
        </div>
      </Section>
      <Section title="MUI anchorEl API">
        <Button variant="outlined" onClick={(e) => setAnchor(e.currentTarget)}>
          Options
        </Button>
        <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} variant="dark">
          {['Set Focus', 'Follow', 'Duel'].map((t) => (
            <MenuItem key={t} onClick={() => { setLast(t); setAnchor(null); }}>
              {t}
            </MenuItem>
          ))}
        </Menu>
        <Typography variant="body2">Last action: {last || '—'}</Typography>
      </Section>
      <Section title="MenuList (static)">
        <MenuList>
          <MenuItem selected>Normal</MenuItem>
          <MenuItem>Heroic</MenuItem>
          <MenuItem disabled>Mythic</MenuItem>
        </MenuList>
        <MenuList surface="dark">
          <MenuLabel>Dark backdrop</MenuLabel>
          <MenuItem>Reset Instances</MenuItem>
          <MenuItem>Leave Party</MenuItem>
        </MenuList>
      </Section>
    </>
  );
}

export default { id: 'menu', title: 'Menu', group: 'Navigation', mui: 'Menu, MenuItem, MenuList', Component: MenuDemo } satisfies Demo;
