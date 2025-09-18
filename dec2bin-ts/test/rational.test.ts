/**
 * Tests for rational arithmetic module
 */

import { describe, it, expect } from 'vitest';
import {
  parseDecimalString,
  gcdBigint,
  reduce,
  isInteger,
  floorDiv,
  fracPart,
  mul2,
  compare,
  isHalf,
  isGreaterThanHalf,
  isZero,
  abs
} from '../src/rational.js';

describe('gcdBigint', () => {
  it('should calculate GCD correctly', () => {
    expect(gcdBigint(12n, 8n)).toBe(4n);
    expect(gcdBigint(17n, 13n)).toBe(1n);
    expect(gcdBigint(100n, 25n)).toBe(25n);
    expect(gcdBigint(-12n, 8n)).toBe(4n);
    expect(gcdBigint(12n, -8n)).toBe(4n);
  });
});

describe('parseDecimalString', () => {
  it('should parse integers correctly', () => {
    const result = parseDecimalString('173');
    expect(result.numerator).toBe(173n);
    expect(result.denominator).toBe(1n);
  });

  it('should parse negative integers correctly', () => {
    const result = parseDecimalString('-37');
    expect(result.numerator).toBe(-37n);
    expect(result.denominator).toBe(1n);
  });

  it('should parse positive decimals correctly', () => {
    const result = parseDecimalString('0.625');
    expect(result.numerator).toBe(5n);
    expect(result.denominator).toBe(8n);
  });

  it('should parse negative decimals correctly', () => {
    const result = parseDecimalString('-37.5');
    expect(result.numerator).toBe(-75n);
    expect(result.denominator).toBe(2n);
  });

  it('should handle leading zeros', () => {
    const result = parseDecimalString('000173');
    expect(result.numerator).toBe(173n);
    expect(result.denominator).toBe(1n);
  });

  it('should handle zero', () => {
    const result = parseDecimalString('0');
    expect(result.numerator).toBe(0n);
    expect(result.denominator).toBe(1n);
  });

  it('should handle negative zero', () => {
    const result = parseDecimalString('-0');
    expect(result.numerator).toBe(0n);
    expect(result.denominator).toBe(1n);
  });

  it('should throw on invalid input', () => {
    expect(() => parseDecimalString('')).toThrow();
    expect(() => parseDecimalString('.')).toThrow();
    expect(() => parseDecimalString('+')).toThrow();
    expect(() => parseDecimalString('-')).toThrow();
    expect(() => parseDecimalString('abc')).toThrow();
    expect(() => parseDecimalString('1.2.3')).toThrow();
  });
});

describe('isInteger', () => {
  it('should identify integers correctly', () => {
    expect(isInteger({ numerator: 173n, denominator: 1n })).toBe(true);
    expect(isInteger({ numerator: 10n, denominator: 2n })).toBe(true); // reduces to 5/1
    expect(isInteger({ numerator: 5n, denominator: 8n })).toBe(false);
  });
});

describe('floorDiv', () => {
  it('should calculate floor division correctly', () => {
    expect(floorDiv({ numerator: 7n, denominator: 2n })).toBe(3n);
    expect(floorDiv({ numerator: -7n, denominator: 2n })).toBe(-4n);
    expect(floorDiv({ numerator: 8n, denominator: 2n })).toBe(4n);
    expect(floorDiv({ numerator: -8n, denominator: 2n })).toBe(-4n);
  });
});

describe('fracPart', () => {
  it('should extract fractional part correctly', () => {
    const result = fracPart({ numerator: 7n, denominator: 2n });
    expect(result.numerator).toBe(1n);
    expect(result.denominator).toBe(2n);
  });

  it('should handle negative numbers', () => {
    const result = fracPart({ numerator: -7n, denominator: 2n });
    expect(result.numerator).toBe(1n);
    expect(result.denominator).toBe(2n);
  });
});

describe('mul2', () => {
  it('should multiply by 2 correctly', () => {
    const result = mul2({ numerator: 3n, denominator: 4n });
    expect(result.numerator).toBe(6n);
    expect(result.denominator).toBe(4n);
  });
});

describe('compare', () => {
  it('should compare rationals correctly', () => {
    expect(compare({ numerator: 1n, denominator: 2n }, { numerator: 1n, denominator: 3n })).toBeGreaterThan(0);
    expect(compare({ numerator: 1n, denominator: 3n }, { numerator: 1n, denominator: 2n })).toBeLessThan(0);
    expect(compare({ numerator: 1n, denominator: 2n }, { numerator: 2n, denominator: 4n })).toBe(0);
  });
});

describe('utility functions', () => {
  it('should identify half correctly', () => {
    expect(isHalf({ numerator: 1n, denominator: 2n })).toBe(true);
    expect(isHalf({ numerator: 2n, denominator: 4n })).toBe(true);
    expect(isHalf({ numerator: 1n, denominator: 3n })).toBe(false);
  });

  it('should identify greater than half correctly', () => {
    expect(isGreaterThanHalf({ numerator: 3n, denominator: 4n })).toBe(true);
    expect(isGreaterThanHalf({ numerator: 1n, denominator: 4n })).toBe(false);
    expect(isGreaterThanHalf({ numerator: 1n, denominator: 2n })).toBe(false);
  });

  it('should identify zero correctly', () => {
    expect(isZero({ numerator: 0n, denominator: 1n })).toBe(true);
    expect(isZero({ numerator: 0n, denominator: 5n })).toBe(true);
    expect(isZero({ numerator: 1n, denominator: 5n })).toBe(false);
  });

  it('should calculate absolute value correctly', () => {
    const result = abs({ numerator: -3n, denominator: 4n });
    expect(result.numerator).toBe(3n);
    expect(result.denominator).toBe(4n);
  });
});
