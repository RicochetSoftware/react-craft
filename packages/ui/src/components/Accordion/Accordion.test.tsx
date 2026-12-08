import * as React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Accordion, AccordionDetails, AccordionSummary } from './Accordion';

describe('Accordion', () => {
  it('toggles uncontrolled and reports via onChange', async () => {
    const onChange = vi.fn();
    renderWithTheme(
      <Accordion onChange={(_, e) => onChange(e)}>
        <AccordionSummary>Icecrown</AccordionSummary>
        <AccordionDetails>Tirion's Gambit</AccordionDetails>
      </Accordion>,
    );
    const trigger = screen.getByRole('button', { name: 'Icecrown' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText("Tirion's Gambit")).toBeNull();

    await userEvent.click(trigger);
    expect(onChange).toHaveBeenLastCalledWith(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText("Tirion's Gambit")).toBeTruthy();
  });

  it('shows the plus art when collapsed and minus when expanded', async () => {
    const { container } = renderWithTheme(
      <Accordion>
        <AccordionSummary>Zone</AccordionSummary>
        <AccordionDetails>x</AccordionDetails>
      </Accordion>,
    );
    expect(container.querySelector('.rc-accordion__icon--plus')).toBeTruthy();
    await userEvent.click(screen.getByRole('button'));
    expect(container.querySelector('.rc-accordion__icon--minus')).toBeTruthy();
  });

  it('respects controlled `expanded`', async () => {
    function Controlled() {
      const [open, setOpen] = React.useState(true);
      return (
        <>
          <span data-testid="state">{String(open)}</span>
          <Accordion expanded={open} onChange={(_, e) => setOpen(e)}>
            <AccordionSummary>Zone</AccordionSummary>
            <AccordionDetails>details</AccordionDetails>
          </Accordion>
        </>
      );
    }
    renderWithTheme(<Controlled />);
    expect(screen.getByText('details')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Zone' }));
    expect(screen.getByTestId('state').textContent).toBe('false');
  });

  it('does not toggle when disabled', async () => {
    const onChange = vi.fn();
    renderWithTheme(
      <Accordion disabled onChange={onChange}>
        <AccordionSummary>Locked</AccordionSummary>
        <AccordionDetails>x</AccordionDetails>
      </Accordion>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Locked' }));
    expect(onChange).not.toHaveBeenCalled();
  });
});
