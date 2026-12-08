import * as React from 'react';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Typography } from '@react-craft/ui';
import type { Demo } from './registry';
import { Section } from './Section';

type Row = { name: string; level: number; cls: string; zone: string; guild: string };
const ROWS: Row[] = [
  { name: 'Varian', level: 80, cls: 'warrior', zone: 'Stormwind City', guild: 'Alliance Command' },
  { name: 'Sylvanas', level: 80, cls: 'hunter', zone: 'Undercity', guild: 'Forsaken' },
  { name: 'Tirion', level: 80, cls: 'paladin', zone: 'Icecrown', guild: 'Argent Crusade' },
  { name: 'Malfurion', level: 80, cls: 'druid', zone: 'Moonglade', guild: 'Cenarion Circle' },
  { name: 'Valeera', level: 76, cls: 'rogue', zone: 'Dalaran', guild: '' },
  { name: 'Velen', level: 80, cls: 'priest', zone: 'The Exodar', guild: 'Prophets' },
];
const COLS: Array<[keyof Row, string]> = [['name', 'Name'], ['level', 'Level'], ['cls', 'Class'], ['zone', 'Zone'], ['guild', 'Guild']];

function TableDemo() {
  const [orderBy, setOrderBy] = React.useState<keyof Row>('level');
  const [order, setOrder] = React.useState<'asc' | 'desc'>('desc');
  const [selected, setSelected] = React.useState<string | null>('Tirion');
  const rows = [...ROWS].sort((a, b) => {
    const r = a[orderBy] < b[orderBy] ? -1 : a[orderBy] > b[orderBy] ? 1 : 0;
    return order === 'asc' ? r : -r;
  });
  const sort = (k: keyof Row) => {
    setOrder(orderBy === k && order === 'desc' ? 'asc' : 'desc');
    setOrderBy(k);
  };
  return (
    <>
      <Section title="Who list" note="WhoFrameColumnHeaderTemplate headers, UI-SortArrow, row highlight">
        <TableContainer component={Paper} style={{ width: 560 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {COLS.map(([k, label]) => (
                  <TableCell key={k} sortDirection={orderBy === k ? order : false} align={k === 'level' ? 'right' : undefined}>
                    <TableSortLabel active={orderBy === k} direction={orderBy === k ? order : 'desc'} onClick={() => sort(k)}>
                      {label}
                    </TableSortLabel>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.name} hover selected={selected === r.name} onClick={() => setSelected(r.name)} style={{ cursor: 'pointer' }}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell align="right">{r.level}</TableCell>
                  <TableCell style={{ color: `var(--rc-class-${r.cls})` }}>{r.cls[0].toUpperCase() + r.cls.slice(1)}</TableCell>
                  <TableCell>{r.zone}</TableCell>
                  <TableCell>{r.guild && `<${r.guild}>`}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Section>
      <Section title="Plain, medium size">
        <Table style={{ width: 360 }}>
          <TableHead>
            <TableRow>
              <TableCell>Reputation</TableCell>
              <TableCell align="right">Standing</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {[['Argent Crusade', 'Exalted', 'uncommon'], ['Kirin Tor', 'Revered', 'success'], ['The Ebon Blade', 'Honored', 'secondary']].map(([f, s, c]) => (
              <TableRow key={f}>
                <TableCell>{f}</TableCell>
                <TableCell align="right">
                  <Typography variant="body2" component="span" color={c}>
                    {s}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </>
  );
}

export default { id: 'table', title: 'Table', group: 'Data display', mui: 'Table, TableContainer, TableHead, TableBody, TableRow, TableCell, TableSortLabel', Component: TableDemo } satisfies Demo;
