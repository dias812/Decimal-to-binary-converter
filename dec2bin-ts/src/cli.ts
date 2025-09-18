#!/usr/bin/env node

/**
 * CLI interface for dec2bin-ts
 * 
 * Usage: dec2bin "<decimal_string>" [options]
 */

import { convert, analyzeDecimal, getDefaults, type Rounding } from './index.js';

interface CliOptions {
  precision?: number;
  round?: Rounding;
  pad?: number;
  group?: number;
  prefix?: boolean;
  twosComplement?: boolean;
  width?: number;
  mode?: 'auto' | 'integer' | 'fraction';
  quiet?: boolean;
  help?: boolean;
  version?: boolean;
}

function showHelp(): void {
  console.log(`
dec2bin - Production-ready decimal to binary converter

USAGE:
  dec2bin "<decimal_string>" [OPTIONS]

ARGUMENTS:
  <decimal_string>    Decimal number to convert (e.g., "173", "0.625", "-37.5")

OPTIONS:
  --precision N       Number of fractional bits (default: 16)
  --round MODE        Rounding mode: truncate|half-up|half-even (default: half-even)
  --pad W            Pad integer part to width W with leading zeros
  --group G          Insert underscores every G bits
  --prefix           Add '0b' prefix to output
  --twos-complement  Use two's complement for signed integers
  --width W          Bit width for two's complement (8, 16, 32, 64, or any W >= 2)
  --mode MODE        Conversion mode: auto|integer|fraction (default: auto)
  --quiet            Suppress informational messages
  --help             Show this help message
  --version          Show version information

EXAMPLES:
  dec2bin "173"
  # Output: 10101101

  dec2bin "0.625"
  # Output: 0.101

  dec2bin "0.1" --precision 12
  # Output: 0.000110011001
  # Note: precision=16, rounding=half-even

  dec2bin "-37" --twos-complement --width 8
  # Output: 11011011

  dec2bin "173" --pad 8 --group 4 --prefix
  # Output: 0b1010_1101

  dec2bin "12345678901234567890"
  # Output: 1010101110111000101111001101110000110010010110010

NOTES:
  - Uses exact rational arithmetic to avoid floating-point errors
  - Supports arbitrarily large integers via bigint
  - Default precision is 16 bits for fractional parts
  - Two's complement requires integer input (no fractional part)
  - 0.1 in binary is repeating: 0.000110011001100110011...
`);
}

function showVersion(): void {
  console.log('dec2bin v1.0.0');
}

function parseArgs(args: string[]): { input: string | undefined; options: CliOptions } {
  const options: CliOptions = {};
  let input: string | undefined;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--version' || arg === '-v') {
      options.version = true;
    } else if (arg === '--quiet' || arg === '-q') {
      options.quiet = true;
    } else if (arg === '--prefix') {
      options.prefix = true;
    } else if (arg === '--twos-complement') {
      options.twosComplement = true;
    } else if (arg === '--precision') {
      const value = args[++i];
      if (value === undefined || !/^\d+$/.test(value)) {
        throw new Error('--precision requires a non-negative integer');
      }
      options.precision = parseInt(value, 10);
    } else if (arg === '--round') {
      const value = args[++i];
      if (value === undefined || !['truncate', 'half-up', 'half-even'].includes(value)) {
        throw new Error('--round must be one of: truncate, half-up, half-even');
      }
      options.round = value as Rounding;
    } else if (arg === '--pad') {
      const value = args[++i];
      if (value === undefined || !/^\d+$/.test(value)) {
        throw new Error('--pad requires a non-negative integer');
      }
      options.pad = parseInt(value, 10);
    } else if (arg === '--group') {
      const value = args[++i];
      if (value === undefined || !/^[1-9]\d*$/.test(value)) {
        throw new Error('--group requires a positive integer');
      }
      options.group = parseInt(value, 10);
    } else if (arg === '--width') {
      const value = args[++i];
      if (value === undefined || !/^[1-9]\d*$/.test(value)) {
        throw new Error('--width requires a positive integer');
      }
      const width = parseInt(value, 10);
      if (width < 2) {
        throw new Error('--width must be >= 2');
      }
      options.width = width;
    } else if (arg === '--mode') {
      const value = args[++i];
      if (value === undefined || !['auto', 'integer', 'fraction'].includes(value)) {
        throw new Error('--mode must be one of: auto, integer, fraction');
      }
      options.mode = value as 'auto' | 'integer' | 'fraction';
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown option: ${arg}`);
    } else if (!input) {
      input = arg;
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  return { input, options };
}

function validateOptions(options: CliOptions): void {
  if (options.twosComplement && !options.width) {
    throw new Error('--width is required when using --twos-complement');
  }

  if (options.width && !options.twosComplement) {
    throw new Error('--width can only be used with --twos-complement');
  }

  if (options.precision !== undefined && options.precision < 0) {
    throw new Error('--precision must be non-negative');
  }

  if (options.pad !== undefined && options.pad < 0) {
    throw new Error('--pad must be non-negative');
  }

  if (options.group !== undefined && options.group <= 0) {
    throw new Error('--group must be positive');
  }
}

function main(): void {
  try {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
      showHelp();
      process.exit(0);
    }

    const { input, options } = parseArgs(args);

    if (options.help) {
      showHelp();
      process.exit(0);
    }

    if (options.version) {
      showVersion();
      process.exit(0);
    }

    if (!input) {
      console.error('Error: Missing decimal string argument');
      console.error('Use --help for usage information');
      process.exit(1);
    }

    validateOptions(options);

    // Analyze input first
    const analysis = analyzeDecimal(input!);
    if (!analysis.isValid) {
      console.error(`Error: ${analysis.error}`);
      process.exit(1);
    }

    // Check for two's complement with fractional input
    if (options.twosComplement && !analysis.isInteger) {
      console.error('Error: Two\'s complement conversion requires an integer input (no fractional part)');
      process.exit(1);
    }

    // Show informational message for fractional conversion (unless quiet)
    const defaults = getDefaults();
    const precision = options.precision ?? defaults.precision;
    const rounding = options.round ?? defaults.rounding;
    
    if (!analysis.isInteger && !options.quiet && options.precision === undefined) {
      console.error(`precision=${precision}, rounding=${rounding}`);
    }

    // Perform conversion
    const convertOptions: any = { precision, rounding };
    if (options.pad !== undefined) convertOptions.pad = options.pad;
    if (options.group !== undefined) convertOptions.group = options.group;
    if (options.prefix !== undefined) convertOptions.prefix = options.prefix;
    if (options.mode !== undefined) convertOptions.mode = options.mode;
    if (options.twosComplement !== undefined) convertOptions.twosComplement = options.twosComplement;
    if (options.width !== undefined) convertOptions.width = options.width;
    
    const result = convert(input!, convertOptions);

    console.log(result);

  } catch (error) {
    console.error(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    process.exit(1);
  }
}

// Only run main if this file is executed directly
if (typeof process !== 'undefined' && process.argv && process.argv[1] && typeof import.meta.url === 'string') {
  const currentFile = import.meta.url;
  const scriptFile = `file://${process.argv[1]}`;
  if (currentFile === scriptFile) {
    main();
  }
}
