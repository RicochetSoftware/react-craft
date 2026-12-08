import { Button, Card, CardActions, CardContent, CardHeader, CardMedia, Typography, useTheme } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function CardDemo() {
  const t = useTheme();
  return (
    <>
      <Section title="Cards" note="Card is a Paper; slots follow MUI">
        <Card style={{ width: 280 }}>
          <CardHeader
            avatar={<img src={t.icon('inv_sword_39')} alt="" width={36} height={36} style={{ boxShadow: '0 0 0 1px #000' }} />}
            title="Arms Warrior"
            subheader="Level 80 Tauren"
          />
          <CardContent>
            <Typography variant="body2">
              A battle-hardened warrior who wields two-handed weapons with deadly precision.
            </Typography>
          </CardContent>
          <CardActions>
            <Button size="small">Enter World</Button>
            <Button size="small" variant="text">
              Customize
            </Button>
          </CardActions>
        </Card>

        <Card variant="tooltip" raised style={{ width: 240 }}>
          <CardMedia image={t.texture('bar/endcap-dwarf')} height={90} style={{ backgroundSize: 'contain', backgroundColor: '#1a1610' }} />
          <CardContent>
            <Typography variant="subtitle1" gutterBottom>
              Tooltip card (raised)
            </Typography>
            <Typography variant="body2">Hover for the gold glow.</Typography>
          </CardContent>
        </Card>

        <Card variant="outlined" style={{ width: 220 }}>
          <CardHeader title="Outlined" subheader="OptionsBox border" />
          <CardContent>
            <Typography variant="body2">Thin silver edge, no fill.</Typography>
          </CardContent>
        </Card>

        <Card variant="parchment" style={{ width: 240 }}>
          <CardContent>
            <Typography variant="questTitle" gutterBottom>
              The Lich King
            </Typography>
            <Typography variant="quest">Bring the head of the Lich King to Tirion Fordring.</Typography>
          </CardContent>
        </Card>
      </Section>
    </>
  );
}

export default { id: 'card', title: 'Card', group: 'Surfaces', mui: 'Card, CardHeader, CardContent, CardActions, CardMedia', Component: CardDemo } satisfies Demo;
