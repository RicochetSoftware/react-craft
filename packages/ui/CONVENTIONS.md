# Component conventions

How components in `@react-craft/ui` are built. Read before adding one.

## API

- Mirror the MUI component's name, props and sub-components (`Dialog`, `DialogTitle`, `DialogContent`, `DialogActions`, …). MUI props that make no sense for WoW art (e.g. `elevation` levels) are accepted and mostly ignored.
- Every component: `forwardRef`, spreads remaining props on the root, accepts `className`, `style`, `sx` (`sxToStyle(sx, style)`).
- Behaviour, focus management and ARIA come from `@base-ui/react` wherever it has the primitive (checkbox, radio, switch, slider, select, menu, tabs, dialog, tooltip, popover, accordion, progress, toast, scroll-area, …). Its docs ship with the package: `node_modules/@base-ui/react/docs/react/components/<name>.md`. Style Base UI parts through `className` and its `data-*` state attributes (`[data-checked]`, `[data-highlighted]`, `[data-disabled]`, `[data-open]`, …).
- Controlled + uncontrolled (`value`/`defaultValue`/`onChange` with MUI's signatures where reasonable).
- WoW-specific extras are welcome as extra props or extra components (e.g. `quality`, `count`, `ItemTooltip`), never as replacements for the MUI API.

## Styling

- One `Component.css` next to `Component.tsx`, imported from the tsx. Class names: `rc-<component>`, BEM-ish modifiers `rc-<component>--<mod>`, parts `rc-<component>__<part>`.
- **Lengths are WoW UI units**: `calc(N * var(--rc-px))`. Never raw px. (Use the `u()` helper in TS.)
- **Textures come only from theme variables** generated from `theme.json`: `var(--rc-<key>)` where `<key>` is the recipe key with `/` → `-` (`button/panel-up` → `--rc-button-panel-up`). Metrics: `-w`, `-h` (source px), `-slice-l/-r`, `-disp-l/-r/-x/-y`, backdrops `-edge`, `-bg`, `-edge-size`, `-edge-src`, `-tile`, `-inset-l/r/t/b`. Look at `apps/docs/public/wow/<era>/theme.json` for what exists per era.
- Always give a `var()` fallback or a graceful fallback style; classic lacks some textures (silver buttons, top tabs, small cast bar…). `.rc-root:not([data-rc-ready])` matches before textures have loaded.
- Backdrops: reuse `.rc-bd` + `.rc-bd--dialog | --tooltip | --box | --slider | --dark` (+ `.rc-bd--tinted` for tooltips/menus) from `styles/base.css` instead of re-implementing.
- 3-slice textures (buttons, tabs, inputs, dropdowns): `border-image` with `border-image-slice: 0 var(--…-slice-r) 0 var(--…-slice-l) fill`.
- `alphaMode="ADD"` highlights → `mix-blend-mode: plus-lighter`.
- Colors from variables in `styles/base.css` (`--rc-color-normal` gold, `--rc-color-highlight` white, `--rc-quality-*`, `--rc-class-*`, `--rc-power-*`). Text inherits Friz Quadrata from `.rc-root`.
- Font objects: add class `rc-font-<FontObjectName>` (e.g. `rc-font-GameFontNormalSmall`) for exact FrameXML typography; those rules are generated at runtime and beat bundled CSS on equal specificity, so set colors that must override them inline.
- Popups rendered through a portal (Base UI `Portal`) live outside `.rc-root`: spread `usePortalThemeProps()` (className + scale var) onto the Positioner/Popup/Backdrop.

## Source of truth

Get sizes, offsets, texcoords and fonts from FrameXML, not guesswork: `.cache/<era>/framexml.json` (index) and the raw XML/Lua in `.cache/<era>/interface/framexml/` (both written by `pnpm assets`). Cite the template a component is based on in a comment. New textures are added as recipes in `packages/assets/src/recipes.mjs`.

## Demos & tests

- Demo page per component: `apps/docs/src/demos/<id>.demo.tsx`, default-exporting a `Demo` (see `registry.ts`). Show variants, sizes, states, controlled usage.
- Screenshot both eras: `RC_CHROME=… node apps/docs/scripts/shot.mjs <id> wotlk|classic` (dev server on :5178).
- Tests: `Component.test.tsx` next to the component using `renderWithTheme` from `test/render.tsx`; cover behaviour (events, controlled/uncontrolled, a11y roles), not pixels.
