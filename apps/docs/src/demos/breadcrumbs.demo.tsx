import { Breadcrumbs, Link, Stack, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function BreadcrumbsDemo() {
  return (
    <>
      <Section title="Breadcrumbs">
        <Stack spacing={1.5}>
          <Breadcrumbs>
            <Link href="#">Eastern Kingdoms</Link>
            <Link href="#">Elwynn Forest</Link>
            <Typography component="span">Goldshire</Typography>
          </Breadcrumbs>
          <Breadcrumbs maxItems={3}>
            <Link href="#">Azeroth</Link>
            <Link href="#">Kalimdor</Link>
            <Link href="#">Durotar</Link>
            <Link href="#">Orgrimmar</Link>
            <Typography component="span">Valley of Wisdom</Typography>
          </Breadcrumbs>
          <Breadcrumbs separator="›">
            <Link href="#">Northrend</Link>
            <Typography component="span">Icecrown Citadel</Typography>
          </Breadcrumbs>
        </Stack>
      </Section>
      <Section title="Link">
        <Link href="#">Gold link</Link>
        <Link href="#" underline="always">Always underlined</Link>
        <Link href="#" color="epic" bracketed>Shadowmourne</Link>
        <Link href="#" color="legendary" bracketed>Thunderfury, Blessed Blade of the Windseeker</Link>
      </Section>
    </>
  );
}

export default { id: 'breadcrumbs', title: 'Breadcrumbs & Link', group: 'Navigation', mui: 'Breadcrumbs, Link', Component: BreadcrumbsDemo } satisfies Demo;
