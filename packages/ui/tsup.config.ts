import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm'],
  // declarations come from `tsc -p tsconfig.build.json` (TS 7 has no compiler API for dts bundlers)
  dts: false,
  sourcemap: true,
  clean: true,
  target: 'es2022',
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  // component CSS imports are bundled into dist/index.css
  injectStyle: false,
});
