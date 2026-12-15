import { PDFDocument } from "pdf-lib"
import { inchesToPoints, addCropMarks } from "../utils"
import type { StepAndRepeatOptions } from "../types"

const nUp = async (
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
  const pageCount = Math.ceil(inputPDF.getPageCount() / (rows * cols))
  // convert inches to points for output pdf
  const outputWidthPoints = inchesToPoints(outputWidth)
  const outputHeightPoints = inchesToPoints(outputHeight)
  // iterate over page count to add pages
  // should refactor to a reusable function, could use for other impositions
  for (let i = 0; i < pageCount; i++) {
    outputPDF.addPage([outputWidthPoints, outputHeightPoints])
  }

  // should source be drawn to smallest page size that can fit it firts
  // then drawn to th output size
  // might make positioning easier
  // for now we'll just center on the output size

  // should check if all pages are same size in source
  // also check that computed width and height < output width and height
  const { width: srcWidth, height: srcHeight } = inputPDF.getPage(0).getSize()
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
  // need to grab new source page for each new position
  // need to calculate destination pages by ceiling of source pages / cols * rows
  // we can use this number for first iteration, then when iterating through source pages place them on the page
  //
  //
  // the source page changes in inner k loop
  // nee variable outside of loops to keep track of source page number if it exists
  let sourcePage = 0

  for (let i = 0; i < pageCount; i++) {
    const targetPage = outputPDF.getPages()[i]


    for (let j = 0; j < rows; j++) {
      for (let k = 0; k < cols; k++) {
        // if we go past source page count break the loop
        // we could also add pages to make it fit evenly
        if (sourcePage < 0 || sourcePage >= inputPDF.getPageCount()) {
          console.log('over number of source pages')
          break
        }

        // this grabs the source page
        const [source] = await outputPDF.embedPdf(inputPDF, [sourcePage])
        // drawing starts at top row to bottom row
        // position is bottom left of each source
        const x = xPos + k * (srcWidth + gutterX)
        const y = yPos + (rows - 1 - j) * (srcHeight + gutterY)
        targetPage.drawPage(source, {
          x,
          y
        })
        // increment source page
        sourcePage++
      }
    }
  }

  if (crop) {
    addCropMarks(outputPDF, inputPDF, rows, cols, xPos, yPos, { gutterX, gutterY })
  }
  // return array buffer
  return await outputPDF.save()
}

export { nUp }
