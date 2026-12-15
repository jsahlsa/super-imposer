# super-imposer

A TypeScript library for PDF imposition—providing step-and-repeat and N-up page layouts—built on `pdf-lib`.

## Installation

```bash
npm install super-imposer
# or
pnpm add super-imposer
# or
yarn add super-imposer
```

## Quick Start

```typescript
import { stepAndRepeat, nUp } from 'super-imposer';

const options = {
  cols: 2,
  rows: 3,
  crop: true,
  pagePosition: 'cc' as const,
  gutter: { x: 10, y: 10 },
  outputSize: {
    outputWidth: 792,
    outputHeight: 1224,
  },
};

// Step & Repeat example (repeats a page across the grid)
const stepRepeatBytes = await stepAndRepeat(pdfFile, options);

// N-Up example (places sequential pages across the grid)
const nUpBytes = await nUp(pdfFile, options);

// Trigger download in the browser
const blob = new Blob([stepRepeatBytes], { type: 'application/pdf' });
const url = URL.createObjectURL(blob);
```

## API Reference

### `stepAndRepeat(pdf, options?)`

Duplicates a page across a grid layout on output sheets.

* **`pdf`**: `PdfInput` (`File | Blob | ArrayBuffer | Uint8Array`) — The source PDF document.
* **`options`**: `StepAndRepeatOptions` (optional) — Layout and output configuration (see [Options](#stepandrepeatoptions)).
* **Returns**: `Promise<Uint8Array>` — The imposed PDF document bytes.

### `nUp(pdf, options?)`

Arranges multiple sequential pages onto a single sheet (e.g., 2-up, 4-up).

* **`pdf`**: `PdfInput` (`File | Blob | ArrayBuffer | Uint8Array`) — The source PDF document.
* **`options`**: `StepAndRepeatOptions` (optional) — Layout and output configuration (see [Options](#stepandrepeatoptions)).
* **Returns**: `Promise<Uint8Array>` — The imposed PDF document bytes.

## Types

### `PdfInput`
```typescript
export type PdfInput = File | Blob | ArrayBuffer | Uint8Array;
```

### `PagePosition`
Controls grid alignment on the output sheet using vertical (`t` = top, `c` = center, `b` = bottom) and horizontal (`l` = left, `c` = center, `r` = right) anchors:
```typescript
export type PagePosition = 'tl' | 'tc' | 'tr' | 'cl' | 'cc' | 'cr' | 'bl' | 'bc' | 'br';
```

### `StepAndRepeatOptions`
```typescript
export interface StepAndRepeatOptions {
  outputSize?: {
    outputWidth?: number;
    outputHeight?: number;
  };
  cols?: number;
  rows?: number;
  crop?: boolean;
  pagePosition?: PagePosition;
  gutter?: {
    x?: number;
    y?: number;
  };
}
```

* **`outputSize`**: Custom output sheet dimensions (`outputWidth` and `outputHeight`) in points.
* **`cols`**: Number of columns per sheet.
* **`rows`**: Number of rows per sheet.
* **`crop`**: Whether to draw print crop marks around imposed cells.
* **`pagePosition`**: Anchor position of the imposed grid on the output sheet.
* **`gutter`**: Horizontal (`x`) and vertical (`y`) spacing between grid items in points.

## Development

This package uses `pnpm` and `tsdown` for building and testing.

```bash
# Install dependencies
pnpm install

# Run unit tests
pnpm test

# Build the library
pnpm build
```

## License

MIT
