import { fireEvent, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { renderWithTheme } from '../../../test/render';
import { Slider } from './Slider';

describe('Slider', () => {
  it('exposes a slider with value bounds', () => {
    renderWithTheme(<Slider aria-label="Volume" defaultValue={30} min={0} max={50} />);
    const input = screen.getByRole('slider', { name: 'Volume' }) as HTMLInputElement;
    expect(input.value).toBe('30');
    expect(input.getAttribute('min') ?? input.getAttribute('aria-valuemin')).toBe('0');
    expect(input.getAttribute('max') ?? input.getAttribute('aria-valuemax')).toBe('50');
  });

  it('steps with the keyboard and calls onChange(event, value, thumb)', () => {
    const onChange = vi.fn();
    renderWithTheme(<Slider aria-label="Volume" defaultValue={30} step={5} onChange={onChange} />);
    const input = screen.getByRole('slider');
    input.focus();
    fireEvent.keyDown(input, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith(expect.anything(), 35, 0);
  });

  it('renders Low/High limit labels', () => {
    renderWithTheme(<Slider aria-label="v" limits={['Low', 'High']} />);
    expect(screen.getByText('Low')).toBeTruthy();
    expect(screen.getByText('High')).toBeTruthy();
  });

  it('supports ranges with two thumbs', () => {
    renderWithTheme(<Slider aria-label="range" defaultValue={[10, 40]} />);
    expect(screen.getAllByRole('slider')).toHaveLength(2);
  });
});
