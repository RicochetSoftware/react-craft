import { Money, Stack, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function MoneyDemo() {
  return (
    <>
      <Section title="Money" note="SmallMoneyFrameTemplate / MoneyFrameTemplate; amounts in copper">
        <Stack spacing={1}>
          <Money amount={1234567} />
          <Money amount={50305} />
          <Money amount={99} />
          <Money amount={0} />
          <Money amount={10005} />
          <Money amount={10005} mode="backpack" />
          <Money amount={10000} showZero />
          <Money amount={1234567} size="medium" />
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2">Cost:</Typography>
            <Money amount={2000000} insufficient mode="backpack" />
          </Stack>
        </Stack>
      </Section>
    </>
  );
}

export default { id: 'money', title: 'Money', group: 'WoW', Component: MoneyDemo } satisfies Demo;
