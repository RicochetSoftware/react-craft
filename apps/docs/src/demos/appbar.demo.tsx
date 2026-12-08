import { AppBar, Box, Button, LinearProgress, Toolbar, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function AppBarDemo() {
  return (
    <>
      <Section title="Panel" note="UI-MainMenuBar stone, tiled">
        <Box sx={{ width: '100%' }}>
          <AppBar>
            <Toolbar>
              <Typography variant="h5" sx={{ flex: 1 }}>
                Stormwind Auction House
              </Typography>
              <Button size="small">Browse</Button>
              <Button size="small">Bids</Button>
              <Button size="small">Auctions</Button>
            </Toolbar>
          </AppBar>
        </Box>
      </Section>
      <Section title="Main menu bar" note='edge="bottom" + endcaps: gryphons overlap each end by 32 units; dense toolbar'>
        <Box sx={{ width: '100%', pt: 6.25, overflow: 'hidden' }}>
          <Box sx={{ mx: 5 }}>
            <AppBar edge="bottom" endcaps="dwarf">
              <LinearProgress variant="xp" value={62} valueBuffer={75} />
              <Toolbar variant="dense">
                <Typography variant="body2" sx={{ flex: 1 }}>
                  Action bars go here
                </Typography>
                <Button size="small" variant="outlined">
                  Menu
                </Button>
              </Toolbar>
            </AppBar>
          </Box>
        </Box>
      </Section>
      <Section title="Human endcaps">
        <Box sx={{ width: '100%', pt: 6.25, overflow: 'hidden' }}>
          <Box sx={{ mx: 5 }}>
            <AppBar edge="bottom" endcaps="human">
              <Toolbar>
                <Typography variant="subtitle1">For the Alliance!</Typography>
              </Toolbar>
            </AppBar>
          </Box>
        </Box>
      </Section>
    </>
  );
}

export default { id: 'appbar', title: 'App Bar', group: 'Surfaces', mui: 'AppBar, Toolbar', Component: AppBarDemo } satisfies Demo;
