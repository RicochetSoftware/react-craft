import * as React from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  ItemSlot,
  ItemTooltip,
  LinearProgress,
  Money,
  Paper,
  Slider,
  Stack,
  Tooltip,
  Typography,
} from '@react-craft/ui';
import { CodeBlock } from './demos/Section';

const REPO = 'https://github.com/RicochetSoftware/react-craft';
const CAST_MS = 2500; // Frostbolt
const GCD_MS = 1500;
const LOOP_MS = 4200; // cast, then a pause before the next one

/**
 * One rAF clock driving the showcase: a Frostbolt cast repeating, the global
 * cooldown sweeping on its action slot, mana spent on each cast and regenerating,
 * health ticking. Static when the visitor prefers reduced motion.
 */
function useCastLoop() {
  const [t, setT] = React.useState(1800);
  React.useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setT(now - start);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const phase = t % LOOP_MS;
  const casts = Math.floor(t / LOOP_MS);
  const cast = Math.min(100, (phase / CAST_MS) * 100);
  const gcd = phase < GCD_MS ? 1 - phase / GCD_MS : 0;
  // mana: -12% when a cast lands, regenerating toward full in between
  const sinceLand = phase >= CAST_MS ? phase - CAST_MS : phase + LOOP_MS - CAST_MS;
  const mana = casts === 0 && phase < CAST_MS ? 58 : Math.min(70, 46 + (sinceLand / LOOP_MS) * 12);
  const health = 82 + Math.sin(t / 1400) * 4;
  return { cast, gcd, mana, health };
}
import { demos } from './demos/registry';

const INSTALL = `npm install @react-craft/ui
npm install --save-dev @react-craft/assets`;

const EXTRACT = `# reads the MPQ archives of your own client (1.12 or 3.3.5a)
npx react-craft-assets "C:\\Games\\World of Warcraft 3.3.5a" --out public/wow`;

const USAGE = `import { Button, CssBaseline, Paper, ThemeProvider, Typography } from '@react-craft/ui';
import '@react-craft/ui/styles.css';

export function App() {
  return (
    <ThemeProvider era="wotlk" assetBase="/wow">
      <CssBaseline />
      <Paper sx={{ p: 3, width: 300 }}>
        <Typography variant="h5">Ready Check</Typography>
        <Typography variant="body2">Are you ready?</Typography>
        <Button>Ready</Button>
        <Button variant="outlined">Not Ready</Button>
      </Paper>
    </ThemeProvider>
  );
}`;

/** The docs landing page: what this is, a few live examples, how to start. */
export function Home({ onPick }: { onPick: (id: string) => void }) {
  const [ready, setReady] = React.useState<boolean | null>(null);
  const [fov, setFov] = React.useState(70);
  const { cast, gcd, mana, health } = useCastLoop();
  const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h2">react-craft</Typography>
        <Typography variant="h6" sx={{ mt: 1 }}>
          World of Warcraft–styled React components with Material UI's API.
        </Typography>
        <Typography variant="body1" sx={{ mt: 1.5, maxWidth: 640 }}>
          {demos.length} component pages covering MUI's core set, from Button and Dialog to{' '}
          Tabs, Select and Table, drawn with the game's own art and fonts.
          Behaviour and accessibility come from Base UI. Classic (1.12) and Wrath (3.3.5a) ship side by side: switch
          era in the sidebar.
        </Typography>
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Button href={REPO} target="_blank" rel="noreferrer">
            View on GitHub
          </Button>
          <Button variant="outlined" onClick={() => onPick('button')}>
            Browse components
          </Button>
        </Stack>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(calc(260 * var(--rc-px)), 1fr))', gap: 2 }}>
        <Paper sx={{ p: 2.5 }}>
          <Typography variant="h5">Ready Check</Typography>
          <Typography variant="body2" sx={{ mt: 0.5, mb: 2 }}>
            {ready === null ? 'Are you ready?' : ready ? 'You are ready.' : 'You are not ready.'}
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button onClick={() => setReady(true)}>Ready</Button>
            <Button variant="outlined" onClick={() => setReady(false)}>
              Not Ready
            </Button>
          </Stack>
        </Paper>

        <Paper variant="dark" sx={{ p: 2.5 }}>
          <Stack spacing={1}>
            <LinearProgress
              variant="determinate"
              value={health}
              color="health"
              label={`${fmt((health / 100) * 31250)} / 31,250`}
            />
            <LinearProgress variant="determinate" value={mana} color="mana" label={`${fmt((mana / 100) * 20000)} / 20,000`} />
            <LinearProgress variant="cast" value={cast} label="Frostbolt" />
          </Stack>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mt: 2 }}>
            <Tooltip
              title={
                <ItemTooltip
                  name="Shadow's Edge"
                  quality="epic"
                  lines={[
                    'Binds when picked up',
                    { text: 'Two-Hand', right: 'Axe' },
                    '+75 Strength',
                    'Equip: Increases your critical strike rating by 46.',
                  ]}
                  sellPrice={250000}
                />
              }
            >
              <ItemSlot icon="inv_axe_09" quality="epic" />
            </Tooltip>
            <ItemSlot icon="inv_misc_food_15" count={20} />
            <ItemSlot icon="spell_frost_frostbolt02" hotkey="1" cooldown={gcd} />
            {/* pushed right, and onto its own line when the card is narrow */}
            <Money amount={1234567} sx={{ ml: 'auto' }} />
          </Box>
        </Paper>

        <Paper variant="box" sx={{ p: 2.5 }}>
          <Typography variant="subtitle1">Display</Typography>
          <FormControlLabel control={<Checkbox defaultChecked />} label="Show Helm" />
          <FormControlLabel control={<Checkbox />} label="Show Cloak" />
          <Typography variant="caption" color="primary" sx={{ display: 'block', mt: 1.5 }}>
            Field of view {fov}°
          </Typography>
          <Slider value={fov} min={50} max={90} onChange={(_, v) => setFov(v as number)} limits={['Narrow', 'Wide']} />
        </Paper>
      </Box>

      <Alert severity="info" variant="outlined">
        Game assets are not included. Textures, fonts and icons are Blizzard's: you extract them from your own installed
        client for personal use, and the packages ship code and CSS only.
      </Alert>

      <Box>
        <Typography variant="h4">Get started</Typography>
        <Divider sx={{ mt: 1, mb: 2 }} />
        <Stack spacing={2}>
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              1. Install
            </Typography>
            <CodeBlock code={INSTALL} filename="terminal" />
          </Box>
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              2. Extract the art from your client
            </Typography>
            <CodeBlock code={EXTRACT} filename="terminal" />
          </Box>
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              3. Wrap your app and use the components
            </Typography>
            <CodeBlock code={USAGE} filename="App.tsx" />
          </Box>
        </Stack>
      </Box>

      <Stack direction="row" spacing={1} alignItems="center">
        <Typography variant="body2">Browse every component in the sidebar, or start with</Typography>
        <Button size="small" onClick={() => onPick('button')}>
          Button
        </Button>
        <Button size="small" onClick={() => onPick('dialog')}>
          Dialog
        </Button>
        <Button size="small" onClick={() => onPick('itemslot')}>
          ItemSlot
        </Button>
      </Stack>
    </Stack>
  );
}
