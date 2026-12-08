import * as React from 'react';
import { highlight } from 'sugar-high';
import { Box, Button, Divider, Paper, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@react-craft/ui';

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
    <Box component="section" sx={{ mb: 3.5 }}>
      <Typography variant="subtitle1" gutterBottom>
        {title}
      </Typography>
      {note && (
        <Typography variant="body2" color="disabled" gutterBottom>
          {note}
        </Typography>
      )}
      {code && (
        <ToggleButtonGroup
          exclusive
          size="small"
          aria-label={`${title} view`}
          value={view}
          onChange={(_, v) => v && setView(v as 'preview' | 'code')}
          sx={{ mt: 0.5, mb: 1 }}
        >
          <ToggleButton value="preview">Preview</ToggleButton>
          <ToggleButton value="code">Code</ToggleButton>
        </ToggleButtonGroup>
      )}
      {view === 'preview' || !code ? (
        <Paper variant="dark" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'flex-start', p: 2.5 }}>
          {children}
        </Paper>
      ) : (
        <CodeBlock code={code} />
      )}
    </Box>
  );
}

// Token colours from the theme palette (sugar-high token class → colour).
const TOKEN_COLOR: Record<string, string> = {
  keyword: 'var(--rc-quality-epic)',
  string: 'var(--rc-quality-uncommon)',
  class: 'var(--rc-class-mage)',
  entity: 'var(--rc-color-normal)',
  property: 'var(--rc-quality-artifact)',
  jsxliterals: 'var(--rc-color-highlight)',
  sign: 'var(--rc-color-gray)',
  comment: 'var(--rc-quality-poor)',
  identifier: 'var(--rc-color-highlight)',
};

type Token = { type: string; text: string };

/** Highlight once, then split into lines of typed tokens so React renders them. */
function tokenizeLines(code: string): Token[][] {
  const doc = new DOMParser().parseFromString(highlight(code), 'text/html');
  return [...doc.querySelectorAll('.sh__line')].map((line) =>
    [...line.children].map((span) => ({
      type: /sh__token--(\w+)/.exec(span.className)?.[1] ?? 'identifier',
      text: span.textContent ?? '',
    })),
  );
}

const MONO = 'ui-monospace, "Cascadia Code", Consolas, monospace';

export function CodeBlock({ code, filename = 'Example.tsx' }: { code: string; filename?: string }) {
  const lines = React.useMemo(() => tokenizeLines(code), [code]);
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
      // the clipboard API needs a secure context; fall back to a hidden textarea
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
    <Paper variant="tooltip" sx={{ px: 1.25, pt: 0.75, pb: 1.25 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 0.25, pb: 0.75 }}>
        <Typography variant="caption" color="disabled">
          {filename}
        </Typography>
        <Button size="small" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </Stack>
      <Divider />
      <Box
        component="pre"
        sx={{ m: 0, pt: 1, overflowX: 'auto', fontFamily: MONO, fontSize: 10.5, lineHeight: 1.55, textShadow: 'none' }}
      >
        {lines.map((tokens, i) => (
          <Box key={i} component="span" sx={{ display: 'block' }}>
            <Box
              component="span"
              aria-hidden
              sx={{ display: 'inline-block', width: '3ch', mr: '2ch', textAlign: 'right', userSelect: 'none', color: 'text.disabled' }}
            >
              {i + 1}
            </Box>
            {tokens.map((t, j) => (
              <span key={j} style={{ color: TOKEN_COLOR[t.type] }}>
                {t.text}
              </span>
            ))}
          </Box>
        ))}
      </Box>
    </Paper>
  );
}
