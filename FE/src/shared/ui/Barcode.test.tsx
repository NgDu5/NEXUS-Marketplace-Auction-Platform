import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CODE128, code128Bars, code128Values } from '../lib/code128';
import { Barcode } from './Barcode';

const sum = (digits: string, parity?: 0) => Array.from(digits, Number).reduce((total, d, i) => total + (parity === undefined || i % 2 === parity ? d : 0), 0);

describe('Code 128 barcode', () => {
  it('has a sound symbol table: 106 different symbols of 11 modules with an even number of black ones, and a 13-module stop', () => {
    expect(CODE128).toHaveLength(107);
    expect(new Set(CODE128).size).toBe(107);
    for (const symbol of CODE128.slice(0, 106)) {
      expect(symbol).toHaveLength(6);
      expect(sum(symbol)).toBe(11);
      expect(sum(symbol, 0) % 2).toBe(0);
    }
    expect(CODE128[106]).toBe('2331112');
  });

  it('encodes a tracking code with start B, the check digit and stop', () => {
    // L=44 Y=57 9=25 4=20 C=35 L=44; (104 + 44·1 + 57·2 + 25·3 + 20·4 + 35·5 + 44·6) = 856, mod 103 = 32
    expect(code128Values('LY94CL')).toEqual([104, 44, 57, 25, 20, 35, 44, 32, 106]);
    expect(code128Bars(code128Values('LY94CL')!).width).toBe(10 + 8 * 11 + 13 + 10);
  });

  it('draws nothing for a text it cannot carry', () => {
    expect(code128Values('')).toBeNull();
    expect(code128Values('Mã đơn')).toBeNull();
    const { container } = render(<Barcode value="Mã đơn" />);
    expect(container.querySelector('svg')).toBeNull();
  });

  it('is labelled with the text it carries', () => {
    render(<Barcode value="LY94CL" />);
    expect(screen.getByRole('img', { name: 'Mã vạch của LY94CL' })).toBeInTheDocument();
  });
});
