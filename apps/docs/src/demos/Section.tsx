import * as React from 'react';
import { highlight } from 'sugar-high';
import { Button, Paper, Typography } from '@react-craft/ui';

/**
 * One labelled example inside a demo page. `code` is injected at build time by
 * the demo-source Vite plugin (apps/docs/demoSource.ts) from the children's
 * source, so demos never repeat themselves.
 */
export function Section({
  title,
  children,
  note,
  code,
}: {
  title: string;
  note?: string;
  code?: string;
  children: React.ReactNode;
}) {
  const [view, setView] = React.useState<'preview' | 'code'>('preview');
  return (
    <section className="docs-section">
      <Typography variant="subtitle1" gutterBottom>
        {title}
      </Typography>
      {note && (
        <Typography variant="body2" color="disabled" gutterBottom>
          {note}
        </Typography>
      )}
      {code && (
        <div className="docs-toggle" role="tablist" aria-label={`${title} view`}>
          {(['preview', 'code'] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              className="docs-toggle__btn"
              onClick={() => setView(v)}
            >
              {v === 'preview' ? 'Preview' : 'Code'}
            </button>
          ))}
        </div>
      )}
      {view === 'preview' || !code ? <div className="docs-example">{children}</div> : <CodeBlock code={code} />}
    </section>
  );
}

function CodeBlock({ code }: { code: string }) {
  const html = React.useMemo(() => highlight(code), [code]);
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // clipboard API needs a secure context; fall back to a hidden textarea
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
  };
  return (
    <Paper variant="tooltip" className="docs-code">
      <div className="docs-code__bar">
        <Typography variant="caption" color="disabled">
          Example.tsx
        </Typography>
        <Button size="small" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <pre className="docs-code__pre">
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </Paper>
  );
}
