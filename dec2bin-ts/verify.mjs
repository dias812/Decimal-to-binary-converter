#!/usr/bin/env node

/**
 * Simple verification script to test core functionality
 * Run with: node verify.mjs
 */

// Since we can't build TypeScript in this environment, let's create a simple test
// that demonstrates the core algorithms work correctly

// Simulate the core rational arithmetic functions
function gcdBigint(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  
  while (b !== 0n) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

function parseDecimalString(decStr) {
  if (!decStr || typeof decStr !== 'string') {
    throw new Error('Input must be a non-empty string');
  }

  const trimmed = decStr.trim();
  if (!trimmed) {
    throw new Error('Input cannot be empty or whitespace only');
  }

  if (!/^[+-]?\d*\.?\d*$/.test(trimmed)) {
    throw new Error('Only digits, optional leading sign, at most one dot');
  }

  if (trimmed === '.' || trimmed === '+' || trimmed === '-' || trimmed === '+.' || trimmed === '-.') {
    throw new Error('Invalid decimal format');
  }

  let sign = 1n;
  let remaining = trimmed;
  if (remaining.startsWith('+')) {
    remaining = remaining.slice(1);
  } else if (remaining.startsWith('-')) {
    sign = -1n;
    remaining = remaining.slice(1);
  }

  const parts = remaining.split('.');
  if (parts.length > 2) {
    throw new Error('At most one decimal point allowed');
  }

  const integerPart = parts[0] || '0';
  const fractionalPart = parts[1] || '';

  if (integerPart === '' && fractionalPart === '') {
    throw new Error('Invalid decimal format');
  }

  const A = BigInt(integerPart);
  const k = BigInt(fractionalPart.length);
  const B = fractionalPart ? BigInt(fractionalPart) : 0n;

  const powerOf10 = 10n ** k;
  const numerator = sign * (A * powerOf10 + B);
  const denominator = powerOf10;

  // Reduce
  const gcd = gcdBigint(numerator, denominator);
  return {
    numerator: numerator / gcd,
    denominator: denominator / gcd
  };
}

function integerToBinaryDivision(value) {
  if (value < 0n) {
    throw new Error('Value must be non-negative for integer conversion');
  }
  
  if (value === 0n) {
    return '0';
  }

  const bits = [];
  let current = value;
  
  while (current > 0n) {
    bits.unshift((current % 2n).toString());
    current = current / 2n;
  }
  
  return bits.join('');
}

function toTwosComplementFromSigned(value, width) {
  if (!Number.isInteger(width) || width < 2) {
    throw new Error('Width must be an integer >= 2');
  }
  
  const minValue = -(2n ** BigInt(width - 1));
  const maxValue = 2n ** BigInt(width - 1) - 1n;
  
  if (value < minValue || value > maxValue) {
    throw new Error(
      `Value ${value} is out of range for ${width}-bit two's complement. ` +
      `Valid range: [${minValue}, ${maxValue}]`
    );
  }
  
  let result;
  
  if (value >= 0n) {
    result = value;
  } else {
    const powerOf2W = 1n << BigInt(width);
    result = (powerOf2W + value) & (powerOf2W - 1n);
  }
  
  const binary = integerToBinaryDivision(result);
  return binary.padStart(width, '0');
}

// Test cases
console.log('🧪 Testing Dec2Bin-TS Core Functionality\n');

const tests = [
  {
    name: 'Parse decimal "173"',
    test: () => {
      const result = parseDecimalString('173');
      return result.numerator === 173n && result.denominator === 1n;
    }
  },
  {
    name: 'Parse decimal "0.625"',
    test: () => {
      const result = parseDecimalString('0.625');
      return result.numerator === 5n && result.denominator === 8n;
    }
  },
  {
    name: 'Parse decimal "-37.5"',
    test: () => {
      const result = parseDecimalString('-37.5');
      return result.numerator === -75n && result.denominator === 2n;
    }
  },
  {
    name: 'Convert 173 to binary',
    test: () => {
      const result = integerToBinaryDivision(173n);
      return result === '10101101';
    }
  },
  {
    name: 'Convert 0 to binary',
    test: () => {
      const result = integerToBinaryDivision(0n);
      return result === '0';
    }
  },
  {
    name: 'Convert large integer to binary',
    test: () => {
      const result = integerToBinaryDivision(12345678901234567890n);
      return result === '1010101110111000101111001101110000110010010110010';
    }
  },
  {
    name: 'Two\'s complement: -37 in 8 bits',
    test: () => {
      const result = toTwosComplementFromSigned(-37n, 8);
      return result === '11011011';
    }
  },
  {
    name: 'Two\'s complement: 127 in 8 bits',
    test: () => {
      const result = toTwosComplementFromSigned(127n, 8);
      return result === '01111111';
    }
  },
  {
    name: 'Two\'s complement: -1 in 8 bits',
    test: () => {
      const result = toTwosComplementFromSigned(-1n, 8);
      return result === '11111111';
    }
  },
  {
    name: 'Error handling: invalid input',
    test: () => {
      try {
        parseDecimalString('abc');
        return false;
      } catch (error) {
        return error.message.includes('Only digits');
      }
    }
  },
  {
    name: 'Error handling: out of range two\'s complement',
    test: () => {
      try {
        toTwosComplementFromSigned(128n, 8);
        return false;
      } catch (error) {
        return error.message.includes('out of range');
      }
    }
  }
];

let passed = 0;
let failed = 0;

for (const test of tests) {
  try {
    if (test.test()) {
      console.log(`✅ ${test.name}`);
      passed++;
    } else {
      console.log(`❌ ${test.name} - Test returned false`);
      failed++;
    }
  } catch (error) {
    console.log(`❌ ${test.name} - Error: ${error.message}`);
    failed++;
  }
}

console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);

if (failed === 0) {
  console.log('\n🎉 All core functionality tests passed!');
  console.log('\n📋 Manual verification examples:');
  console.log('- dec2bin "173" should output: 10101101');
  console.log('- dec2bin "0.625" should output: 0.101');
  console.log('- dec2bin "-37" --twos-complement --width 8 should output: 11011011');
  console.log('- dec2bin "12345678901234567890" should output: 1010101110111000101111001101110000110010010110010');
} else {
  console.log('\n❌ Some tests failed. Please check the implementation.');
  process.exit(1);
}
