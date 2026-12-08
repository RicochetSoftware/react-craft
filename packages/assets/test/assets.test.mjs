// Unit tests for the asset pipeline. They use synthetic images and XML only,
// never Blizzard files, so they run anywhere.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  backdropNineSlice, create, crop, cropTexCoords, decodePng, encodePng, paste, rotateCw, roundHalfEven,
} from '../src/image.mjs';
import { indexFrameXml, isLayoutFile, normFile } from '../src/framexml.mjs';
import { Index, fontToken } from '../src/build.mjs';
import { RECIPES } from '../src/recipes.mjs';

/** Image whose red channel encodes the pixel position, for tracking moves. */
function numbered(w, h) {
  const img = create(w, h);
  for (let i = 0; i < w * h; i++) img.data.set([i, 0, 0, 255], i * 4);
  return img;
}
const px = (img, x, y) => img.data[(y * img.width + x) * 4];

test('roundHalfEven matches Python round()', () => {
  assert.deepEqual([0.5, 1.5, 2.5, 3.5, 2.4, 2.6].map(roundHalfEven), [0, 2, 2, 4, 2, 3]);
});

test('crop, paste and out-of-bounds transparency', () => {
  const img = numbered(4, 4);
  const c = crop(img, 1, 1, 3, 3);
  assert.equal(c.width, 2);
  assert.equal(px(c, 0, 0), 5);
  assert.equal(px(c, 1, 1), 10);
  const over = crop(img, 3, 3, 5, 5);
  assert.equal(over.data[(1 * 2 + 1) * 4 + 3], 0, 'outside the source is transparent');
  const dst = create(4, 4);
  paste(dst, c, 2, 2);
  assert.equal(px(dst, 2, 2), 5);
  assert.equal(px(dst, 3, 3), 10);
});

test('rotateCw turns a column into a row (Pillow ROTATE_270)', () => {
  const img = numbered(2, 3); // rows: [0 1] [2 3] [4 5]
  const r = rotateCw(img);
  assert.equal(r.width, 3);
  assert.equal(r.height, 2);
  // top row of the result is the left column read bottom-up
  assert.deepEqual([px(r, 0, 0), px(r, 1, 0), px(r, 2, 0)], [4, 2, 0]);
});

test('cropTexCoords uses fractions of the texture', () => {
  const img = numbered(8, 4);
  const c = cropTexCoords(img, { left: 0.25, right: 0.75, top: 0, bottom: 0.5 });
  assert.equal(c.width, 4);
  assert.equal(c.height, 2);
  assert.equal(px(c, 0, 0), 2);
});

test('backdropNineSlice re-packs the 8 edge segments', () => {
  const e = 2;
  const edge = create(8 * e, e);
  for (let s = 0; s < 8; s++) {
    for (let y = 0; y < e; y++) for (let x = 0; x < e; x++) edge.data.set([s * 10, 0, 0, 255], (y * edge.width + s * e + x) * 4);
  }
  const out = backdropNineSlice(edge, e);
  assert.equal(out.width, 3 * e);
  const seg = (cx, cy) => px(out, cx * e, cy * e);
  // L R T B TL TR BL BR = 0 10 20 30 40 50 60 70
  assert.deepEqual(
    [[seg(0, 0), seg(1, 0), seg(2, 0)], [seg(0, 1), seg(2, 1)], [seg(0, 2), seg(1, 2), seg(2, 2)]],
    [[40, 20, 50], [0, 10], [60, 30, 70]],
  );
  assert.equal(out.data[(e * out.width + e) * 4 + 3], 0, 'centre stays empty');
});

test('PNG round trip', () => {
  const img = numbered(3, 2);
  const back = decodePng(encodePng(img));
  assert.deepEqual([...back.data], [...img.data]);
});

const XML = `<Ui xmlns="http://www.blizzard.com/wow/ui/">
  <Font name="BaseFont" font="Fonts\\FRIZQT__.TTF" outline="NORMAL">
    <FontHeight><AbsValue val="12"/></FontHeight>
    <Color r="1.0" g="0.82" b="0"/>
    <Shadow><Offset><AbsDimension x="1" y="-1"/></Offset><Color r="0" g="0" b="0"/></Shadow>
  </Font>
  <Font name="DerivedFont" inherits="BaseFont" justifyH="LEFT"><FontHeight val="10"/></Font>
  <Button name="BaseButton" virtual="true">
    <Size><AbsDimension x="40" y="22"/></Size>
    <NormalTexture file="Interface\\Buttons\\UI-Panel-Button-Up.blp">
      <TexCoords left="0" right="0.625" top="0" bottom="0.6875"/>
    </NormalTexture>
    <Layers><Layer level="BACKGROUND">
      <Texture name="$parentLeft" file="Interface\\Foo\\Left"><Size x="8" y="20"/></Texture>
    </Layer></Layers>
    <Frames>
      <Button name="$parentGoldButton"><NormalTexture file="Interface\\Money\\Gold"/></Button>
    </Frames>
  </Button>
  <Button name="DerivedButton" inherits="BaseButton" virtual="true"/>
  <Frame name="Popup" virtual="true">
    <Backdrop bgFile="Interface\\Bg" edgeFile="Interface\\Edge" tile="true">
      <EdgeSize><AbsValue val="32"/></EdgeSize>
      <BackgroundInsets><AbsInset left="11" right="12" top="12" bottom="11"/></BackgroundInsets>
    </Backdrop>
  </Frame>
</Ui>`;

test('indexFrameXml parses fonts, templates, button textures and backdrops', () => {
  const { index, errors } = indexFrameXml([['interface/framexml/test.xml', Buffer.from(XML)]]);
  assert.deepEqual(errors, []);
  assert.equal(index.fonts.BaseFont.font, 'fonts/frizqt__.ttf');
  assert.equal(index.fonts.BaseFont.height, 12);
  const btn = index.templates.BaseButton;
  assert.deepEqual(btn.size, { x: 40, y: 22 });
  assert.equal(btn.buttonTextures.NormalTexture.file, 'interface/buttons/ui-panel-button-up');
  assert.equal(btn.buttonTextures.NormalTexture.texCoords.right, 0.625);
  assert.equal(btn.textures[0].layer, 'BACKGROUND');
  assert.deepEqual(index.templates.Popup.backdrop.insets, { left: 11, right: 12, top: 12, bottom: 11 });
  assert.equal(index.templates.Popup.backdrop.edgeSize, 32);
  assert.equal(index.files.Popup, 'framexml/test.xml');
});

test('Index.element follows inherits and descends into child frames', () => {
  const idx = new Index(indexFrameXml([['interface/framexml/test.xml', Buffer.from(XML)]]).index);
  assert.equal(idx.element('DerivedButton', 'NormalTexture').file, 'interface/buttons/ui-panel-button-up');
  assert.deepEqual(idx.element('DerivedButton', '$parentLeft').size, { x: 8, y: 20 });
  assert.equal(idx.element('BaseButton', '$parentGoldButton/NormalTexture').file, 'interface/money/gold');
  assert.throws(() => idx.element('BaseButton', 'Nope'), /no element Nope/);
});

test('fontToken flattens inheritance into a typography token', () => {
  const idx = new Index(indexFrameXml([['interface/framexml/test.xml', Buffer.from(XML)]]).index);
  assert.deepEqual(fontToken(idx.font('DerivedFont')), {
    family: 'frizqt__',
    size: 10,
    color: [1, 0.82, 0, 1],
    outline: 'normal',
    shadow: { x: 1, y: -1, color: [0, 0, 0, 1] },
    align: 'left',
  });
});

test('layout file filter and path normalisation', () => {
  assert.ok(isLayoutFile('interface/framexml/uipaneltemplates.xml'));
  assert.ok(isLayoutFile('interface/addons/blizzard_auctionui/blizzard_auctionui.xml'));
  assert.ok(!isLayoutFile('interface/addons/blizzard_auctionui/sub/x.xml'));
  assert.ok(!isLayoutFile('interface/buttons/ui-panel-button-up.blp'));
  assert.equal(normFile('Interface\\Buttons\\UI-Panel-Button-Up.BLP'), 'interface/buttons/ui-panel-button-up');
});

test('recipes are well-formed', () => {
  for (const [key, r] of Object.entries(RECIPES)) {
    assert.match(key, /^[a-z0-9-]+\/[a-z0-9-]+$/, key);
    for (const c of [r, ...(r.alts ?? [])]) {
      assert.ok(['file', 'texture', 'strip', 'backdrop'].includes(c.kind), key);
      if (c.kind === 'file') assert.ok(c.path && c.path === c.path.toLowerCase(), key);
      else assert.ok(c.template, key);
      if (c.kind === 'strip') assert.equal(c.parts.length, 3, key);
    }
  }
});

test('mirrorTile makes a seamless 2x2 tile', async () => {
  const { mirrorTile } = await import('../src/image.mjs');
  const img = numbered(2, 2); // [0 1] [2 3]
  const t = mirrorTile(img);
  assert.equal(t.width, 4);
  assert.deepEqual([0, 1, 2, 3].map((x) => px(t, x, 0)), [0, 1, 1, 0]);
  assert.deepEqual([0, 1, 2, 3].map((y) => px(t, 0, y)), [0, 2, 2, 0]);
  assert.equal(px(t, 3, 3), 0);
});

test('additiveToAlpha keeps the additive result but drops black coverage', async () => {
  const { additiveToAlpha } = await import('../src/image.mjs');
  const img = create(2, 1);
  img.data.set([0, 0, 0, 255, 100, 50, 0, 255]); // black, half-bright orange
  const out = additiveToAlpha(img);
  assert.deepEqual([...out.data.subarray(0, 4)], [0, 0, 0, 0]);
  const [r, g, b, a] = out.data.subarray(4, 8);
  // premultiplied colour (what plus-lighter adds) is unchanged
  assert.ok(Math.abs((r * a) / 255 - 100) <= 1 && Math.abs((g * a) / 255 - 50) <= 1 && b === 0);
});

test('readSoundEntries maps PlaySound names to files', async () => {
  const { readSoundEntries } = await import('../src/sounds.mjs');
  // one 30-field record: Name at 2, File[0] at 3, DirectoryBase at 23
  const strings = '\0uChatScrollButton.wav\0UChatScrollButton\0Sound\\Interface\0';
  const off = (s) => strings.indexOf(s);
  const rec = Buffer.alloc(120);
  rec.writeUInt32LE(off('UChatScrollButton'), 2 * 4);
  rec.writeUInt32LE(off('uChatScrollButton.wav'), 3 * 4);
  rec.writeUInt32LE(off('Sound\\Interface'), 23 * 4);
  const head = Buffer.alloc(20);
  head.write('WDBC', 0, 'ascii');
  head.writeUInt32LE(1, 4); head.writeUInt32LE(30, 8); head.writeUInt32LE(120, 12); head.writeUInt32LE(strings.length, 16);
  const map = readSoundEntries(Buffer.concat([head, rec, Buffer.from(strings, 'utf8')]));
  assert.deepEqual(map.get('UChatScrollButton'), ['sound/interface/uchatscrollbutton.wav']);
});
