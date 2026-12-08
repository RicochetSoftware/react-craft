import { Container, Grid, Paper, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

const Cell = ({ children }: { children: React.ReactNode }) => (
  <Paper variant="box" style={{ padding: 8, textAlign: 'center' }}>
    <Typography variant="body2">{children}</Typography>
  </Paper>
);

function GridDemo() {
  return (
    <>
      <Section title="Grid" note="MUI Grid v2: size={{ xs, md }}, spacing, offset, nested containers">
        <div style={{ width: '100%' }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 8 }}><Cell>size xs=12 md=8</Cell></Grid>
            <Grid size={{ xs: 12, md: 4 }}><Cell>size xs=12 md=4</Cell></Grid>
            <Grid size={4}><Cell>4</Cell></Grid>
            <Grid size={4} offset={4}><Cell>4, offset 4</Cell></Grid>
            <Grid size="grow"><Cell>grow</Cell></Grid>
            <Grid size="auto"><Cell>auto width</Cell></Grid>
            <Grid size="grow"><Cell>grow</Cell></Grid>
            <Grid size={6} container spacing={1}>
              <Grid size={6}><Cell>nested 6</Cell></Grid>
              <Grid size={6}><Cell>nested 6</Cell></Grid>
            </Grid>
            <Grid size={6}><Cell>6</Cell></Grid>
          </Grid>
        </div>
      </Section>
      <Section title="Container">
        <div style={{ width: '100%', outline: '1px dashed rgb(255 209 0 / 0.3)' }}>
          <Container maxWidth="sm">
            <Cell>Container maxWidth="sm" (600 UI units)</Cell>
          </Container>
        </div>
      </Section>
    </>
  );
}

export default { id: 'grid', title: 'Grid & Container', group: 'Layout', mui: 'Grid, Container', Component: GridDemo } satisfies Demo;
