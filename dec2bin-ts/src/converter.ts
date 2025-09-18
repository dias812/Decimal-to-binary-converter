/**
 * Core decimal to binary conversion algorithms using exact rational arithmetic.
 */

import { 
  parseDecimalString, 
  isInteger, 
  floorDiv, 
  fracPart, 
  mul2, 
  isZero, 
  abs, 
  isHalf, 
  isGreaterThanHalf,
  type Rational 
} from './rational.js';

export type Rounding = 'truncate' | 'half-up' | 'half-even';

/**
 * Convert a non-negative integer to binary using division-by-2 method.
 * Preferred method for integer conversion.
 */
export function integerToBinaryDivision(value: bigint): string {
  if (value < 0n) {
    throw new Error('Value must be non-negative for integer conversion');
  }
  
  if (value === 0n) {
    return '0';
  }

  const bits: string[] = [];
  let current = value;
  
  while (current > 0n) {
    bits.unshift((current % 2n).toString());
    current = current / 2n;
  }
  
  return bits.join('');
}

/**
 * Convert a non-negative integer to binary using greedy power-of-2 method.
 * Alternative method kept for testing purposes.
 */
export function integerToBinaryGreedy(value: bigint): string {
  if (value < 0n) {
    throw new Error('Value must be non-negative for integer conversion');
  }
  
  if (value === 0n) {
    return '0';
  }

  // Find the highest power of 2 that fits in the value
  let power = 0n;
  let powerOf2 = 1n;
  
  while (powerOf2 <= value) {
    power++;
    powerOf2 *= 2n;
  }
  
  // Step back to the last valid power
  power--;
  powerOf2 /= 2n;
  
  const bits: string[] = [];
  let remaining = value;
  
  // Work from highest to lowest power of 2
  while (power >= 0n) {
    if (remaining >= powerOf2) {
      bits.push('1');
      remaining -= powerOf2;
    } else {
      bits.push('0');
    }
    power--;
    powerOf2 /= 2n;
  }
  
  return bits.join('');
}

/**
 * Convert a fractional part (0 ≤ x < 1) to binary using multiply-by-2 method.
 * Uses exact rational arithmetic to avoid floating-point errors.
 */
export function fractionToBinary(
  fractionalRational: Rational, 
  precision: number, 
  rounding: Rounding = 'half-even'
): string {
  if (precision < 0) {
    throw new Error('Precision must be non-negative');
  }
  
  if (precision === 0) {
    return '';
  }

  const bits: string[] = [];
  let current = fractionalRational;
  
  // Generate precision + 1 bits to get guard bit for rounding
  for (let i = 0; i <= precision; i++) {
    current = mul2(current);
    const intPart = floorDiv(current);
    
    if (intPart >= 1n) {
      bits.push('1');
      current = {
        numerator: current.numerator - current.denominator,
        denominator: current.denominator
      };
    } else {
      bits.push('0');
    }
    
    // Early termination if we've reached exact zero
    if (isZero(current)) {
      break;
    }
  }
  
  // Apply rounding using the guard bit and remaining fractional part
  if (bits.length > precision) {
    const guardBit = bits[precision];
    const hasRemainder = !isZero(current);
    
    // Remove the guard bit
    bits.splice(precision);
    
    let shouldRoundUp = false;
    
    switch (rounding) {
      case 'truncate':
        // Never round up
        shouldRoundUp = false;
        break;
        
      case 'half-up':
        // Round up if guard bit is 1 and (there's a remainder or guard represents exactly 0.5)
        shouldRoundUp = guardBit === '1' && (hasRemainder || true);
        break;
        
      case 'half-even':
        if (guardBit === '1') {
          if (hasRemainder) {
            // More than half, always round up
            shouldRoundUp = true;
          } else {
            // Exactly half, round to even (look at last bit)
            const lastBit = bits.length > 0 ? bits[bits.length - 1] : '0';
            shouldRoundUp = lastBit === '1';
          }
        }
        break;
    }
    
    if (shouldRoundUp) {
      // Add 1 to the binary representation
      let carry = true;
      for (let i = bits.length - 1; i >= 0 && carry; i--) {
        if (bits[i] === '0') {
          bits[i] = '1';
          carry = false;
        } else {
          bits[i] = '0';
        }
      }
      
      // If we still have carry, we need to add a bit to the integer part
      // This should be handled by the caller
      if (carry) {
        return '1' + bits.join('');
      }
    }
  }
  
  return bits.join('');
}

/**
 * Convert a decimal string to binary integer representation.
 */
export function decToBinInteger(decStr: string): string {
  const rational = parseDecimalString(decStr);
  
  if (!isInteger(rational)) {
    throw new Error('Input must be an integer for integer conversion');
  }
  
  const intValue = rational.numerator / rational.denominator;
  
  if (intValue < 0n) {
    throw new Error('Use signed conversion methods for negative integers');
  }
  
  return integerToBinaryDivision(intValue);
}

/**
 * Convert a decimal string to binary fractional representation.
 */
export function decToBinFraction(
  decStr: string, 
  precision: number, 
  rounding: Rounding = 'half-even'
): string {
  const rational = parseDecimalString(decStr);
  const fractional = fracPart(abs(rational));
  
  if (isZero(fractional)) {
    return '0'.repeat(precision);
  }
  
  return fractionToBinary(fractional, precision, rounding);
}

/**
 * Convert a decimal string to binary with automatic mode detection.
 * Handles mixed numbers, signs, and applies formatting options.
 */
export function decToBinAuto(
  decStr: string, 
  opts: {
    precision?: number;
    rounding?: Rounding;
    mode?: 'auto' | 'integer' | 'fraction';
  } = {}
): { 
  result: string; 
  isNegative: boolean; 
  hasIntegerPart: boolean; 
  hasFractionalPart: boolean;
  integerOverflow?: boolean;
} {
  const {
    precision = 16,
    rounding = 'half-even',
    mode = 'auto'
  } = opts;
  
  const rational = parseDecimalString(decStr);
  const isNegative = rational.numerator < 0n;
  const absRational = abs(rational);
  
  // Handle zero case
  if (isZero(rational)) {
    return {
      result: '0',
      isNegative: false,
      hasIntegerPart: true,
      hasFractionalPart: false
    };
  }
  
  const intPart = floorDiv(absRational);
  const fractionalPart = fracPart(absRational);
  
  const hasIntegerPart = intPart > 0n;
  const hasFractionalPart = !isZero(fractionalPart);
  
  let result = '';
  let integerOverflow = false;
  
  // Determine actual mode
  let actualMode = mode;
  if (mode === 'auto') {
    if (hasFractionalPart) {
      actualMode = hasIntegerPart ? 'auto' : 'fraction';
    } else {
      actualMode = 'integer';
    }
  }
  
  // Convert integer part
  if ((actualMode === 'auto' || actualMode === 'integer') && hasIntegerPart) {
    result += integerToBinaryDivision(intPart);
  }
  
  // Convert fractional part
  if ((actualMode === 'auto' || actualMode === 'fraction') && (hasFractionalPart || actualMode === 'fraction')) {
    const fracBinary = fractionToBinary(fractionalPart, precision, rounding);
    
    // Check for overflow from rounding
    if (fracBinary.startsWith('1') && fracBinary.length > precision) {
      integerOverflow = true;
      const overflowBit = fracBinary[0];
      const actualFracBinary = fracBinary.slice(1);
      
      if (hasIntegerPart) {
        // Add overflow to integer part
        const newIntPart = intPart + 1n;
        result = integerToBinaryDivision(newIntPart);
      } else {
        result = overflowBit;
      }
      
      if (actualFracBinary && actualFracBinary.length > 0) {
        result += '.' + actualFracBinary;
      }
    } else {
      if (hasIntegerPart && fracBinary.length > 0) {
        result += '.' + fracBinary;
      } else if (!hasIntegerPart) {
        result = '0.' + fracBinary;
      }
    }
  }
  
  return {
    result,
    isNegative,
    hasIntegerPart,
    hasFractionalPart,
    integerOverflow
  };
}
