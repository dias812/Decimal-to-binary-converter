/**
 * Binary formatting utilities for padding, grouping, and prefixes.
 */

/**
 * Pad a binary string to the left with zeros to reach the specified width.
 */
export function padLeft(binary: string, width: number): string {
  if (width < 0) {
    throw new Error('Width must be non-negative');
  }
  
  if (binary.length >= width) {
    return binary;
  }
  
  return '0'.repeat(width - binary.length) + binary;
}

/**
 * Insert underscores every `groupSize` bits in a binary string.
 * 
 * @param binary - The binary string to group
 * @param groupSize - Number of bits per group
 * @param fromRight - If true, group from right (for integer part), if false, group from left (for fractional part)
 */
export function groupBits(binary: string, groupSize: number, fromRight: boolean = true): string {
  if (groupSize <= 0) {
    throw new Error('Group size must be positive');
  }
  
  if (binary.length <= groupSize) {
    return binary;
  }
  
  const groups: string[] = [];
  
  if (fromRight) {
    // Group from right (for integer parts)
    let remaining = binary;
    while (remaining.length > 0) {
      if (remaining.length <= groupSize) {
        groups.unshift(remaining);
        break;
      } else {
        const group = remaining.slice(-groupSize);
        groups.unshift(group);
        remaining = remaining.slice(0, -groupSize);
      }
    }
  } else {
    // Group from left (for fractional parts)
    let remaining = binary;
    while (remaining.length > 0) {
      if (remaining.length <= groupSize) {
        groups.push(remaining);
        break;
      } else {
        const group = remaining.slice(0, groupSize);
        groups.push(group);
        remaining = remaining.slice(groupSize);
      }
    }
  }
  
  return groups.join('_');
}

/**
 * Add binary prefix (0b) to a binary string.
 */
export function addPrefix(binary: string): string {
  return '0b' + binary;
}

/**
 * Format a binary result with all specified formatting options.
 */
export function formatBinary(
  binary: string,
  options: {
    pad?: number;
    group?: number;
    prefix?: boolean;
  } = {}
): string {
  const { pad, group, prefix } = options;
  
  // Handle empty binary
  if (!binary) {
    return binary;
  }
  
  // Split into integer and fractional parts
  const parts = binary.split('.');
  let integerPart = parts[0] || '';
  let fractionalPart = parts[1] || '';
  
  // Apply padding to integer part
  if (pad !== undefined && pad > 0) {
    integerPart = padLeft(integerPart, pad);
  }
  
  // Apply grouping
  if (group !== undefined && group > 0) {
    if (integerPart) {
      integerPart = groupBits(integerPart, group, true);
    }
    if (fractionalPart) {
      fractionalPart = groupBits(fractionalPart, group, false);
    }
  }
  
  // Reconstruct the binary string
  let result = integerPart;
  if (fractionalPart) {
    result += '.' + fractionalPart;
  }
  
  // Add prefix if requested
  if (prefix) {
    result = addPrefix(result);
  }
  
  return result;
}

/**
 * Normalize binary representation (handle special cases like -0).
 */
export function normalizeBinary(binary: string, isNegative: boolean): string {
  // Handle zero cases
  if (binary === '0' || binary === '0.' || binary.match(/^0+\.?0*$/)) {
    return '0';
  }
  
  // Remove leading zeros from integer part (but keep at least one digit)
  const parts = binary.split('.');
  let integerPart = parts[0] || '0';
  const fractionalPart = parts[1];
  
  // Remove leading zeros but keep at least one digit
  integerPart = integerPart.replace(/^0+/, '') || '0';
  
  // Reconstruct
  let result = integerPart;
  if (fractionalPart !== undefined) {
    result += '.' + fractionalPart;
  }
  
  // Handle negative zero
  if (isNegative && (result === '0' || result.match(/^0+\.?0*$/))) {
    return '0';
  }
  
  return result;
}

/**
 * Apply sign to a binary string if negative.
 */
export function applySign(binary: string, isNegative: boolean): string {
  if (isNegative && binary !== '0') {
    return '-' + binary;
  }
  return binary;
}

/**
 * Complete formatting pipeline for binary conversion results.
 */
export function formatResult(
  binary: string,
  isNegative: boolean,
  options: {
    pad?: number;
    group?: number;
    prefix?: boolean;
    twosComplement?: boolean;
  } = {}
): string {
  const { twosComplement } = options;
  
  // Normalize the binary representation
  let result = normalizeBinary(binary, isNegative);
  
  // Apply formatting (padding, grouping, prefix)
  result = formatBinary(result, options);
  
  // Apply sign (unless using two's complement, which handles sign internally)
  if (!twosComplement) {
    result = applySign(result, isNegative);
  }
  
  return result;
}

/**
 * Validate formatting options.
 */
export function validateFormatOptions(options: {
  pad?: number;
  group?: number;
  precision?: number;
  width?: number;
}): void {
  if (options.pad !== undefined && (options.pad < 0 || !Number.isInteger(options.pad))) {
    throw new Error('Pad width must be a non-negative integer');
  }
  
  if (options.group !== undefined && (options.group <= 0 || !Number.isInteger(options.group))) {
    throw new Error('Group size must be a positive integer');
  }
  
  if (options.precision !== undefined && (options.precision < 0 || !Number.isInteger(options.precision))) {
    throw new Error('Precision must be a non-negative integer');
  }
  
  if (options.width !== undefined && (options.width < 2 || !Number.isInteger(options.width))) {
    throw new Error('Two\'s complement width must be an integer >= 2');
  }
}
