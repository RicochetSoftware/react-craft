import * as React from 'react';
import { Paper, Tab, TabContext, TabPanel, Tabs, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const PANELS = ['Character', 'Pet', 'Reputation', 'Skills', 'Currency'];

function TabsDemo() {
  const [tab, setTab] = React.useState(0);
  const [opt, setOpt] = React.useState('video');
  return (
    <>
      <Section title="Bottom tabs" note="CharacterFrameTabButtonTemplate, hanging under a panel (TabContext + TabPanel)">
        <TabContext value={tab} onChange={(_, v) => setTab(v)}>
          <div style={{ width: 460 }}>
            <Paper style={{ height: 120 }}>
              {PANELS.map((p, i) => (
                <TabPanel key={p} value={i}>
                  <Typography variant="subtitle1">{p}</Typography>
                  <Typography variant="body2">Panel {i + 1} of the character sheet.</Typography>
                </TabPanel>
              ))}
            </Paper>
            <Tabs variant="bottom" aria-label="character sheet">
              {PANELS.map((p, i) => (
                <Tab key={p} label={p} disabled={p === 'Pet'} value={i} />
              ))}
            </Tabs>
          </div>
        </TabContext>
      </Section>
      <Section title="Top tabs" note="OptionsFrameTabButtonTemplate (classic: character tabs flipped)">
        <div style={{ width: 460 }}>
          <Tabs value={opt} onChange={(_, v) => setOpt(v)} aria-label="options">
            <Tab value="video" label="Video" />
            <Tab value="sound" label="Sound & Voice" />
            <Tab value="interface" label="Interface" />
          </Tabs>
          <Paper style={{ height: 80 }}>
            <Typography variant="body2">Selected: {opt}</Typography>
          </Paper>
        </div>
      </Section>
      <Section title="Vertical" note="Interface Options category list">
        <TabContext defaultValue="controls" orientation="vertical">
          <Paper variant="box" style={{ padding: 8 }}>
            <Tabs orientation="vertical" aria-label="categories">
              <Tab value="controls" label="Controls" />
              <Tab value="combat" label="Combat" />
              <Tab value="display" label="Display" />
              <Tab value="social" label="Social" />
            </Tabs>
          </Paper>
          <Paper variant="box" style={{ flex: 1, minWidth: 220 }}>
            {['controls', 'combat', 'display', 'social'].map((v) => (
              <TabPanel key={v} value={v}>
                <Typography variant="subtitle1">{v[0].toUpperCase() + v.slice(1)}</Typography>
              </TabPanel>
            ))}
          </Paper>
        </TabContext>
      </Section>
    </>
  );
}

export default { id: 'tabs', title: 'Tabs', group: 'Navigation', mui: 'Tabs, Tab, TabContext, TabPanel', Component: TabsDemo } satisfies Demo;
