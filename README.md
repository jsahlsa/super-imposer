# @jsahlsa/super-imposer

A TypeScript library for PDF imposition, supporting **step-and-repeat** and **n-up** layouts.

In the future will add support for more fuctionality such as **booklets**, **rearrange pages**,
**scaling**, **copying**, etc.

## Installation

```bash
npm install @jsahlsa/super-imposer
# or
pnpm add @jsahlsa/super-imposer
```

## Quick Start

### Step and Repeat

Repeats a single PDF page across a grid on an output sheet.

```ts
import { stepAndRepeat } from '@jsahlsa/super-imposer';

const imposedPdf = await stepAndRepeat(pdfBytes, {
  outputSize:, // Letter size in points (8.5" x 11")
  cols: 2,
  rows: 4,
  gutter: 10,
  crop: true,
  pagePosition: 'center',
});
```

### N-Up

Arranges sequential pages from a PDF document onto multi-up output sheets.

```ts
import { nUp } from '@jsahlsa/super-imposer';

const imposedPdf = await nUp(pdfBytes, {
  outputSize:, // Landscape Letter
  cols: 2,
  rows: 1,
  gutter: 18,
  crop: true,
  pagePosition: 'center',
});
```

## API Reference

### Functions

* `stepAndRepeat(input: PdfInput, options: StepAndRepeatOptions): Promise<Uint8Array>`
* `nUp(input: PdfInput, options: StepAndRepeatOptions): Promise<Uint8Array>`

### Options (`StepAndRepeatOptions`)

| Option | Type | Description |
| :--- | :--- | :--- |
| `outputSize` | `[number, number]` | Target sheet `[width, height]` in PDF points (`72` points = `1` inch). |
| `cols` | `number` | Number of columns across the sheet. |
| `rows` | `number` | Number of rows down the sheet. |
| `gutter` | `number` | Spacing between imposed cells in PDF points. |
| `crop` | `boolean` | Draws crop marks around each imposed item. |
| `pagePosition` | `PagePosition` | Alignment of the source page within its grid cell. |

## License

MIT
