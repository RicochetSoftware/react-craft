import { AppBar, Button, LinearProgress, Toolbar, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

function AppBarDemo() {
  return (
    <>
      <Section title="Panel" note="UI-MainMenuBar stone, tiled">
        <div style={{ width: '100%' }}>
          <AppBar>
            <Toolbar>
              <Typography variant="h5" style={{ flex: 1 }}>
                Stormwind Auction House
              </Typography>
              <Button size="small">Browse</Button>
              <Button size="small">Bids</Button>
              <Button size="small">Auctions</Button>
            </Toolbar>
          </AppBar>
        </div>
      </Section>
      <Section title="Main menu bar" note='edge="bottom" + endcaps: gryphons overlap each end by 32 units; dense toolbar'>
        <div style={{ width: '100%', paddingTop: 50, overflow: 'hidden' }}>
          <div style={{ margin: '0 40px' }}>
            <AppBar edge="bottom" endcaps="dwarf">
              <LinearProgress variant="xp" value={62} valueBuffer={75} />
              <Toolbar variant="dense">
                <Typography variant="body2" style={{ flex: 1 }}>
                  Action bars go here
                </Typography>
                <Button size="small" variant="outlined">
                  Menu
                </Button>
              </Toolbar>
            </AppBar>
          </div>
        </div>
      </Section>
      <Section title="Human endcaps">
        <div style={{ width: '100%', paddingTop: 50, overflow: 'hidden' }}>
          <div style={{ margin: '0 40px' }}>
            <AppBar edge="bottom" endcaps="human">
              <Toolbar>
                <Typography variant="subtitle1">For the Alliance!</Typography>
              </Toolbar>
            </AppBar>
          </div>
        </div>
      </Section>
    </>
  );
}

export default { id: 'appbar', title: 'App Bar', group: 'Surfaces', mui: 'AppBar, Toolbar', Component: AppBarDemo } satisfies Demo;
