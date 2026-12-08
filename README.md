# react-craft

World of Warcraft–styled React components with Material UI's API.

`<Button>`, `<Dialog>`, `<Tabs>`, `<Select>`, `<Tooltip>` and the rest take the same props as in MUI, but they render with the game's own art: UI-Panel-Button, UI-DialogBox backdrops, GameTooltip, character-sheet tabs and Friz Quadrata. Behaviour and accessibility come from [Base UI](https://base-ui.com), MUI's unstyled library.

Two eras ship side by side: **classic** (1.12) and **wotlk** (3.3.5a).

> **Game assets are not included.** The textures and fonts belong to Blizzard Entertainment. You extract them from **your own** installed client with the bundled CLI, for personal use. The npm packages contain code and CSS only. Don't redistribute the extracted files or commit them to a public repository.

---

## Contents

- [Installation](#installation)
- [Extracting the assets](#extracting-the-assets)
- [Setup](#setup)
- [Usage](#usage)
- [Components](#components)
- [Development](#development)

---

## Installation

You need **Node 20+** and **React 19**.

```sh
npm install @react-craft/ui
npm install --save-dev @react-craft/assets      # the extractor CLI, see below
```

> **Not on npm yet.** Until the first release, build from this repo and install from the folder:
>
> ```sh
> git clone https://github.com/RicochetSoftware/react-craft.git && cd react-craft
> pnpm install && pnpm build
> cd ../your-app
> npm install ../react-craft/packages/ui ../react-craft/packages/assets
> ```

## Extracting the assets

`@react-craft/assets` reads your client's MPQ archives directly. It uses StormLib compiled to WebAssembly, so you don't need Python, a C compiler or any other tool besides Node. It writes the textures, fonts and icons the components need:

```sh
npx react-craft-assets "C:\Games\World of Warcraft 3.3.5a" --out public/wow
npx react-craft-assets "C:\Games\World of Warcraft 1.12"   --out public/wow
```

```
public/wow/
  wotlk/
    theme.json        texture metrics + typography, read by <ThemeProvider>
    button/ backdrop/ tab/ ...   ~100 UI textures as PNG
    fonts/            frizqt__.ttf, arialn.ttf, morpheus.ttf, skurri.ttf
    sound/            UI sounds (.wav) and the login-screen theme (menu-music.mp3)
    icons/            spell/item icons (~6k for 3.3.5a)
  classic/
    ...
```

- **Version detection:** the version is detected from the archives. 1.12.x and 3.3.5a clients are supported.
- **Mods are ignored:** only Blizzard's stock archives are read. Third-party `patch-*.mpq` mods in the client folder are skipped, so the output matches the original game.
- **Speed:** a run takes 5–10 seconds. Use `--no-icons` to skip the icons if you don't use `ItemSlot`, `Avatar` icons or `useTheme().icon()`.
- **Your own repo:** add the output folder to your `.gitignore`.

| Option | Default | |
|---|---|---|
| `-o, --out <dir>` | `public/wow` | Output folder. Each era goes in its own subfolder. |
| `--era <classic\|wotlk>` | detected | Force the era. |
| `--locale <code>` | `enUS` | Locale folder inside `Data/` (`enGB`, `deDE`, …). |
| `--no-icons` | | Skip `Interface/Icons`. |
| `--no-sound` | | Skip UI sounds and the menu music (~3.5 MB for 1.12, ~11 MB for 3.3.5a). |
| `--dump <dir>` | | Also write the FrameXML index and raw XML/Lua (for contributors). |

## Setup

Serve the output folder as static files: Vite and Next.js serve `public/` as-is. Wrap your app in `ThemeProvider` and import the stylesheet once:

```tsx
import { CssBaseline, ThemeProvider } from '@react-craft/ui';
import '@react-craft/ui/styles.css';

export function App() {
  return (
    <ThemeProvider era="wotlk" assetBase="/wow">
      <CssBaseline />
      {/* your UI */}
    </ThemeProvider>
  );
}
```

| Prop | Default | |
|---|---|---|
| `era` | `"wotlk"` | `"classic"` or `"wotlk"`: which extracted art to use. |
| `assetBase` | `"/wow"` | URL where the extractor output is served. |
| `scale` | `1.25` | CSS pixels per WoW UI unit. Every size in the kit scales with it. |
| `theme` | | A pre-loaded `theme.json` object, which skips the fetch (e.g. for SSR). |
| `sfx` | `true` | Play the game's UI sound effects. |
| `music` | `false` | Loop the era's login-screen theme (Wrath's or Vanilla's). |
| `volume` | `0.5` | Master volume for effects and music, 0–1. |

### Sound

Components play the same UI sounds the game plays for the same action, looked up through the client's `SoundEntries.dbc`. Buttons play `igMainMenuOption`, checkboxes and switches play `igMainMenuOptionCheckBoxOn`/`Off`, tabs play `igCharacterInfoTab`, dialogs play `igMainMenuOpen`/`Close`, drawers play the character-sheet open and close, pagination plays the spellbook page turn, and menus and scroll buttons play `UChatScrollButton`. Override or silence a button's sound with `sound`, e.g. `<Button sound={false}>`, or play one yourself with `useUiSound()`. Browsers only allow audio after the visitor has interacted with the page, so music that starts enabled begins on the first click.

Add `<CssBaseline />` inside the provider to give the page itself a WoW background: the stone-tablet texture, darkened (`dim`, default 0.6), or `background="none"` for flat black.

Components render plain fallbacks until `theme.json` has loaded, so nothing jumps or breaks if the assets are missing.

## Usage

The API follows MUI, so MUI's documentation and examples mostly carry over. The examples below cover the common pieces and the WoW-specific extras.

### Text and surfaces

```tsx
import { Paper, Stack, Typography } from '@react-craft/ui';

<Paper variant="dialog" style={{ padding: 24, width: 320 }}>
  <Stack spacing={1}>
    <Typography variant="h5">Ready Check</Typography>
    <Typography variant="body2">Are you ready?</Typography>
    {/* any FrameXML font object by name */}
    <Typography font="QuestTitleFont">The Lich King's Command</Typography>
    <Typography color="epic">Shadowmourne</Typography>
    <Typography classColor="mage">Jaina</Typography>
  </Stack>
</Paper>
```

`Paper` variants are `dialog` (gold-trimmed popup), `dark`, `tooltip`, `box` (options-panel border), `parchment` and `plain`. Colours accept MUI names (`primary`, `error`, …), item qualities (`poor` … `legendary`) and any CSS colour.

### Buttons

```tsx
import { Button, IconButton, Stack } from '@react-craft/ui';

<Stack direction="row" spacing={1}>
  <Button>Accept</Button>                       {/* UIPanelButtonTemplate */}
  <Button variant="outlined">Decline</Button>
  <Button variant="text">Cancel</Button>
  <Button glow>Complete Quest</Button>          {/* pulsing highlight */}
  <Button size="small" disabled>Trade</Button>
  <IconButton variant="close" aria-label="Close" />
</Stack>
```

### Form controls

```tsx
import * as React from 'react';
import { Checkbox, FormControlLabel, MenuItem, Select, Slider, Switch, TextField } from '@react-craft/ui';

function Options() {
  const [name, setName] = React.useState('');
  const [realm, setRealm] = React.useState('Icecrown');
  const [volume, setVolume] = React.useState(70);

  return (
    <>
      <TextField label="Character name" value={name} onChange={(e) => setName(e.target.value)} />

      <Select label="Realm" value={realm} onChange={(e) => setRealm(e.target.value as string)}>
        <MenuItem value="Icecrown">Icecrown</MenuItem>
        <MenuItem value="Lordaeron">Lordaeron</MenuItem>
      </Select>

      <FormControlLabel control={<Checkbox defaultChecked />} label="Show cloak" />
      <FormControlLabel control={<Switch />} label="Auto loot" />

      <Slider value={volume} onChange={(_, v) => setVolume(v as number)} limits={['Low', 'High']} />
    </>
  );
}
```

### Dialogs

```tsx
import * as React from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@react-craft/ui';

function AbandonQuest() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Abandon</Button>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" showCloseButton>
        <DialogTitle>Abandon Quest</DialogTitle>
        <DialogContent>
          <DialogContentText>Abandon "The Lich King's Command"?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Accept</Button>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
```

### Tabs

```tsx
import { Paper, Tab, TabContext, TabPanel, Tabs } from '@react-craft/ui';

<TabContext defaultValue="character">
  <Paper style={{ height: 120 }}>
    <TabPanel value="character">Stats</TabPanel>
    <TabPanel value="reputation">Factions</TabPanel>
    <TabPanel value="skills">Skills</TabPanel>
  </Paper>
  {/* "bottom" = character-sheet tabs, "top" = options-panel tabs */}
  <Tabs variant="bottom" aria-label="Character">
    <Tab value="character" label="Character" />
    <Tab value="reputation" label="Reputation" />
    <Tab value="skills" label="Skills" />
  </Tabs>
</TabContext>
```

### Tooltips and progress bars

```tsx
import { Button, LinearProgress, Tooltip } from '@react-craft/ui';

<Tooltip title="Hearthstone to Dalaran" placement="right">
  <Button>Hearthstone</Button>
</Tooltip>

<LinearProgress variant="determinate" value={80} color="health" label="25,000 / 31,250" />
<LinearProgress variant="determinate" value={45} color="mana" />
<LinearProgress variant="cast" value={60} label="Frostbolt" />   {/* casting bar with spark */}
<LinearProgress variant="xp" value={35} valueBuffer={50} />     {/* XP bar with rested */}
```

### WoW extras

These have no MUI equivalent. Icons are referenced by their file name in `Interface/Icons`.

```tsx
import { ItemSlot, ItemTooltip, Money, Tooltip } from '@react-craft/ui';

<ItemSlot icon="inv_misc_food_15" count={20} />                  {/* bag slot with stack count */}
<ItemSlot icon="spell_frost_frostbolt02" hotkey="1" cooldown={0.4} />
<ItemSlot icon="inv_sword_39" quality="epic" />                  {/* quality border */}

<Money amount={1234567} />   {/* copper → 123g 45s 67c with coin icons */}

<Tooltip
  title={
    <ItemTooltip
      name="Shadow's Edge"
      quality="epic"
      lines={[
        'Binds when picked up',
        { text: 'Two-Hand', right: 'Axe' },
        '+75 Strength',
        'Equip: Increases your critical strike rating by 46.',   // turns green automatically
      ]}
      sellPrice={250000}
    />
  }
>
  <ItemSlot icon="inv_axe_09" quality="epic" />
</Tooltip>
```

### The `sx` prop and theme hooks

Every component accepts `className`, `style` and a lightweight `sx`. Numbers in `sx` are WoW UI units, so they scale with `ThemeProvider scale`. Palette strings resolve to theme colours:

```tsx
<Box sx={{ p: 2, mt: 1, color: 'quality.legendary', width: 200 }}>Thunderfury</Box>
```

`useTheme()` exposes the current era and helpers. For example, `icon(name)` gives an icon URL for your own `<img>`:

```tsx
const { era, icon } = useTheme();
<img src={icon('inv_misc_questionmark')} alt="" />
```

## Components

The live docs app (`pnpm dev`) has a demo page for each component, and each example has a Preview/Code toggle.

| Group | Components |
|---|---|
| Layout | `Box`, `Stack`, `Container`, `Grid`, `CssBaseline` (page background) |
| Inputs | `Button`, `IconButton`, `ButtonGroup`, `Checkbox`, `Radio` / `RadioGroup`, `Switch`, `TextField` / `Input`, `Select` / `NativeSelect`, `Slider`, `ToggleButton` / `ToggleButtonGroup`, `Autocomplete`, `Rating`, `FormControl` / `FormControlLabel` / `FormLabel` / `FormHelperText` |
| Data display | `Typography`, `Avatar` / `AvatarGroup`, `Badge`, `Chip`, `Divider`, `List` and its parts, `Table` and its parts with `TableSortLabel`, `Tooltip`, `Skeleton` |
| Feedback | `Alert`, `Snackbar`, `Dialog` and its parts, `Backdrop`, `LinearProgress`, `CircularProgress` |
| Surfaces | `Paper`, `Card`, `Accordion`, `AppBar` / `Toolbar` |
| Navigation | `Tabs` / `Tab` / `TabContext` / `TabPanel`, `Menu` / `MenuItem` / `SubMenu`, `Drawer`, `Pagination`, `Breadcrumbs`, `Link`, `Stepper`, `Popover`, `ScrollArea` |
| WoW | `ItemSlot`, `ItemTooltip`, `Money` |

**Not yet built:** `TablePagination`, `SpeedDial`, `BottomNavigation`, `Timeline` and the date pickers. `Autocomplete` doesn't support `freeSolo` or `groupBy` yet. `sx` supports spacing, colours and sizes, but not breakpoints or pseudo-selectors.

## Development

```sh
pnpm install
pnpm assets "/path/to/World of Warcraft 3.3.5a"   # once per client; fills apps/docs/public/wow
pnpm dev          # docs on http://localhost:5178
pnpm test         # component tests (vitest) + extractor tests (node:test)
pnpm typecheck
pnpm build        # library -> packages/ui/dist
```

```
packages/ui        @react-craft/ui: components, theme, CSS
packages/assets    @react-craft/assets: the extractor CLI
apps/docs          Vite showcase, one demo page per component
```

### How the theme is built

```
WoW client (MPQ) ─▶ StormLib (WASM) ─▶ BLP ─▶ PNG ─┐
                                                   ├─▶ recipes ─▶ textures + theme.json
              FrameXML/GlueXML ─▶ layout index ────┘
```

- **Recipes from Blizzard's layouts:** `packages/assets/src/recipes.mjs` names each texture by its FrameXML template, for example `UIPanelButtonTemplate › NormalTexture`. Crops, 3-slice widths, backdrop sizes and insets come from Blizzard's own layout files, not from hand-tuned numbers.
- **Backdrop borders:** a backdrop's edge file has 8 segments. The extractor re-packs them into a 9-slice image that CSS `border-image` can use.
- **Theme CSS:** `theme.json` becomes CSS custom properties scoped to `.rc-theme-<era>`, plus `@font-face` rules and `.rc-font-<FontObject>` classes such as `GameFontNormal` and `QuestTitleFont`.
- **Scaling:** every length is in WoW UI units multiplied by `--rc-px`, which is why `scale` resizes the whole kit.

Before adding a component, read [packages/ui/CONVENTIONS.md](packages/ui/CONVENTIONS.md). Coding agents should also read [AGENTS.md](AGENTS.md).

## License

The code is MIT-licensed. World of Warcraft and its artwork, fonts and icons are © Blizzard Entertainment. This project is not affiliated with or endorsed by Blizzard.
