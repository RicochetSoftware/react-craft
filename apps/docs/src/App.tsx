import * as React from 'react';
import { ThemeProvider, Typography, type Era } from '@react-craft/ui';
import { demos } from './demos/registry';

function useHashState() {
  const read = () => {
    const p = new URLSearchParams(location.hash.slice(1));
    return {
      demo: p.get('demo') ?? demos[0]?.id,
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
  const update = (patch: Partial<ReturnType<typeof read>>) => {
    const next = { ...state, ...patch };
    const p = new URLSearchParams({ demo: next.demo ?? '', era: next.era, scale: String(next.scale) });
    if (next.bare) p.set('bare', '');
    location.hash = p.toString();
  };
  return [state, update] as const;
}

export function App() {
  const [{ demo, era, scale, bare }, update] = useHashState();
  const current = demos.find((d) => d.id === demo) ?? demos[0];
  const groups = [...new Set(demos.map((d) => d.group))];

  return (
    <ThemeProvider era={era} scale={scale} assetBase="/wow" className={`docs ${bare ? 'docs--bare' : ''}`}>
      {!bare && (
        <nav className="docs-nav">
          <Typography variant="h4" className="docs-logo">
            react-craft
          </Typography>
          <div className="docs-controls">
            <label>
              <Typography variant="caption">Era</Typography>
              <select value={era} onChange={(e) => update({ era: e.target.value as Era })}>
                <option value="wotlk">Wrath (3.3.5a)</option>
                <option value="classic">Vanilla (1.12)</option>
              </select>
            </label>
            <label>
              <Typography variant="caption">Scale {scale.toFixed(2)}</Typography>
              <input type="range" min={1} max={2} step={0.05} value={scale} onChange={(e) => update({ scale: +e.target.value })} />
            </label>
          </div>
          {groups.map((g) => (
            <div key={g} className="docs-nav-group">
              <Typography variant="overline">{g}</Typography>
              {demos
                .filter((d) => d.group === g)
                .map((d) => (
                  <a key={d.id} href={`#demo=${d.id}&era=${era}&scale=${scale}`} aria-current={d.id === current?.id ? 'page' : undefined}>
                    {d.title}
                  </a>
                ))}
            </div>
          ))}
        </nav>
      )}
      <main className="docs-main" data-demo={current?.id}>
        {current && (
          <>
            <header className="docs-header">
              <Typography variant="h3">{current.title}</Typography>
              {current.mui && (
                <Typography variant="body2" color="disabled">
                  MUI: {current.mui}
                </Typography>
              )}
            </header>
            <current.Component />
          </>
        )}
      </main>
    </ThemeProvider>
  );
}
