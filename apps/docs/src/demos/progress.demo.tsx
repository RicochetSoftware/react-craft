import * as React from 'react';
import { Button, CircularProgress, LinearProgress, Stack, Typography, useTheme } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function useTicker(ms: number, step: number, loop = true) {
  const [v, setV] = React.useState(0);
  React.useEffect(() => {
    const t = setInterval(() => setV((x) => (x + step > 100 ? (loop ? 0 : 100) : x + step)), ms);
    return () => clearInterval(t);
  }, [ms, step, loop]);
  return v;
}

function CastBar() {
  const [p, setP] = React.useState(65);
  const [running, setRunning] = React.useState(false);
  React.useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setP((x) => {
      if (x >= 100) { setRunning(false); return 100; }
      return Math.min(100, x + 4);
    }), 60);
    return () => clearInterval(t);
  }, [running]);
  return (
    <Stack direction="row" spacing={2} alignItems="center">
      <LinearProgress variant="cast" value={p} label="Hearthstone" />
      <Button size="small" onClick={() => { setP(0); setRunning(true); }}>Cast</Button>
    </Stack>
  );
}

function Icon({ name }: { name: string }) {
  const t = useTheme();
  return <img src={t.icon(name)} alt="" />;
}

const ICONS = ['ability_warrior_savageblow', 'spell_frost_frostbolt02', 'spell_holy_holybolt', 'spell_nature_lightning'];

function ProgressDemo() {
  const cd = useTicker(100, 1);
  return (
    <>
      <Section title="Status bars" note="UI-StatusBar tinted with PowerBarColor; TooltipStatusBar border">
        <Stack spacing={2} style={{ width: 240 }}>
          <LinearProgress variant="determinate" value={72} color="health" label="17824 / 24750" />
          <LinearProgress variant="determinate" value={45} color="mana" label="9000 / 20000" />
          <LinearProgress variant="determinate" value={30} color="rage" label="30 / 100" />
          <LinearProgress variant="determinate" value={88} color="energy" />
          <LinearProgress variant="determinate" value={60} color="runic" />
          <LinearProgress variant="buffer" value={40} valueBuffer={70} color="health" />
          <LinearProgress />
        </Stack>
      </Section>

      <Section title="Cast bar" note='variant="cast": CastingBarFrame border, spark, flash on completion'>
        <Stack spacing={3}>
          <CastBar />
          <LinearProgress variant="cast" value={40} color="channel" label="Drain Soul" />
        </Stack>
      </Section>

      <Section title="Experience bar" note='variant="xp": MainMenuExpBar segments, valueBuffer = rested'>
        <div style={{ width: 640 }}>
          <LinearProgress variant="xp" value={38} valueBuffer={58} label="XP: 3,712 / 9,800" />
        </div>
      </Section>

      <Section title="Cooldown" note="CircularProgress determinate = action button cooldown swipe">
        <Stack direction="row" spacing={2} alignItems="center">
          {[0, 25, 60, 90].map((v, i) => (
            <CircularProgress key={v} variant="determinate" value={v} label={v === 0 ? undefined : Math.round((100 - v) / 10)}>
              <Icon name={ICONS[i]} />
            </CircularProgress>
          ))}
          <CircularProgress variant="determinate" value={cd} label={Math.ceil((100 - cd) / 10)}>
            <Icon name="inv_misc_rune_01" />
          </CircularProgress>
          <CircularProgress variant="determinate" value={cd} size={48} />
          <CircularProgress />
          <CircularProgress size={24} thickness={3} />
          <CircularProgress variant="indeterminate" shape="square">
            <Icon name="inv_misc_bag_10" />
          </CircularProgress>
        </Stack>
        <Typography variant="body2" color="disabled">
          Children are typically an ability icon.
        </Typography>
      </Section>
    </>
  );
}

export default { id: 'progress', title: 'Progress', group: 'Feedback', mui: 'LinearProgress, CircularProgress', Component: ProgressDemo } satisfies Demo;
