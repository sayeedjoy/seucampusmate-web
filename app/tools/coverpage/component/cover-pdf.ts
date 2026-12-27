import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import type { CoverPageData } from '../templates'

export async function generateClassicPDF(data: CoverPageData) {
  // Create a new PDF document
  const pdfDoc = await PDFDocument.create()

  // Add a blank page (A4 size: 595.28 x 841.89 points = 210 x 297 mm)
  const page = pdfDoc.addPage([595.28, 841.89])

  // Get page dimensions
  const { width, height } = page.getSize()

  // Embed fonts
  const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
  const timesRomanBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)

  // Define colors
  const blackColor = rgb(0, 0, 0)

  // Title
  const titleFontSize = 20
  const titleText = data.taskTitle
  const titleWidth = timesRomanBoldFont.widthOfTextAtSize(titleText, titleFontSize)
  page.drawText(titleText, {
    x: (width - titleWidth) / 2,
    y: height - 100,
    size: titleFontSize,
    font: timesRomanBoldFont,
    color: blackColor,
  })

  // Draw underline for title
  page.drawLine({
    start: { x: (width - titleWidth) / 2, y: height - 107 },
    end: { x: (width - titleWidth) / 2 + titleWidth, y: height - 107 },
    thickness: 1.5,
    color: blackColor,
  })

  // Course details section
  const detailsStartY = height - 150
  const labelX = 120
  const colonX = 280
  const valueX = 300
  const lineHeight = 30
  const labelFontSize = 12
  const valueFontSize = 12

  const details = [
    { label: 'Faculty Initial', value: data.facultyInitial },
    { label: 'Faculty Name', value: data.facultyName },
    { label: 'Course Code and Section', value: data.courseCode },
    { label: 'Course Title', value: data.courseTitle },
    { label: 'Program', value: data.program },
    { label: 'Department', value: data.department },
    { label: 'Semester', value: data.semester },
    { label: 'Assignment Submission Date', value: data.submissionDate },
  ]

  details.forEach((detail, index) => {
    const y = detailsStartY - (index * lineHeight)

    // Label (bold)
    page.drawText(detail.label, {
      x: labelX,
      y,
      size: labelFontSize,
      font: timesRomanBoldFont,
      color: blackColor,
    })

    // Colon
    page.drawText(':', {
      x: colonX,
      y,
      size: labelFontSize,
      font: timesRomanFont,
      color: blackColor,
    })

    // Value
    page.drawText(detail.value, {
      x: valueX,
      y,
      size: valueFontSize,
      font: timesRomanFont,
      color: blackColor,
    })
  })

  // Calculate proper logo positioning between course details and submitted by section
  const courseDetailsEndY = detailsStartY - (details.length * lineHeight) - 20 // Add 20px buffer
  const submittedBySectionStartY = height - 520 // Estimate for submitted by section
  const logoY = (courseDetailsEndY + submittedBySectionStartY) / 2 // Center between the two sections
  const logoSize = 100  // Increased logo size for better visibility

  try {
    // Fetch PNG logo directly - no conversion needed
    const logoResponse = await fetch('/coverlogo/logo.png')
    const logoArrayBuffer = await logoResponse.arrayBuffer()
    const logoImage = await pdfDoc.embedPng(logoArrayBuffer)

    // Get actual logo dimensions to maintain aspect ratio
    const logoDims = logoImage.scale(1)
    const aspectRatio = logoDims.width / logoDims.height

    let finalWidth = logoSize
    let finalHeight = logoSize

    // Maintain aspect ratio like object-contain in preview
    if (aspectRatio > 1) {
      // Logo is wider than tall
      finalHeight = logoSize / aspectRatio
    } else {
      // Logo is taller than wide
      finalWidth = logoSize * aspectRatio
    }

    page.drawImage(logoImage, {
      x: (width - finalWidth) / 2,  // Center horizontally
      y: logoY - (finalHeight / 2), // Center vertically at logoY
      width: finalWidth,
      height: finalHeight,
    })
  } catch {
    console.log('Could not embed logo, using stylized placeholder')
    // Create a stylized university placeholder with updated size
    const logoRect = {
      x: (width - logoSize) / 2,
      y: logoY - (logoSize / 2),
      width: logoSize,
      height: logoSize
    }

    // Draw main rectangle
    page.drawRectangle({
      ...logoRect,
      borderColor: rgb(0.2, 0.2, 0.2),
      borderWidth: 2,
    })

    // Draw inner elements to make it look more like a logo
    page.drawRectangle({
      x: logoRect.x + 25,
      y: logoRect.y + 25,
      width: logoSize - 50,
      height: logoSize - 50,
      borderColor: rgb(0.4, 0.4, 0.4),
      borderWidth: 1,
    })

    const logoText = 'SEU'
    const logoTextWidth = timesRomanBoldFont.widthOfTextAtSize(logoText, 16)
    page.drawText(logoText, {
      x: (width - logoTextWidth) / 2,
      y: logoY,
      size: 16,
      font: timesRomanBoldFont,
      color: rgb(0.3, 0.3, 0.3),
    })

    const logoSubText = 'LOGO'
    const logoSubTextWidth = timesRomanFont.widthOfTextAtSize(logoSubText, 10)
    page.drawText(logoSubText, {
      x: (width - logoSubTextWidth) / 2,
      y: logoY - 18,
      size: 10,
      font: timesRomanFont,
      color: rgb(0.5, 0.5, 0.5),
    })
  }

  // "Submitted By" section - positioned with proper spacing after logo
  const submittedByY = logoY - 100 // Consistent spacing after logo
  const submittedByText = 'Submitted By'
  const submittedByFontSize = 16
  const submittedByWidth = timesRomanBoldFont.widthOfTextAtSize(submittedByText, submittedByFontSize)
  page.drawText(submittedByText, {
    x: (width - submittedByWidth) / 2,
    y: submittedByY,
    size: submittedByFontSize,
    font: timesRomanBoldFont,
    color: blackColor,
  })

  // Student details
  const studentDetailsY = submittedByY - 50

  // Student name
  page.drawText('Name', {
    x: labelX,
    y: studentDetailsY,
    size: labelFontSize,
    font: timesRomanBoldFont,
    color: blackColor,
  })

  page.drawText(':', {
    x: colonX,
    y: studentDetailsY,
    size: labelFontSize,
    font: timesRomanFont,
    color: blackColor,
  })

  page.drawText(data.studentName, {
    x: valueX,
    y: studentDetailsY,
    size: valueFontSize,
    font: timesRomanFont,
    color: blackColor,
  })

  // Student code
  const studentCodeY = studentDetailsY - 32
  page.drawText('Student Code', {
    x: labelX,
    y: studentCodeY,
    size: labelFontSize,
    font: timesRomanBoldFont,
    color: blackColor,
  })

  page.drawText(':', {
    x: colonX,
    y: studentCodeY,
    size: labelFontSize,
    font: timesRomanFont,
    color: blackColor,
  })

  // Draw student code as plain text
  page.drawText(data.studentCode, {
    x: valueX,
    y: studentCodeY,
    size: valueFontSize,
    font: timesRomanFont,
    color: blackColor,
  })

  return pdfDoc
}

export async function generateModernPDF(data: CoverPageData) {
  // Create a new PDF document
  const pdfDoc = await PDFDocument.create()

  // Add a blank page (A4 size: 595.28 x 841.89 points = 210 x 297 mm)
  const page = pdfDoc.addPage([595.28, 841.89])

  // Get page dimensions
  const { width, height } = page.getSize()

  // Embed fonts
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  // Define colors
  const primaryBlue = rgb(0.2, 0.4, 0.8)
  const lightBlue = rgb(0.9, 0.95, 1)
  const blackColor = rgb(0, 0, 0)

  // Title with blue accent
  const titleFontSize = 22
  const titleText = data.taskTitle
  const titleWidth = helveticaBoldFont.widthOfTextAtSize(titleText, titleFontSize)
  page.drawText(titleText, {
    x: (width - titleWidth) / 2,
    y: height - 80,
    size: titleFontSize,
    font: helveticaBoldFont,
    color: primaryBlue,
  })

  // Draw a blue underline
  page.drawLine({
    start: { x: (width - titleWidth) / 2, y: height - 87 },
    end: { x: (width - titleWidth) / 2 + titleWidth, y: height - 87 },
    thickness: 2,
    color: primaryBlue,
  })

  // Course details in a card-like layout
  const cardStartY = height - 140
  const cardPadding = 30
  const cardX = 80
  const cardWidth = width - 160
  const cardHeight = 280

  // Draw card background
  page.drawRectangle({
    x: cardX,
    y: cardStartY - cardHeight,
    width: cardWidth,
    height: cardHeight,
    color: lightBlue,
    borderColor: primaryBlue,
    borderWidth: 1,
  })

  // Card title
  const cardTitleText = 'Course Information'
  const cardTitleFontSize = 16
  const cardTitleWidth = helveticaBoldFont.widthOfTextAtSize(cardTitleText, cardTitleFontSize)
  page.drawText(cardTitleText, {
    x: cardX + (cardWidth - cardTitleWidth) / 2,
    y: cardStartY - 30,
    size: cardTitleFontSize,
    font: helveticaBoldFont,
    color: primaryBlue,
  })

  // Course details with modern layout
  const detailsStartY = cardStartY - 65
  const labelX = cardX + cardPadding
  const valueX = cardX + cardPadding + 180
  const lineHeight = 28
  const labelFontSize = 11
  const valueFontSize = 11

  const details = [
    { label: 'Faculty Initial', value: data.facultyInitial },
    { label: 'Faculty Name', value: data.facultyName },
    { label: 'Course Code & Section', value: data.courseCode },
    { label: 'Course Title', value: data.courseTitle },
    { label: 'Program', value: data.program },
    { label: 'Department', value: data.department },
    { label: 'Semester', value: data.semester },
    { label: 'Submission Date', value: data.submissionDate },
  ]

  details.forEach((detail, index) => {
    const y = detailsStartY - (index * lineHeight)

    // Label
    page.drawText(detail.label, {
      x: labelX,
      y,
      size: labelFontSize,
      font: helveticaBoldFont,
      color: blackColor,
    })

    // Value
    page.drawText(detail.value, {
      x: valueX,
      y,
      size: valueFontSize,
      font: helveticaFont,
      color: blackColor,
    })
  })

  // Logo section
  const logoY = height - 460
  const logoSize = 90

  try {
    const logoResponse = await fetch('/coverlogo/logo.png')
    const logoArrayBuffer = await logoResponse.arrayBuffer()
    const logoImage = await pdfDoc.embedPng(logoArrayBuffer)

    const logoDims = logoImage.scale(1)
    const aspectRatio = logoDims.width / logoDims.height

    let finalWidth = logoSize
    let finalHeight = logoSize

    if (aspectRatio > 1) {
      finalHeight = logoSize / aspectRatio
    } else {
      finalWidth = logoSize * aspectRatio
    }

    page.drawImage(logoImage, {
      x: (width - finalWidth) / 2,
      y: logoY - (finalHeight / 2),
      width: finalWidth,
      height: finalHeight,
    })
  } catch {
    // Modern placeholder
    const logoRect = {
      x: (width - logoSize) / 2,
      y: logoY - (logoSize / 2),
      width: logoSize,
      height: logoSize
    }

    page.drawRectangle({
      ...logoRect,
      color: lightBlue,
      borderColor: primaryBlue,
      borderWidth: 2,
    })

    const logoText = 'SEU'
    const logoTextWidth = helveticaBoldFont.widthOfTextAtSize(logoText, 18)
    page.drawText(logoText, {
      x: (width - logoTextWidth) / 2,
      y: logoY,
      size: 18,
      font: helveticaBoldFont,
      color: primaryBlue,
    })
  }

  // Student information card
  const studentCardY = height - 580
  const studentCardHeight = 120

  page.drawRectangle({
    x: cardX,
    y: studentCardY - studentCardHeight,
    width: cardWidth,
    height: studentCardHeight,
    color: lightBlue,
    borderColor: primaryBlue,
    borderWidth: 1,
  })

  const studentCardTitleText = 'Submitted By'
  const studentCardTitleWidth = helveticaBoldFont.widthOfTextAtSize(studentCardTitleText, cardTitleFontSize)
  page.drawText(studentCardTitleText, {
    x: cardX + (cardWidth - studentCardTitleWidth) / 2,
    y: studentCardY - 30,
    size: cardTitleFontSize,
    font: helveticaBoldFont,
    color: primaryBlue,
  })

  // Student details
  const studentDetailsY = studentCardY - 65

  page.drawText('Name', {
    x: labelX,
    y: studentDetailsY,
    size: labelFontSize,
    font: helveticaBoldFont,
    color: blackColor,
  })

  page.drawText(data.studentName, {
    x: valueX,
    y: studentDetailsY,
    size: valueFontSize,
    font: helveticaFont,
    color: blackColor,
  })

  page.drawText('Student Code', {
    x: labelX,
    y: studentDetailsY - lineHeight,
    size: labelFontSize,
    font: helveticaBoldFont,
    color: blackColor,
  })

  page.drawText(data.studentCode, {
    x: valueX,
    y: studentDetailsY - lineHeight,
    size: valueFontSize,
    font: helveticaFont,
    color: blackColor,
  })

  return pdfDoc
}
