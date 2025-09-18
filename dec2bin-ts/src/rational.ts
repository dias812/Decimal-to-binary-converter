/**
 * Exact rational arithmetic using bigint for numerators and denominators.
 * Avoids JavaScript number parsing to maintain precision for arbitrary decimals.
 */

export interface Rational {
  numerator: bigint;
  denominator: bigint;
}

/**
 * Calculate the greatest common divisor of two bigints using Euclidean algorithm.
 */
export function gcdBigint(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  
  while (b !== 0n) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

/**
 * Reduce a rational to its simplest form by dividing by GCD.
 */
export function reduce(rational: Rational): Rational {
  const gcd = gcdBigint(rational.numerator, rational.denominator);
  return {
    numerator: rational.numerator / gcd,
    denominator: rational.denominator / gcd
  };
}

/**
 * Parse a decimal string into an exact rational representation.
 * Handles signs, integers, and fractional parts without floating-point conversion.
 * 
 * Examples:
 * - "173" -> { numerator: 173n, denominator: 1n }
 * - "0.625" -> { numerator: 625n, denominator: 1000n } -> reduced to { numerator: 5n, denominator: 8n }
 * - "-37.5" -> { numerator: -75n, denominator: 2n }
 */
export function parseDecimalString(decStr: string): Rational {
  if (!decStr || typeof decStr !== 'string') {
    throw new Error('Input must be a non-empty string');
  }

  // Normalize the string
  const trimmed = decStr.trim();
  if (!trimmed) {
    throw new Error('Input cannot be empty or whitespace only');
  }

  // Check for valid characters: digits, optional leading sign, at most one dot
  if (!/^[+-]?\d*\.?\d*$/.test(trimmed)) {
    throw new Error('Only digits, optional leading sign, at most one dot');
  }

  // Handle edge cases
  if (trimmed === '.' || trimmed === '+' || trimmed === '-' || trimmed === '+.' || trimmed === '-.') {
    throw new Error('Invalid decimal format');
  }

  // Parse sign
  let sign = 1n;
  let remaining = trimmed;
  if (remaining.startsWith('+')) {
    remaining = remaining.slice(1);
  } else if (remaining.startsWith('-')) {
    sign = -1n;
    remaining = remaining.slice(1);
  }

  // Split on decimal point
  const parts = remaining.split('.');
  if (parts.length > 2) {
    throw new Error('At most one decimal point allowed');
  }

  const integerPart = parts[0] || '0';
  const fractionalPart = parts[1] || '';

  // Validate parts are not empty after splitting
  if (integerPart === '' && fractionalPart === '') {
    throw new Error('Invalid decimal format');
  }

  // Convert to bigint values
  const A = BigInt(integerPart);
  const k = BigInt(fractionalPart.length);
  const B = fractionalPart ? BigInt(fractionalPart) : 0n;

  // Calculate p = sign × (A × 10^k + B), q = 10^k
  const powerOf10 = 10n ** k;
  const numerator = sign * (A * powerOf10 + B);
  const denominator = powerOf10;

  return reduce({ numerator, denominator });
}

/**
 * Check if a rational represents an integer (denominator is 1 after reduction).
 */
export function isInteger(rational: Rational): boolean {
  const reduced = reduce(rational);
  return reduced.denominator === 1n;
}

/**
 * Get the integer part of a rational using floor division.
 */
export function floorDiv(rational: Rational): bigint {
  if (rational.numerator >= 0n) {
    return rational.numerator / rational.denominator;
  } else {
    // For negative numbers, we need proper floor division
    const quotient = rational.numerator / rational.denominator;
    const remainder = rational.numerator % rational.denominator;
    return remainder === 0n ? quotient : quotient - 1n;
  }
}

/**
 * Get the fractional part of a rational (0 ≤ result < 1).
 */
export function fracPart(rational: Rational): Rational {
  const intPart = floorDiv(rational);
  return reduce({
    numerator: rational.numerator - intPart * rational.denominator,
    denominator: rational.denominator
  });
}

/**
 * Multiply a rational by 2 (used in fractional binary conversion).
 */
export function mul2(rational: Rational): Rational {
  return {
    numerator: rational.numerator * 2n,
    denominator: rational.denominator
  };
}

/**
 * Compare two rationals. Returns:
 * - negative if first < second
 * - 0 if first === second  
 * - positive if first > second
 */
export function compare(first: Rational, second: Rational): number {
  const diff = first.numerator * second.denominator - second.numerator * first.denominator;
  if (diff < 0n) return -1;
  if (diff > 0n) return 1;
  return 0;
}

/**
 * Check if rational equals 1/2 (used for rounding).
 */
export function isHalf(rational: Rational): boolean {
  const reduced = reduce(rational);
  return reduced.numerator === 1n && reduced.denominator === 2n;
}

/**
 * Check if rational is greater than 1/2 (used for rounding).
 */
export function isGreaterThanHalf(rational: Rational): boolean {
  return compare(rational, { numerator: 1n, denominator: 2n }) > 0;
}

/**
 * Check if rational is zero.
 */
export function isZero(rational: Rational): boolean {
  return rational.numerator === 0n;
}

/**
 * Get the absolute value of a rational.
 */
export function abs(rational: Rational): Rational {
  return {
    numerator: rational.numerator < 0n ? -rational.numerator : rational.numerator,
    denominator: rational.denominator
  };
}
