# Dec2Bin-TS

A production-ready decimal to binary converter with exact rational arithmetic, built in TypeScript.

## Features

- **Exact Arithmetic**: Uses bigint-based rational arithmetic to avoid floating-point errors
- **Comprehensive Support**: Handles integers, fractions, mixed numbers, and arbitrarily large values
- **Two's Complement**: Full support for signed integer representation
- **Flexible Formatting**: Padding, grouping, prefixes, and multiple output modes
- **Multiple Rounding Modes**: Truncate, half-up, and half-even rounding
- **CLI & Library**: Both command-line tool and programmatic API
- **TypeScript**: Full type safety with comprehensive type definitions

## Quick Start

### Installation

```bash
npm install dec2bin-ts
```

### CLI Usage

```bash
# Basic conversion
dec2bin "173"
# Output: 10101101

# Fractional conversion
dec2bin "0.625"
# Output: 0.101

# High precision fractional
dec2bin "0.1" --precision 12
# Output: 0.000110011001
# precision=16, rounding=half-even

# Two's complement
dec2bin "-37" --twos-complement --width 8
# Output: 11011011

# Formatted output
dec2bin "173" --pad 8 --group 4 --prefix
# Output: 0b1010_1101

# Large integers
dec2bin "12345678901234567890"
# Output: 1010101110111000101111001101110000110010010110010
```

### Library Usage

```typescript
import { convert, decToBinInteger, decToBinFraction } from 'dec2bin-ts';

// Simple conversion
convert("173"); // "10101101"

// With options
convert("0.1", { precision: 12, rounding: "half-even" }); // "0.000110011001"

// Two's complement
convert("-37", { twosComplement: true, width: 8 }); // "11011011"

// Formatted output
convert("173", { pad: 8, group: 4, prefix: true }); // "0b1010_1101"

// Direct API calls
decToBinInteger("173"); // "10101101"
decToBinFraction("0.625", 16); // "101"
```

### Web UI

A clean, responsive web interface is included:

```bash
# Build the library and web UI
npm run build
npm run build:web

# Start the development server
npm run dev:web
# Opens at http://localhost:3000
```

**Features:**
- Live conversion with 200ms debouncing
- All CLI options available in the UI
- Copy-to-clipboard functionality
- Responsive design (mobile/desktop)
- Dark/light theme via `prefers-color-scheme`
- Keyboard shortcuts (Ctrl/Cmd + Enter to convert)
- Accessible labels and keyboard navigation
- Shows bit count for results

## Algorithms

### Division-by-2 Method (Integers)

For integer conversion, we use the standard division-by-2 algorithm:

```
173 ÷ 2 = 86 remainder 1
86 ÷ 2 = 43 remainder 0  
43 ÷ 2 = 21 remainder 1
21 ÷ 2 = 10 remainder 1
10 ÷ 2 = 5 remainder 0
5 ÷ 2 = 2 remainder 1
2 ÷ 2 = 1 remainder 0
1 ÷ 2 = 0 remainder 1

Reading remainders bottom-to-top: 10101101
```

### Multiply-by-2 Method (Fractions)

For fractional parts, we use the multiply-by-2 algorithm with exact rational arithmetic:

```
0.625 × 2 = 1.25 → bit 1, remainder 0.25
0.25 × 2 = 0.5 → bit 0, remainder 0.5  
0.5 × 2 = 1.0 → bit 1, remainder 0.0

Result: 0.101
```

### Exact Rational Parsing

Instead of using JavaScript's floating-point numbers, we parse decimal strings into exact rational representations:

- `"0.625"` → `{ numerator: 625n, denominator: 1000n }` → reduced to `{ numerator: 5n, denominator: 8n }`
- `"-37.5"` → `{ numerator: -375n, denominator: 10n }` → reduced to `{ numerator: -75n, denominator: 2n }`

This ensures perfect precision for any decimal input.

### Two's Complement

For signed integers, we implement two's complement using the formula:
- Positive values: represented directly
- Negative values: `(2^W + value) mod 2^W` where W is the bit width

Example: -37 in 8-bit two's complement:
- `(2^8 + (-37)) mod 2^8 = (256 - 37) mod 256 = 219`
- `219` in binary = `11011011`

## Why 0.1 is Repeating in Binary

The decimal `0.1` cannot be represented exactly in binary, just like `1/3` cannot be represented exactly in decimal:

```
0.1 = 1/10 in decimal
In binary: 0.000110011001100110011... (repeating)
```

This is why the library uses exact rational arithmetic and allows you to specify precision and rounding modes.

## Rounding Modes

- **truncate**: Simply cut off at the specified precision
- **half-up**: Round 0.5 up to 1 (traditional rounding)
- **half-even**: Round 0.5 to the nearest even digit (banker's rounding, default)

## Default Settings

- **Precision**: 16 bits for fractional parts
- **Rounding**: half-even (banker's rounding)
- **Mode**: auto (detects integer vs fractional input)

## CLI Options

```
USAGE:
  dec2bin "<decimal_string>" [OPTIONS]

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
  --help             Show help message
  --version          Show version information
```

## API Reference

### Main Functions

#### `convert(decStr: string, options?: ConversionOptions): string`

Main conversion function that handles all scenarios.

#### `decToBinInteger(decStr: string): string`

Convert integer decimal strings to binary.

#### `decToBinFraction(decStr: string, precision: number, rounding?: Rounding): string`

Convert fractional decimal strings to binary.

#### `toTwosComplementFromSigned(value: bigint, width: number): string`

Convert signed integers to two's complement representation.

### Types

```typescript
type Rounding = 'truncate' | 'half-up' | 'half-even';

interface ConversionOptions {
  precision?: number;
  rounding?: Rounding;
  pad?: number;
  group?: number;
  prefix?: boolean;
  mode?: 'auto' | 'integer' | 'fraction';
  twosComplement?: boolean;
  width?: number;
}
```

## Error Handling

The library provides clear, human-readable error messages:

- Invalid input format: "Only digits, optional leading sign, at most one dot"
- Out of range for two's complement: "Value -129 is out of range for 8-bit two's complement. Valid range: [-128, 127]"
- Fractional input with two's complement: "Two's complement conversion requires an integer input (no fractional part)"

## Building from Source

```bash
git clone <repository>
cd dec2bin-ts
npm install

# Build library
npm run build

# Build web UI
npm run build:web

# Start web development server
npm run dev:web
```

### Web UI Development

The web UI is built with vanilla TypeScript, HTML, and CSS (no frameworks):

- **`web/index.html`**: Clean, semantic HTML structure
- **`web/styles.css`**: Responsive CSS with system font stack and theme support
- **`web/app.ts`**: TypeScript application logic with debounced live conversion
- **`server.mjs`**: Tiny Node.js static server (no dependencies)

The web UI imports the compiled library from `dist/index.js` and provides all conversion features with a user-friendly interface.

## Testing

```bash
npm test
```

## License

MIT

## Contributing

Contributions are welcome! Please ensure all tests pass and follow the existing code style.
