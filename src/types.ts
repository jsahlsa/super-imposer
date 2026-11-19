export type PdfInput = File | Blob | ArrayBuffer | Uint8Array

export type PagePosition = 'tl' | 'tc' | 'tr' | 'cl' | 'cc' | 'cr' | 'bl' | 'bc' | 'br'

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
  }
}
