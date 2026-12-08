import * as React from 'react';
import { Rating, Stack, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function RatingDemo() {
  const [v, setV] = React.useState<number | null>(3);
  return (
    <>
      <Section title="Controlled">
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Rating value={v} onChange={(_, n) => setV(n)} />
          <Typography variant="body2">{v ?? 'unrated'}</Typography>
        </Stack>
      </Section>
      <Section title="Half stars / read only / disabled">
        <Rating defaultValue={2.5} precision={0.5} />
        <Rating value={4} readOnly />
        <Rating value={2} disabled />
      </Section>
      <Section title="Sizes / max">
        <Stack spacing={1}>
          <Rating size="small" defaultValue={2} />
          <Rating defaultValue={3} />
          <Rating size="large" defaultValue={4} />
          <Rating max={10} defaultValue={7} size="small" />
        </Stack>
      </Section>
    </>
  );
}

export default { id: 'rating', title: 'Rating', group: 'Inputs', mui: 'Rating', Component: RatingDemo } satisfies Demo;
