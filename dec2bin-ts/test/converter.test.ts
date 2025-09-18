/**
 * Tests for converter algorithms
 */

import { describe, it, expect } from 'vitest';
import {
  integerToBinaryDivision,
  integerToBinaryGreedy,
  fractionToBinary,
  decToBinInteger,
  decToBinFraction,
  decToBinAuto
} from '../src/converter.js';

describe('integerToBinaryDivision', () => {
  it('should convert small integers correctly', () => {
    expect(integerToBinaryDivision(0n)).toBe('0');
    expect(integerToBinaryDivision(1n)).toBe('1');
    expect(integerToBinaryDivision(2n)).toBe('10');
    expect(integerToBinaryDivision(3n)).toBe('11');
    expect(integerToBinaryDivision(173n)).toBe('10101101');
  });

  it('should handle large integers', () => {
    const large = 12345678901234567890n;
    const result = integerToBinaryDivision(large);
    expect(result).toBe('1010101110111000101111001101110000110010010110010');
  });

  it('should throw on negative values', () => {
    expect(() => integerToBinaryDivision(-1n)).toThrow();
  });
});

describe('integerToBinaryGreedy', () => {
  it('should produce same results as division method', () => {
    for (let i = 0; i <= 1024; i++) {
      const value = BigInt(i);
      expect(integerToBinaryGreedy(value)).toBe(integerToBinaryDivision(value));
    }
  });
});

describe('fractionToBinary', () => {
  it('should convert 0.625 correctly', () => {
    const result = fractionToBinary({ numerator: 5n, denominator: 8n }, 16);
    expect(result).toBe('101');
  });

  it('should handle different precisions', () => {
    const rational = { numerator: 1n, denominator: 10n }; // 0.1
    expect(fractionToBinary(rational, 4, 'truncate')).toBe('0001');
    expect(fractionToBinary(rational, 8, 'truncate')).toBe('00011001');
    expect(fractionToBinary(rational, 12, 'truncate')).toBe('000110011001');
  });

  it('should handle different rounding modes', () => {
    const rational = { numerator: 3n, denominator: 8n }; // 0.375 = 0.011 exactly
    expect(fractionToBinary(rational, 3, 'truncate')).toBe('011');
    expect(fractionToBinary(rational, 3, 'half-up')).toBe('011');
    expect(fractionToBinary(rational, 3, 'half-even')).toBe('011');
  });
});

describe('decToBinInteger', () => {
  it('should convert integer strings correctly', () => {
    expect(decToBinInteger('173')).toBe('10101101');
    expect(decToBinInteger('0')).toBe('0');
    expect(decToBinInteger('1')).toBe('1');
  });

  it('should throw on fractional input', () => {
    expect(() => decToBinInteger('173.5')).toThrow();
  });

  it('should throw on negative input', () => {
    expect(() => decToBinInteger('-173')).toThrow();
  });
});

describe('decToBinFraction', () => {
  it('should convert fractional strings correctly', () => {
    expect(decToBinFraction('0.625', 16)).toBe('101');
    expect(decToBinFraction('0.5', 16)).toBe('1');
    expect(decToBinFraction('0.25', 16)).toBe('01');
  });

  it('should handle zero fractional part', () => {
    expect(decToBinFraction('5.0', 8)).toBe('00000000');
  });
});

describe('decToBinAuto', () => {
  it('should handle integers', () => {
    const result = decToBinAuto('173');
    expect(result.result).toBe('10101101');
    expect(result.isNegative).toBe(false);
    expect(result.hasIntegerPart).toBe(true);
    expect(result.hasFractionalPart).toBe(false);
  });

  it('should handle negative integers', () => {
    const result = decToBinAuto('-173');
    expect(result.result).toBe('10101101');
    expect(result.isNegative).toBe(true);
  });

  it('should handle fractions', () => {
    const result = decToBinAuto('0.625');
    expect(result.result).toBe('0.101');
    expect(result.isNegative).toBe(false);
    expect(result.hasIntegerPart).toBe(false);
    expect(result.hasFractionalPart).toBe(true);
  });

  it('should handle mixed numbers', () => {
    const result = decToBinAuto('173.625', { precision: 3 });
    expect(result.result).toBe('10101101.101');
    expect(result.hasIntegerPart).toBe(true);
    expect(result.hasFractionalPart).toBe(true);
  });

  it('should handle zero', () => {
    const result = decToBinAuto('0');
    expect(result.result).toBe('0');
    expect(result.isNegative).toBe(false);
  });
});
