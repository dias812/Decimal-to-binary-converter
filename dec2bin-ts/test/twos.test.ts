/**
 * Tests for two's complement functionality
 */

import { describe, it, expect } from 'vitest';
import {
  validateWidth,
  validateRange,
  toTwosComplementFromSigned,
  decimalToTwosComplement,
  getTwosComplementRange,
  isInTwosComplementRange,
  twosComplementToSigned
} from '../src/twos.js';

describe('validateWidth', () => {
  it('should accept valid widths', () => {
    expect(() => validateWidth(2)).not.toThrow();
    expect(() => validateWidth(8)).not.toThrow();
    expect(() => validateWidth(16)).not.toThrow();
    expect(() => validateWidth(32)).not.toThrow();
    expect(() => validateWidth(64)).not.toThrow();
  });

  it('should reject invalid widths', () => {
    expect(() => validateWidth(1)).toThrow();
    expect(() => validateWidth(0)).toThrow();
    expect(() => validateWidth(-1)).toThrow();
    expect(() => validateWidth(1.5)).toThrow();
  });
});

describe('validateRange', () => {
  it('should accept values in range', () => {
    expect(() => validateRange(0n, 8)).not.toThrow();
    expect(() => validateRange(127n, 8)).not.toThrow();
    expect(() => validateRange(-128n, 8)).not.toThrow();
  });

  it('should reject values out of range', () => {
    expect(() => validateRange(128n, 8)).toThrow();
    expect(() => validateRange(-129n, 8)).toThrow();
  });
});

describe('toTwosComplementFromSigned', () => {
  it('should handle positive values', () => {
    expect(toTwosComplementFromSigned(1n, 8)).toBe('00000001');
    expect(toTwosComplementFromSigned(5n, 8)).toBe('00000101');
    expect(toTwosComplementFromSigned(127n, 8)).toBe('01111111');
  });

  it('should handle negative values', () => {
    expect(toTwosComplementFromSigned(-1n, 8)).toBe('11111111');
    expect(toTwosComplementFromSigned(-5n, 8)).toBe('11111011');
    expect(toTwosComplementFromSigned(-37n, 8)).toBe('11011011');
    expect(toTwosComplementFromSigned(-128n, 8)).toBe('10000000');
  });

  it('should handle zero', () => {
    expect(toTwosComplementFromSigned(0n, 8)).toBe('00000000');
  });

  it('should work with different widths', () => {
    expect(toTwosComplementFromSigned(-1n, 16)).toBe('1111111111111111');
    expect(toTwosComplementFromSigned(-1n, 32)).toBe('11111111111111111111111111111111');
  });
});

describe('decimalToTwosComplement', () => {
  it('should convert decimal strings correctly', () => {
    expect(decimalToTwosComplement('-37', 8)).toBe('11011011');
    expect(decimalToTwosComplement('127', 8)).toBe('01111111');
    expect(decimalToTwosComplement('0', 8)).toBe('00000000');
  });

  it('should throw on fractional input', () => {
    expect(() => decimalToTwosComplement('37.5', 8)).toThrow();
  });
});

describe('getTwosComplementRange', () => {
  it('should return correct ranges', () => {
    const range8 = getTwosComplementRange(8);
    expect(range8.min).toBe(-128n);
    expect(range8.max).toBe(127n);

    const range16 = getTwosComplementRange(16);
    expect(range16.min).toBe(-32768n);
    expect(range16.max).toBe(32767n);
  });
});

describe('isInTwosComplementRange', () => {
  it('should identify values in range correctly', () => {
    expect(isInTwosComplementRange(0n, 8)).toBe(true);
    expect(isInTwosComplementRange(127n, 8)).toBe(true);
    expect(isInTwosComplementRange(-128n, 8)).toBe(true);
    expect(isInTwosComplementRange(128n, 8)).toBe(false);
    expect(isInTwosComplementRange(-129n, 8)).toBe(false);
  });
});

describe('twosComplementToSigned', () => {
  it('should convert back to signed correctly', () => {
    expect(twosComplementToSigned('00000001', 8)).toBe(1n);
    expect(twosComplementToSigned('01111111', 8)).toBe(127n);
    expect(twosComplementToSigned('11111111', 8)).toBe(-1n);
    expect(twosComplementToSigned('11011011', 8)).toBe(-37n);
    expect(twosComplementToSigned('10000000', 8)).toBe(-128n);
  });

  it('should round-trip correctly', () => {
    const testValues = [0n, 1n, -1n, 5n, -5n, 37n, -37n, 127n, -128n];
    for (const value of testValues) {
      const binary = toTwosComplementFromSigned(value, 8);
      const recovered = twosComplementToSigned(binary, 8);
      expect(recovered).toBe(value);
    }
  });
});
