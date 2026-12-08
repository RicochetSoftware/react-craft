import { Paper, Skeleton, Stack } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function SkeletonDemo() {
  return (
    <>
      <Section title="Variants">
        <Stack spacing={1} style={{ width: 260 }}>
          <Skeleton variant="text" style={{ fontSize: 18 }} />
          <Skeleton variant="circular" width={40} height={40} />
          <Skeleton variant="rectangular" width={210} height={60} />
          <Skeleton variant="rounded" width={210} height={60} />
        </Stack>
      </Section>
      <Section title="Loading item tooltip" note="animation=wave">
        <Paper variant="tooltip" style={{ width: 240 }}>
          <Skeleton animation="wave" width="60%" style={{ fontSize: 18 }} />
          <Skeleton animation="wave" />
          <Skeleton animation="wave" />
          <Skeleton animation="wave" width="40%" />
        </Paper>
      </Section>
    </>
  );
}

export default { id: 'skeleton', title: 'Skeleton', group: 'Feedback', mui: 'Skeleton', Component: SkeletonDemo } satisfies Demo;
