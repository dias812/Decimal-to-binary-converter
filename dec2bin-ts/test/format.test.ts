/**
 * Tests for formatting utilities
 */

import { describe, it, expect } from 'vitest';
import {
  padLeft,
  groupBits,
  addPrefix,
  formatBinary,
  normalizeBinary,
  applySign,
  formatResult,
  validateFormatOptions
} from '../src/format.js';

describe('padLeft', () => {
  it('should pad binary strings correctly', () => {
    expect(padLeft('101', 8)).toBe('00000101');
    expect(padLeft('10101101', 8)).toBe('10101101');
    expect(padLeft('10101101', 4)).toBe('10101101'); // no truncation
  });

  it('should handle zero width', () => {
    expect(padLeft('101', 0)).toBe('101');
  });
});

describe('groupBits', () => {
  it('should group from right (integer part)', () => {
    expect(groupBits('10101101', 4, true)).toBe('1010_1101');
    expect(groupBits('101010110101', 4, true)).toBe('1010_1011_0101');
  });

  it('should group from left (fractional part)', () => {
    expect(groupBits('10101101', 4, false)).toBe('1010_1101');
    expect(groupBits('101010110101', 4, false)).toBe('1010_1011_0101');
  });

  it('should handle strings shorter than group size', () => {
    expect(groupBits('101', 4)).toBe('101');
  });
});

describe('addPrefix', () => {
  it('should add 0b prefix', () => {
    expect(addPrefix('10101101')).toBe('0b10101101');
    expect(addPrefix('0')).toBe('0b0');
  });
});

describe('formatBinary', () => {
  it('should apply all formatting options', () => {
    const result = formatBinary('10101101', {
      pad: 16,
      group: 4,
      prefix: true
    });
    expect(result).toBe('0b0000_0000_1010_1101');
  });

  it('should handle fractional parts', () => {
    const result = formatBinary('101.1101', {
      group: 2
    });
    expect(result).toBe('1_01.11_01');
  });

  it('should handle empty options', () => {
    expect(formatBinary('10101101', {})).toBe('10101101');
  });
});

describe('normalizeBinary', () => {
  it('should normalize zero cases', () => {
    expect(normalizeBinary('0', false)).toBe('0');
    expect(normalizeBinary('0', true)).toBe('0');
    expect(normalizeBinary('000', false)).toBe('0');
    expect(normalizeBinary('0.000', false)).toBe('0');
  });

  it('should remove leading zeros', () => {
    expect(normalizeBinary('00101', false)).toBe('101');
    expect(normalizeBinary('00101.110', false)).toBe('101.110');
  });

  it('should keep at least one digit', () => {
    expect(normalizeBinary('000', false)).toBe('0');
  });
});

describe('applySign', () => {
  it('should apply negative sign', () => {
    expect(applySign('101', true)).toBe('-101');
    expect(applySign('101', false)).toBe('101');
  });

  it('should not apply sign to zero', () => {
    expect(applySign('0', true)).toBe('0');
    expect(applySign('0', false)).toBe('0');
  });
});

describe('formatResult', () => {
  it('should apply complete formatting pipeline', () => {
    const result = formatResult('00101', false, {
      pad: 8,
      group: 4,
      prefix: true
    });
    expect(result).toBe('0b0000_0101');
  });

  it('should handle negative numbers', () => {
    const result = formatResult('101', true, {
      pad: 8
    });
    expect(result).toBe('-00000101');
  });

  it('should handle two\'s complement', () => {
    const result = formatResult('11011011', false, {
      twosComplement: true,
      group: 4
    });
    expect(result).toBe('1101_1011');
  });
});

describe('validateFormatOptions', () => {
  it('should accept valid options', () => {
    expect(() => validateFormatOptions({
      pad: 8,
      group: 4,
      precision: 16,
      width: 8
    })).not.toThrow();
  });

  it('should reject invalid pad', () => {
    expect(() => validateFormatOptions({ pad: -1 })).toThrow();
    expect(() => validateFormatOptions({ pad: 1.5 })).toThrow();
  });

  it('should reject invalid group', () => {
    expect(() => validateFormatOptions({ group: 0 })).toThrow();
    expect(() => validateFormatOptions({ group: -1 })).toThrow();
    expect(() => validateFormatOptions({ group: 1.5 })).toThrow();
  });

  it('should reject invalid precision', () => {
    expect(() => validateFormatOptions({ precision: -1 })).toThrow();
    expect(() => validateFormatOptions({ precision: 1.5 })).toThrow();
  });

  it('should reject invalid width', () => {
    expect(() => validateFormatOptions({ width: 1 })).toThrow();
    expect(() => validateFormatOptions({ width: -1 })).toThrow();
    expect(() => validateFormatOptions({ width: 1.5 })).toThrow();
  });
});
