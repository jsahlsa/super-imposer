import { PDFDocument, cmyk } from "pdf-lib"

const inchesToPoints = (x: number): number => {
  return x * 72
}

const addCropMarks = (
  outputPDF: PDFDocument,
  inputPDF: PDFDocument,
  rows: number,
  cols: number,
  startX: number,
  startY: number,
  {
    gutterX = 0,
    gutterY = 0,
    markLength = 18,
    markOffset = 4,
    thickness = 0.5,
  }
): void => {
  const { width: srcWidth, height: srcHeight } = inputPDF.getPage(0).getSize()
  // get output pages
  const pages = outputPDF.getPages()
  const registrationColor = cmyk(1, 1, 1, 1)

  const gridWidth = cols * srcWidth + Math.max(0, cols - 1) * gutterX
  const gridHeight = rows * srcHeight + Math.max(0, rows - 1) * gutterY

  for (const page of pages) {
    // get all unique coordiantes for the top and bottom edges
    const xCoords = new Set<number>()
    for (let c = 0; c < cols; c++) {
      const leftEdge = startX + c * (srcWidth + gutterX)
      const rightEdge = leftEdge + srcWidth
      xCoords.add(leftEdge)
      xCoords.add(rightEdge)
    }

    // get all uniques coordinates for the side edges
    const yCoords = new Set<number>()
    for (let r = 0; r < rows; r++) {
      const bottomEdge = startY + r * (srcHeight + gutterY)
      const topEdge = bottomEdge + srcHeight
      yCoords.add(bottomEdge)
      yCoords.add(topEdge)
    }

    // draw vertical crop marks
    for (const x of xCoords) {
      // bottom marks
      page.drawLine({
        start: { x, y: startY - markOffset },
        end: { x, y: startY - markOffset - markLength },
        thickness,
        color: registrationColor,
      })

      // top edge marks
      page.drawLine({
        start: { x, y: startY + gridHeight + markOffset },
        end: { x, y: startY + gridHeight + markOffset + markLength },
        thickness,
        color: registrationColor,
      })
    }

    // draw horizontal crop marks 
    for (const y of yCoords) {
      // left marks
      page.drawLine({
        start: { x: startX - markOffset, y },
        end: { x: startX - markOffset - markLength, y },
        thickness,
        color: registrationColor,
      })

      // right marks
      page.drawLine({
        start: { x: startX + gridWidth + markOffset, y },
        end: { x: startX + gridWidth + markOffset + markLength, y },
        thickness,
        color: registrationColor,
      })
    }
  }
}

export {
  inchesToPoints,
  addCropMarks,
}
