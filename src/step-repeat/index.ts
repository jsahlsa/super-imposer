import { PDFDocument } from "pdf-lib"
import { inchesToPoints, addCropMarks } from "../utils"
import type { StepAndRepeatOptions } from "../types"

const stepAndRepeat = async (
  fileBuffer: ArrayBuffer,
  {
    outputSize: { outputWidth = 8.5, outputHeight = 11 } = {},
    cols = 2,
    rows = 5,
    crop = true,
    // will implememt page positions in the future
    pagePosition = 'cc',
    // still need to implement gutters
    gutter = { x: 0, y: 0 },
  }: StepAndRepeatOptions = {}
): Promise<Uint8Array<ArrayBufferLike>> => {
  const inputPDF = await PDFDocument.load(fileBuffer)
  // create output pdf
  const outputPDF = await PDFDocument.create()
  // get page count of input
  const pageCount = inputPDF.getPageCount()
  // iterate over page count to add pages
  // should refactor to a reusable function, could use for other impositions
  for (let i = 0; i < pageCount; i++) {
    outputPDF.addPage([inchesToPoints(outputWidth), inchesToPoints(outputHeight)])
  }

  // should source be drawn to smallest page size that can fit it firts
  // then drawn to th output size
  // might make positioning easier
  // for now we'll just center on the output size

  // should check if all pages are same size in source
  // also check that computed width and height < output width and height
  const { width: srcWidth, height: srcHeight } = inputPDF.getPage(0).getSize()
  const outputWidthPoints = inchesToPoints(outputWidth)
  const outputHeightPoints = inchesToPoints(outputHeight)
  // save this for future implementation of gutters
  const gutterX = inchesToPoints(gutter.x ?? 0)
  const gutterY = inchesToPoints(gutter.y ?? 0)

  // calculate inner width and height from source size, rows, cols and gutters
  const innerWidth = srcWidth * cols + Math.max(0, cols - 1) * gutterX
  const innerHeight = srcHeight * rows + Math.max(0, rows - 1) * gutterY

  if (innerWidth > outputWidthPoints) {
    throw new Error('cannot fit that width')
  }

  if (innerHeight > outputHeightPoints) {
    throw new Error('cannot fit that height')
  }

  // get start positiions, this will be variable once we implement different page positions
  let yPos = (outputHeightPoints - (innerHeight)) / 2
  let xPos = (outputWidthPoints - (innerWidth)) / 2
  // draw source to destination
  // go page by page
  for (let i = 0; i < pageCount; i++) {
    const [source] = await outputPDF.embedPdf(inputPDF, [i])
    const targetPage = outputPDF.getPages()[i]


    for (let j = 0; j < rows; j++) {
      for (let k = 0; k < cols; k++) {
        // drawing starts at top row to bottom row
        // position is bottom left of each source
        const x = xPos + k * (srcWidth + gutterX)
        const y = yPos + (rows - 1 - j) * (srcHeight + gutterY)
        targetPage.drawPage(source, {
          x,
          y
        })
      }
    }
  }

  if (crop) {
    addCropMarks(outputPDF, inputPDF, rows, cols, xPos, yPos, { gutterX, gutterY })
  }
  // return array buffer
  return await outputPDF.save()
}

export { stepAndRepeat }
