import { screen } from '@testing-library/react';
import { renderWithTheme } from '../../../test/render';
import { Money, formatMoney, splitMoney } from './Money';

const coins = () => [...document.querySelectorAll('.rc-money__coin')].map((c) => `${c.textContent}${c.className.match(/--(\w+)$/)![1][0]}`);

describe('Money', () => {
  it('splits copper into denominations', () => {
    expect(splitMoney(1234567)).toEqual({ gold: 123, silver: 45, copper: 67 });
    expect(formatMoney(10005)).toBe('1 gold 5 copper');
    expect(formatMoney(0)).toBe('0 copper');
  });

  it('static mode hides zero denominations (tooltip prices)', () => {
    renderWithTheme(<Money amount={10005} />);
    expect(coins()).toEqual(['1g', '5c']);
    expect(screen.getByRole('img', { name: '1 gold 5 copper' })).toBeTruthy();
  });

  it('backpack mode keeps coins below the first non-zero one', () => {
    renderWithTheme(<Money amount={10005} mode="backpack" />);
    expect(coins()).toEqual(['1g', '0s', '5c']);
  });

  it('shows 0c for zero and all coins with showZero', () => {
    const { rerender } = renderWithTheme(<Money amount={0} />);
    expect(coins()).toEqual(['0c']);
    rerender(<Money amount={99} showZero />);
    expect(coins()).toEqual(['0g', '0s', '99c']);
  });
});
