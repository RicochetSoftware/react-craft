import * as React from 'react';
import { Pagination, Stack, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function PaginationDemo() {
  const [page, setPage] = React.useState(2);
  return (
    <>
      <Section title="Spellbook" note="UI-SpellbookIcon-PrevPage / NextPage around “Page N”">
        <Stack spacing={1}>
          <Pagination count={5} page={page} onChange={(_, p) => setPage(p)} />
          <Pagination count={5} defaultPage={1} size="small" />
          <Typography variant="body2">Controlled page: {page}</Typography>
        </Stack>
      </Section>
      <Section title="Numbered">
        <Stack spacing={1.5}>
          <Pagination variant="numbered" count={12} page={page} onChange={(_, p) => setPage(p)} showFirstButton showLastButton />
          <Pagination variant="numbered" count={5} defaultPage={3} siblingCount={0} size="small" />
          <Pagination variant="numbered" count={3} disabled />
        </Stack>
      </Section>
    </>
  );
}

export default { id: 'pagination', title: 'Pagination', group: 'Navigation', mui: 'Pagination', Component: PaginationDemo } satisfies Demo;
