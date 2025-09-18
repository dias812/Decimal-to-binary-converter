/**
 * Two's complement helpers for signed integer representation.
 */

import { parseDecimalString, isInteger } from './rational.js';
import { integerToBinaryDivision } from './converter.js';

/**
 * Validate that a width is acceptable for two's complement representation.
 */
export function validateWidth(width: number): void {
  if (!Number.isInteger(width) || width < 2) {
    throw new Error('Width must be an integer >= 2');
  }
}

/**
 * Validate that a signed integer value fits within the given two's complement width.
 * Range: [-2^(W-1), 2^(W-1) - 1]
 */
export function validateRange(value: bigint, width: number): void {
  validateWidth(width);
  
  const minValue = -(2n ** BigInt(width - 1));
  const maxValue = 2n ** BigInt(width - 1) - 1n;
  
  if (value < minValue || value > maxValue) {
    throw new Error(
      `Value ${value} is out of range for ${width}-bit two's complement. ` +
      `Valid range: [${minValue}, ${maxValue}]`
    );
  }
}

/**
 * Convert a signed integer to two's complement binary representation.
 * For negative values: ((1n << W) + value) & ((1n << W) - 1n)
 */
export function toTwosComplementFromSigned(value: bigint, width: number): string {
  validateRange(value, width);
  
  let result: bigint;
  
  if (value >= 0n) {
    // Positive values are represented directly
    result = value;
  } else {
    // Negative values: compute two's complement
    // Formula: (2^W + value) mod 2^W
    const powerOf2W = 1n << BigInt(width);
    result = (powerOf2W + value) & (powerOf2W - 1n);
  }
  
  // Convert to binary and pad to width
  const binary = integerToBinaryDivision(result);
  return binary.padStart(width, '0');
}

/**
 * Convert a decimal string to two's complement representation.
 * Only accepts integers (no fractional parts allowed).
 */
export function decimalToTwosComplement(decStr: string, width: number): string {
  const rational = parseDecimalString(decStr);
  
  if (!isInteger(rational)) {
    throw new Error('Two\'s complement conversion requires an integer input (no fractional part)');
  }
  
  const value = rational.numerator / rational.denominator;
  return toTwosComplementFromSigned(value, width);
}

/**
 * Get the valid range for a given two's complement width.
 */
export function getTwosComplementRange(width: number): { min: bigint; max: bigint } {
  validateWidth(width);
  
  return {
    min: -(2n ** BigInt(width - 1)),
    max: 2n ** BigInt(width - 1) - 1n
  };
}

/**
 * Check if a value is within the valid range for two's complement of given width.
 */
export function isInTwosComplementRange(value: bigint, width: number): boolean {
  try {
    validateRange(value, width);
    return true;
  } catch {
    return false;
  }
}

/**
 * Convert two's complement binary back to signed decimal (for testing/verification).
 */
export function twosComplementToSigned(binary: string, width: number): bigint {
  validateWidth(width);
  
  if (binary.length !== width) {
    throw new Error(`Binary string length (${binary.length}) must match width (${width})`);
  }
  
  if (!/^[01]+$/.test(binary)) {
    throw new Error('Binary string must contain only 0s and 1s');
  }
  
  // Convert binary to unsigned value
  const unsignedValue = BigInt('0b' + binary);
  
  // Check if the sign bit is set (MSB = 1)
  const signBit = 1n << BigInt(width - 1);
  
  if (unsignedValue >= signBit) {
    // Negative number: subtract 2^width to get the signed value
    return unsignedValue - (1n << BigInt(width));
  } else {
    // Positive number: value is the same
    return unsignedValue;
  }
}
