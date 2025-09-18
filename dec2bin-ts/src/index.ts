/**
 * Dec2Bin-TS: Production-ready decimal to binary converter
 * 
 * Main library entry point exposing the public API.
 */

// Re-export types
export type { Rounding } from './converter.js';

// Re-export core conversion functions
export { 
  decToBinInteger, 
  decToBinFraction, 
  decToBinAuto 
} from './converter.js';

// Re-export two's complement functions
export { 
  toTwosComplementFromSigned,
  decimalToTwosComplement,
  getTwosComplementRange,
  isInTwosComplementRange
} from './twos.js';

// Re-export formatting utilities
export { 
  formatResult,
  formatBinary,
  padLeft,
  groupBits,
  addPrefix,
  validateFormatOptions
} from './format.js';

// Re-export rational utilities for advanced use cases
export {
  parseDecimalString,
  isInteger,
  type Rational
} from './rational.js';

// Main convenience function that combines all functionality
import { decToBinAuto, type Rounding } from './converter.js';
import { decimalToTwosComplement } from './twos.js';
import { formatResult, validateFormatOptions } from './format.js';
import { parseDecimalString, isInteger } from './rational.js';

export interface ConversionOptions {
  precision?: number;
  rounding?: Rounding;
  pad?: number;
  group?: number;
  prefix?: boolean;
  mode?: 'auto' | 'integer' | 'fraction';
  twosComplement?: boolean;
  width?: number;
}

/**
 * Main conversion function that handles all decimal to binary conversion scenarios.
 * 
 * @param decStr - Decimal string to convert
 * @param options - Conversion and formatting options
 * @returns Formatted binary string
 * 
 * @example
 * ```typescript
 * // Basic conversion
 * convert("173") // "10101101"
 * 
 * // Fractional conversion
 * convert("0.625") // "0.101"
 * 
 * // With formatting
 * convert("173", { pad: 8, group: 4, prefix: true }) // "0b1010_1101"
 * 
 * // Two's complement
 * convert("-37", { twosComplement: true, width: 8 }) // "11011011"
 * 
 * // High precision fractional
 * convert("0.1", { precision: 12 }) // "0.000110011001"
 * ```
 */
export function convert(decStr: string, options: ConversionOptions = {}): string {
  const {
    precision = 16,
    rounding = 'half-even',
    pad,
    group,
    prefix = false,
    mode = 'auto',
    twosComplement = false,
    width
  } = options;

  // Validate options
  const validationOptions: { pad?: number; group?: number; precision?: number; width?: number } = {};
  if (pad !== undefined) validationOptions.pad = pad;
  if (group !== undefined) validationOptions.group = group;
  if (precision !== undefined) validationOptions.precision = precision;
  if (width !== undefined) validationOptions.width = width;
  validateFormatOptions(validationOptions);

  // Handle two's complement case
  if (twosComplement) {
    if (!width) {
      throw new Error('Width is required for two\'s complement conversion');
    }
    
    // Validate that input is an integer
    const rational = parseDecimalString(decStr);
    if (!isInteger(rational)) {
      throw new Error('Two\'s complement conversion requires an integer input (no fractional part)');
    }
    
    const result = decimalToTwosComplement(decStr, width);
    const formatOptions: { pad?: number; group?: number; prefix?: boolean; twosComplement?: boolean } = { prefix, twosComplement: true };
    if (pad !== undefined) formatOptions.pad = pad;
    if (group !== undefined) formatOptions.group = group;
    return formatResult(result, false, formatOptions);
  }

  // Regular conversion
  const conversionResult = decToBinAuto(decStr, { precision, rounding, mode });
  
  const formatOptions: { pad?: number; group?: number; prefix?: boolean; twosComplement?: boolean } = { prefix, twosComplement: false };
  if (pad !== undefined) formatOptions.pad = pad;
  if (group !== undefined) formatOptions.group = group;
  return formatResult(conversionResult.result, conversionResult.isNegative, formatOptions);
}

/**
 * Get information about a decimal string without converting it.
 * Useful for validation and understanding the input.
 */
export function analyzeDecimal(decStr: string): {
  isValid: boolean;
  isInteger: boolean;
  isNegative: boolean;
  error?: string;
} {
  try {
    const rational = parseDecimalString(decStr);
    return {
      isValid: true,
      isInteger: isInteger(rational),
      isNegative: rational.numerator < 0n,
    };
  } catch (error) {
    return {
      isValid: false,
      isInteger: false,
      isNegative: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Get the default precision and rounding mode used by the library.
 */
export function getDefaults(): { precision: number; rounding: Rounding } {
  return {
    precision: 16,
    rounding: 'half-even'
  };
}

/**
 * Version information
 */
export const VERSION = '1.0.0';
