import * as React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Tab, TabContext, TabPanel, Tabs } from './Tabs';

describe('Tabs', () => {
  it('renders a tablist with index values and calls onChange(event, value)', async () => {
    const onChange = vi.fn();
    renderWithTheme(
      <Tabs value={0} onChange={onChange} aria-label="sheet">
        <Tab label="Character" />
        <Tab label="Reputation" />
      </Tabs>,
    );
    expect(screen.getByRole('tablist', { name: 'sheet' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Character' }).getAttribute('aria-selected')).toBe('true');
    await userEvent.click(screen.getByRole('tab', { name: 'Reputation' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][1]).toBe(1);
  });

  it('switches TabPanels inside a TabContext (uncontrolled)', async () => {
    const onChange = vi.fn();
    renderWithTheme(
      <TabContext defaultValue="a">
        <Tabs onChange={onChange}>
          <Tab value="a" label="A" />
          <Tab value="b" label="B" />
        </Tabs>
        <TabPanel value="a">Panel A</TabPanel>
        <TabPanel value="b">Panel B</TabPanel>
      </TabContext>,
    );
    expect(screen.getByText('Panel A')).toBeTruthy();
    expect(screen.queryByText('Panel B')).toBeNull();
    await userEvent.click(screen.getByRole('tab', { name: 'B' }));
    expect(screen.getByText('Panel B')).toBeTruthy();
    expect(onChange.mock.calls[0][1]).toBe('b');
  });

  it('does not select disabled tabs', async () => {
    const onChange = vi.fn();
    renderWithTheme(
      <Tabs defaultValue={0} onChange={onChange} variant="bottom">
        <Tab label="One" />
        <Tab label="Two" disabled />
      </Tabs>,
    );
    await userEvent.click(screen.getByRole('tab', { name: 'Two' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('tab', { name: 'One' }).className).toContain('rc-tab--bottom');
  });
});
