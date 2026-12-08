// Texture recipes: which FrameXML elements become which web textures.
//
// Every recipe points at a FrameXML template (by name) and the element inside it,
// so crop rectangles, 3-slice widths, backdrop edge sizes and insets all come
// from Blizzard's own layout files rather than hand-tuned numbers.
//
// Recipe kinds
//   backdrop  template[, child]              -> <key>.edge.png (9-slice) + <key>.bg.png
//   strip     template, [left, mid, right]   -> one image + horizontal slice metrics
//   texture   template, path                 -> the element's file, cropped to its texCoords
//   file      path[, texCoords][, mirror]    -> a file, optionally cropped; `mirror`
//                                              makes a seamless 2×2 mirrored tile
//
// Additive art (alphaMode="ADD", drawn with plus-lighter in CSS) is re-encoded so
// its black is transparent: automatic for `texture` recipes, `additive: true` on
// `file` recipes.
//
// `path` addresses an element inside a template:
//   "NormalTexture"                  buttonTextures.NormalTexture (follows `inherits`)
//   "$parentLeft"                    textures[name == $parentLeft]
//   "$parentGoldButton/NormalTexture" descend into a child frame
//
// `optional: true` marks art that some eras lack; `alts` lists fallbacks.
// The key `button/panel-up` becomes the CSS variable `--rc-button-panel-up`.

const STATES = ['up', 'down', 'highlight', 'disabled'];
const zip = (a, b) => a.map((x, i) => [x, b[i]]);
const fromPairs = (pairs) => Object.fromEntries(pairs);
const file = (path, extra) => ({ kind: 'file', path, ...extra });
const tex = (template, path, extra) => ({ kind: 'texture', template, path, ...extra });
const strip = (template, parts, extra) => ({ kind: 'strip', template, parts, ...extra });
const LMR = ['$parentLeft', '$parentMiddle', '$parentRight'];
const LMR_DISABLED = ['$parentLeftDisabled', '$parentMiddleDisabled', '$parentRightDisabled'];

export const RECIPES = {
  // --- surfaces -----------------------------------------------------------
  'backdrop/dialog': { kind: 'backdrop', template: 'StaticPopupTemplate' },
  'backdrop/tooltip': { kind: 'backdrop', template: 'GameTooltipTemplate' },
  'backdrop/slider': { kind: 'backdrop', template: 'OptionsSliderTemplate' },
  'backdrop/box': {
    kind: 'backdrop',
    template: 'OptionsBoxTemplate',
    alts: [
      { kind: 'backdrop', template: 'OptionsFrameBoxTemplate' },
      { kind: 'backdrop', template: 'GameTooltipTemplate' },
    ],
  },
  'backdrop/menu': { kind: 'backdrop', template: 'UIDropDownListTemplate', child: '$parentMenuBackdrop' },
  'backdrop/menu-dialog': { kind: 'backdrop', template: 'UIDropDownListTemplate', child: '$parentBackdrop' },
  // CharacterFrame's stone interior (inside the frame border of the bottom-left
  // quarter): the fill behind panels, tab pages and drawers. Rows end at 172,
  // where CharacterFrameTab's selected art starts (tab y 46 + 32 + 5 above the
  // frame bottom), so the stone meets a selected tab exactly as in game; the
  // CSS anchors it bottom-left with the matching x phase (see .rc-bd--dialog).
  'panel/background': file('interface/paperdollinfoframe/ui-character-general-bottomleft', {
    texCoords: { left: 22 / 256, right: 1, top: 0, bottom: 172 / 256 },
  }),
  // page background (CssBaseline): the stone-tablet book page, without its
  // shaded top/left edges, mirrored into a seamless tile
  'page/background': file('interface/itemtextframe/itemtext-stone-topleft', {
    texCoords: { left: 4 / 256, right: 1, top: 24 / 256, bottom: 1 },
    mirror: true,
  }),
  'dialog/header': file('interface/dialogframe/ui-dialogbox-header'),
  'dialog/divider': file('interface/dialogframe/ui-dialogbox-divider'),
  // classic lacks it; CSS falls back to a near-black fill (see .rc-bd--dark)
  'dialog/background-dark': file('interface/dialogframe/ui-dialogbox-background-dark', { optional: true }),
  'dialog/gold-border': file('interface/dialogframe/ui-dialogbox-gold-border', { optional: true }),
  'dialog/gold-header': file('interface/dialogframe/ui-dialogbox-gold-header', { optional: true }),
  'dialog/gold-dragon': file('interface/dialogframe/ui-dialogbox-gold-dragon', { optional: true }),
  'icon/alert': file('interface/dialogframe/dialogalerticon'),

  // --- buttons ------------------------------------------------------------
  ...fromPairs(
    zip(STATES, ['Normal', 'Pushed', 'Highlight', 'Disabled']).map(([s, t]) => [
      `button/panel-${s}`,
      tex('UIPanelButtonTemplate', `${t}Texture`, { slice: { left: 12, right: 12 } }),
    ]),
  ),
  // silver buttons arrived in TBC; classic falls back to the panel button
  'button/silver-up': file('interface/buttons/ui-silver-button-up', { optional: true }),
  'button/silver-down': file('interface/buttons/ui-silver-button-down', { optional: true }),
  'button/silver-highlight': file('interface/buttons/ui-silver-button-highlight', { optional: true }),
  ...fromPairs(
    zip(['up', 'down', 'highlight'], ['Normal', 'Pushed', 'Highlight']).map(([s, t]) => [
      `button/close-${s}`,
      tex('UIPanelCloseButton', `${t}Texture`),
    ]),
  ),
  ...fromPairs(
    zip(STATES, ['Normal', 'Pushed', 'Highlight', 'Disabled']).map(([s, t]) => [
      `button/scroll-up-${s}`,
      tex('UIPanelScrollUpButtonTemplate', `${t}Texture`),
    ]),
  ),
  ...fromPairs(
    zip(STATES, ['Normal', 'Pushed', 'Highlight', 'Disabled']).map(([s, t]) => [
      `button/scroll-down-${s}`,
      tex('UIPanelScrollDownButtonTemplate', `${t}Texture`),
    ]),
  ),
  'button/scroll-knob': tex('UIPanelScrollBarTemplate', 'ThumbTexture'),
  'button/plus-up': file('interface/buttons/ui-plusbutton-up'),
  'button/plus-down': file('interface/buttons/ui-plusbutton-down'),
  'button/minus-up': file('interface/buttons/ui-minusbutton-up'),
  'button/minus-down': file('interface/buttons/ui-minusbutton-down'),
  'button/plus-highlight': file('interface/buttons/ui-plusbutton-hilight'),
  ...fromPairs(['up', 'down', 'disabled'].map((s) => [`button/prev-${s}`, file(`interface/buttons/ui-spellbookicon-prevpage-${s}`)])),
  ...fromPairs(['up', 'down', 'disabled'].map((s) => [`button/next-${s}`, file(`interface/buttons/ui-spellbookicon-nextpage-${s}`)])),
  'button/mouse-highlight': file('interface/buttons/ui-common-mousehilight', { additive: true }),
  'button/listbox-highlight': file('interface/buttons/ui-listbox-highlight2', { optional: true }),
  'button/quest-highlight': file('interface/questframe/ui-questtitlehighlight', { additive: true }),

  // --- toggles ------------------------------------------------------------
  ...fromPairs(
    [
      ['up', 'NormalTexture'],
      ['down', 'PushedTexture'],
      ['highlight', 'HighlightTexture'],
      ['check', 'CheckedTexture'],
      ['check-disabled', 'DisabledCheckedTexture'],
    ].map(([s, t]) => [`checkbox/${s}`, tex('UICheckButtonTemplate', t)]),
  ),
  ...fromPairs(
    [
      ['up', 'NormalTexture'],
      ['check', 'CheckedTexture'],
      ['highlight', 'HighlightTexture'],
    ].map(([s, t]) => [`radio/${s}`, tex('UIRadioButtonTemplate', t)]),
  ),

  // --- inputs -------------------------------------------------------------
  'input/border': strip('InputBoxTemplate', LMR),
  'dropdown/frame': strip('UIDropDownMenuTemplate', LMR),
  'dropdown/arrow-up': file('interface/chatframe/ui-chaticon-scrolldown-up'),
  'dropdown/arrow-down': file('interface/chatframe/ui-chaticon-scrolldown-down'),
  'dropdown/arrow-disabled': file('interface/chatframe/ui-chaticon-scrolldown-disabled'),
  'slider/thumb-horizontal': tex('OptionsSliderTemplate', 'ThumbTexture'),
  'slider/thumb-vertical': file('interface/buttons/ui-sliderbar-button-vertical'),

  // --- tabs ---------------------------------------------------------------
  'tab/bottom-active': strip('CharacterFrameTabButtonTemplate', LMR_DISABLED),
  'tab/bottom-inactive': strip('CharacterFrameTabButtonTemplate', LMR),
  'tab/bottom-highlight': tex('CharacterFrameTabButtonTemplate', 'HighlightTexture'),
  // classic has no top tabs; CharacterFrame tabs flipped are used as a fallback in CSS
  'tab/top-active': strip('OptionsFrameTabButtonTemplate', LMR_DISABLED, { optional: true }),
  'tab/top-inactive': strip('OptionsFrameTabButtonTemplate', LMR, { optional: true }),

  // --- bars & progress ----------------------------------------------------
  'bar/statusbar': file('interface/targetingframe/ui-statusbar'),
  'bar/statusbar-border': file('interface/tooltips/ui-statusbar-border', { optional: true }),
  'bar/cast-border': file('interface/castingbar/ui-castingbar-border'),
  'bar/cast-border-small': file('interface/castingbar/ui-castingbar-border-small', { optional: true }),
  'bar/cast-spark': file('interface/castingbar/ui-castingbar-spark', { additive: true }),
  'bar/cast-flash': file('interface/castingbar/ui-castingbar-flash', { additive: true }),

  // --- slots & icons ------------------------------------------------------
  'slot/empty': file('interface/buttons/ui-emptyslot'),
  'slot/empty-white': file('interface/buttons/ui-emptyslot-white'),
  'slot/quickslot': file('interface/buttons/ui-quickslot2'),
  // additive, but kept opaque: ItemSlot multiplies it with the quality colour,
  // which needs the black to stay black
  'slot/action-border': file('interface/buttons/ui-actionbutton-border'),
  'slot/pushed': tex('ItemButtonTemplate', 'PushedTexture'),
  'slot/highlight': file('interface/buttons/buttonhilight-square', { additive: true }),
  'slot/checked': file('interface/buttons/checkbuttonhilight', { additive: true }),
  'slot/background': file('interface/buttons/ui-slot-background', { optional: true }),
  'icon/question': file('interface/icons/inv_misc_questionmark'),

  // --- money --------------------------------------------------------------
  ...fromPairs(
    ['gold', 'silver', 'copper'].map((c) => [
      `money/${c}`,
      tex('SmallMoneyFrameTemplate', `$parent${c[0].toUpperCase()}${c.slice(1)}Button/NormalTexture`),
    ]),
  ),

  // --- tables & lists -----------------------------------------------------
  'table/column-header': strip('WhoFrameColumnHeaderTemplate', LMR),
  'table/column-highlight': tex('WhoFrameColumnHeaderTemplate', 'HighlightTexture'),
  'list/sort-arrow': file('interface/buttons/ui-sortarrow'),
  'list/expand-button': file('interface/buttons/ui-plusbutton-up'),
  'scroll/character': file('interface/paperdollinfoframe/ui-character-scrollbar', { optional: true }),

  // --- main menu bar (AppBar / XP bar) ------------------------------------
  'bar/xp-frame': tex('MainMenuExpBar', 'MainMenuXPBarTexture0'),
  'bar/main-menu': file('interface/mainmenubar/ui-mainmenubar-dwarf'),
  'bar/endcap-dwarf': file('interface/mainmenubar/ui-mainmenubar-endcap-dwarf'),
  'bar/endcap-human': file('interface/mainmenubar/ui-mainmenubar-endcap-human'),
  'bar/exhaustion-tick': file('interface/mainmenubar/ui-exhaustionticknormal'),

  'menu/expand-arrow': file('interface/chatframe/chatframeexpandarrow'),

  // --- misc ---------------------------------------------------------------
  'cursor/point': file('interface/cursor/point'),
  'parchment/top-left': file('interface/questframe/ui-questlog-topleft', { optional: true }),
  'parchment/paper': file('interface/itemtextframe/itemtext-stone-topleft', { optional: true }),
};

// Font objects (from fonts.xml / fontstyles.xml) exported as typography tokens.
// Only these are emitted to keep theme.json small; add any other font object by name.
export const FONTS = [
  'GameFontNormal', 'GameFontHighlight', 'GameFontDisable', 'GameFontGreen', 'GameFontRed',
  'GameFontNormalSmall', 'GameFontHighlightSmall', 'GameFontDisableSmall',
  'GameFontNormalLarge', 'GameFontHighlightLarge', 'GameFontNormalHuge',
  'GameTooltipHeaderText', 'GameTooltipText', 'GameTooltipTextSmall',
  'QuestTitleFont', 'QuestFont', 'QuestFontNormalSmall',
  'NumberFontNormal', 'NumberFontNormalSmall', 'NumberFontNormalLarge',
  'ChatFontNormal', 'DialogButtonNormalText', 'DialogButtonHighlightText',
  'ZoneTextFont', 'SubZoneTextFont', 'ErrorFont', 'CombatTextFont',
  'MailTextFontNormal', 'InvoiceTextFontNormal', 'ItemTextFontNormal',
  'SystemFont_Large', 'SystemFont_Med1', 'SystemFont_Small',
  'GlueFontNormal', 'GlueFontHighlight', 'GlueFontNormalLarge',
];
