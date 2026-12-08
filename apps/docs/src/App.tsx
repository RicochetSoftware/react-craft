import * as React from 'react';
import {
  Box,
  Checkbox,
  CssBaseline,
  Divider,
  FormControlLabel,
  Link,
  List,
  ListItemButton,
  ListItemText,
  ListSubheader,
  MenuItem,
  Paper,
  ScrollArea,
  Select,
  Slider,
  Stack,
  TextField,
  ThemeProvider,
  Typography,
  type Era,
} from '@react-craft/ui';
import { demos } from './demos/registry';
import { Home } from './Home';

// The docs are built only from @react-craft/ui components: layout through Box /
// Stack and the `sx` prop, no stylesheet of their own.

const SIDEBAR_WIDTH = 190;

/** Sound settings, remembered per browser (storage may be unavailable). */
function useSoundSettings() {
  const load = () => {
    try {
      return { music: true, sfx: true, volume: 0.5, ...JSON.parse(localStorage.getItem('rc-docs-sound') ?? '{}') };
    } catch {
      return { music: true, sfx: true, volume: 0.5 };
    }
  };
  const [settings, setSettings] = React.useState<{ music: boolean; sfx: boolean; volume: number }>(load);
  const set = (patch: Partial<typeof settings>) =>
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem('rc-docs-sound', JSON.stringify(next));
      } catch {
        // private mode / blocked storage: keep it for this visit only
      }
      return next;
    });
  return [settings, set] as const;
}

function useHashState() {
  const read = () => {
    const p = new URLSearchParams(location.hash.slice(1));
    return {
      // no demo (or an unknown one) shows the landing page
      demo: p.get('demo') ?? '',
      era: (p.get('era') as Era) ?? 'wotlk',
      scale: Number(p.get('scale') ?? 1.25),
      bare: p.has('bare'),
    };
  };
  const [state, setState] = React.useState(read);
  React.useEffect(() => {
    const on = () => setState(read());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const href = (patch: Partial<ReturnType<typeof read>>) => {
    const next = { ...state, ...patch };
    const p = new URLSearchParams({ era: next.era, scale: String(next.scale) });
    if (next.demo) p.set('demo', next.demo);
    if (next.bare) p.set('bare', '');
    return `#${p.toString()}`;
  };
  const update = (patch: Partial<ReturnType<typeof read>>) => {
    location.hash = href(patch);
  };
  return [state, update, href] as const;
}

export function App() {
  const [{ demo, era, scale, bare }, update, href] = useHashState();
  const current = demos.find((d) => d.id === demo);
  const [sound, setSound] = useSoundSettings();
  const [query, setQuery] = React.useState('');
  const search = React.useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const matches = q
    ? demos.filter((d) => [d.title, d.id, d.group, d.mui ?? ''].some((t) => t.toLowerCase().includes(q)))
    : demos;
  const groups = [...new Set(matches.map((d) => d.group))];

  // "/" focuses the search, as on most docs sites
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.('input, textarea, [contenteditable]');
      if (e.key === '/' && !typing) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  React.useEffect(() => {
    if (!bare) scrollTo(0, 0);
  }, [demo, bare]);

  const main = (
    <Box component="main" data-demo={current?.id} sx={{ px: bare ? 2 : 4, py: bare ? 2 : 3, maxWidth: bare ? 'none' : 900, minWidth: 0 }}>
      {!current ? (
        <Home onPick={(id) => update({ demo: id })} />
      ) : (
        <>
          {!bare && (
            <Box component="header" sx={{ mb: 2 }}>
              <Typography variant="h3">{current.title}</Typography>
              {current.mui && (
                <Typography variant="body2" color="disabled">
                  MUI: {current.mui}
                </Typography>
              )}
              <Divider sx={{ mt: 1.5 }} />
            </Box>
          )}
          <current.Component />
        </>
      )}
    </Box>
  );

  return (
    <ThemeProvider
      era={era}
      scale={scale}
      assetBase="/wow"
      sfx={sound.sfx}
      music={sound.music}
      volume={sound.volume}
      style={{ minHeight: '100vh' }}
    >
      <CssBaseline />
      {bare ? (
        main
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: `calc(${SIDEBAR_WIDTH} * var(--rc-px)) 1fr`, minHeight: '100vh' }}>
          <Paper
            component="nav"
            sx={{ position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column', p: 2 }}
          >
            <Link href={href({ demo: '' })} underline="none" sx={{ mb: 1.5 }}>
              <Typography variant="h4">react-craft</Typography>
            </Link>
            <Stack spacing={1.5} sx={{ mb: 1.5 }}>
              <Select
                label="Era"
                size="small"
                fullWidth
                value={era}
                onChange={(e) => update({ era: e.target.value as Era })}
              >
                <MenuItem value="wotlk">Wrath (3.3.5a)</MenuItem>
                <MenuItem value="classic">Vanilla (1.12)</MenuItem>
              </Select>
              <Box>
                <Typography variant="caption" color="primary">
                  UI scale {scale.toFixed(2)}
                </Typography>
                <Slider
                  aria-label="UI scale"
                  min={1}
                  max={2}
                  step={0.05}
                  key={scale}
                  defaultValue={scale}
                  onChangeCommitted={(_, v) => update({ scale: v as number })}
                />
              </Box>
              <Box>
                <Stack>
                  <FormControlLabel
                    control={<Checkbox size="small" checked={sound.music} onChange={(_, v) => setSound({ music: v })} />}
                    label="Music"
                  />
                  <FormControlLabel
                    control={<Checkbox size="small" checked={sound.sfx} onChange={(_, v) => setSound({ sfx: v })} />}
                    label="Sound effects"
                  />
                </Stack>
                <Typography variant="caption" color="primary">
                  Volume {Math.round(sound.volume * 100)}%
                </Typography>
                <Slider
                  aria-label="Volume"
                  min={0}
                  max={100}
                  value={Math.round(sound.volume * 100)}
                  onChange={(_, v) => setSound({ volume: (v as number) / 100 })}
                />
              </Box>
            </Stack>
            <Divider sx={{ mb: 1 }} />
            <TextField
              size="small"
              fullWidth
              type="search"
              placeholder="Search components  ( / )"
              aria-label="Search components"
              value={query}
              inputRef={search}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && matches[0]) {
                  update({ demo: matches[0].id });
                  setQuery('');
                  (e.target as HTMLInputElement).blur();
                } else if (e.key === 'Escape') {
                  setQuery('');
                }
              }}
              sx={{ mb: 1 }}
            />
            <ScrollArea sx={{ flex: 1, minHeight: 0 }}>
              <List dense disablePadding>
                {!q && (
                  <ListItemButton dense href={href({ demo: '' })} selected={!current} aria-current={!current ? 'page' : undefined}>
                    <ListItemText primary="Overview" />
                  </ListItemButton>
                )}
                {matches.length === 0 && (
                  <Typography variant="body2" color="disabled" sx={{ px: 1, py: 0.5 }}>
                    No components match "{query}"
                  </Typography>
                )}
                {groups.map((g) => (
                  <React.Fragment key={g}>
                    <ListSubheader disableSticky>{g}</ListSubheader>
                    {matches
                      .filter((d) => d.group === g)
                      .map((d) => (
                        <ListItemButton
                          key={d.id}
                          dense
                          href={href({ demo: d.id })}
                          selected={d.id === current?.id}
                          aria-current={d.id === current?.id ? 'page' : undefined}
                        >
                          <ListItemText primary={d.title} />
                        </ListItemButton>
                      ))}
                  </React.Fragment>
                ))}
              </List>
            </ScrollArea>
          </Paper>
          {main}
        </Box>
      )}
    </ThemeProvider>
  );
}
