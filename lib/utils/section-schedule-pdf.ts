import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import { ScheduleView, ScheduleViewItem } from '@/lib/types/schedule';
import { SectionData } from '@/app/dashboard/sections/data/schema';
import { TIME_SLOTS, parseTimeSlot, convertTo12Hour } from '@/lib/constants/time-slots';
import { format24to12Hour } from './time-format';

// Simplified image loading function
async function loadImageAsBase64(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = function() {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }
      
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL());
    };
    
    img.onerror = function() {
      reject(new Error(`Failed to load image: ${url}`));
    };
    
    // For Next.js public folder, ensure proper path
    img.src = url.startsWith('/') ? url : `/${url}`;
  });
}

interface SectionSchedulePDFData {
  section: SectionData;
  scheduleView: ScheduleView;
  institutionName?: string;
  departmentName?: string;
  programName?: string;
  leftLogo?: string;
  rightLogo?: string;
  gridRef?: React.RefObject<HTMLDivElement>;
  preparedBy?: {
    name: string;
    title: string;
  };
  endorsedBy?: {
    name: string;
    title: string;
  };
}

export async function generateSectionSchedulePDF(data: SectionSchedulePDFData) {
  const { section, scheduleView, institutionName, departmentName, programName, leftLogo, rightLogo, gridRef, preparedBy, endorsedBy } = data;
  
  console.log("📄 Starting section schedule PDF generation", {
    operation: "SECTION_SCHEDULE_PDF_GENERATION",
    sectionName: section.name,
    sectionId: section.id,
    programName: section.curriculum?.program?.name,
    semester: section.semester,
    academicYear: section.academicYear,
    scheduleCount: scheduleView.schedules.length,
    institutionName,
    departmentName,
    hasSignatures: !!(preparedBy || endorsedBy),
    timestamp: new Date().toISOString()
  });
  
  // Pre-load images before creating PDF
  let leftLogoBase64 = '';
  let rightLogoBase64 = '';
  
  if (leftLogo) {
    try {
      leftLogoBase64 = await loadImageAsBase64(leftLogo);
    } catch (error) {
      console.error('Failed to load left logo:', error);
    }
  }
  
  if (rightLogo) {
    try {
      rightLogoBase64 = await loadImageAsBase64(rightLogo);
    } catch (error) {
      console.error('Failed to load right logo:', error);
    }
  }
  
  // Create new PDF document
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Set up constants
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const centerX = pageWidth / 2;

  // Add logos
  const logoSize = 20;
  const logoY = 10;
  
  // Left logo
  if (leftLogoBase64) {
    try {
      doc.addImage(leftLogoBase64, 'PNG', margin, logoY, logoSize, logoSize);
    } catch (error) {
      console.error('Failed to add left logo to PDF:', error);
    }
  }
  
  // Right logo
  if (rightLogoBase64) {
    try {
      doc.addImage(rightLogoBase64, 'PNG', pageWidth - margin - logoSize, logoY, logoSize, logoSize);
    } catch (error) {
      console.error('Failed to add right logo to PDF:', error);
    }
  }

  // Add institution header - more compact
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(institutionName || 'Dalubhasaang Politekniko ng Lungsod ng Baliwag', centerX, 14, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(departmentName || 'INSTITUTE OF ARTS AND SCIENCES', centerX, 19, { align: 'center' });
  
  doc.setFontSize(9);
  doc.text(programName || section.curriculum?.program?.name || 'PROGRAM NAME', centerX, 24, { align: 'center' });
  
  // Add semester and section info
  doc.setFontSize(9);
  doc.text(`${formatSemester(section.semester)} A.Y. ${section.academicYear}`, centerX, 29, { align: 'center' });

  // Add section name in larger font
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(section.name, centerX, 36, { align: 'center' });

  // Add date
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Date: ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, pageWidth - margin, 42, { align: 'right' });

  // Prepare schedule data for table
  const scheduleData = scheduleView.schedules.map(schedule => [
    schedule.courseCode,
    schedule.courseName,
    schedule.faculty || 'TBA',
    mapDayAbbreviation(schedule.day),
    formatTimeRange(schedule.startTime, schedule.endTime),
    schedule.room || 'TBA',
    '3', // Default units - you might want to get this from course data
    '3'  // Default hours - you might want to calculate this
  ]);

  // Calculate totals
  const totalUnits = scheduleData.reduce((sum, row) => sum + parseInt(row[6]), 0);
  const totalHours = scheduleData.reduce((sum, row) => sum + parseInt(row[7]), 0);

  // Create main schedule table
  autoTable(doc, {
    startY: 48,
    head: [['CODE', 'COURSE', 'FACULTY', 'DAY', 'TIME', 'ROOM', 'UNITS', 'HOURS']],
    body: scheduleData,
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 1.5,
      textColor: [0, 0, 0],
      lineColor: [0, 0, 0],
      lineWidth: 0.1,
      overflow: 'linebreak'
    },
    headStyles: {
      fillColor: [230, 230, 230],
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      halign: 'center',
      fontSize: 8
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 18 }, // CODE
      1: { halign: 'left', cellWidth: 45 },   // COURSE
      2: { halign: 'left', cellWidth: 35 },   // FACULTY
      3: { halign: 'center', cellWidth: 12 }, // DAY
      4: { halign: 'center', cellWidth: 30 }, // TIME
      5: { halign: 'center', cellWidth: 18 }, // ROOM
      6: { halign: 'center', cellWidth: 12 }, // UNITS
      7: { halign: 'center', cellWidth: 12 }  // HOURS
    },
    margin: { left: margin, right: margin },
    tableWidth: 'auto'
  });

  // Add totals row
  const finalY = (doc as any).lastAutoTable.finalY;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  
  // Add a box for totals
  doc.setFillColor(245, 245, 245);
  doc.rect(margin, finalY + 5, pageWidth - (2 * margin), 12, 'FD');
  doc.text(`TOTAL LOAD UNITS: ${totalUnits}`, margin + 30, finalY + 12);
  doc.text(`TOTAL LOAD HOURS: ${totalHours}`, pageWidth - margin - 50, finalY + 12);

  // Add signature section at the bottom of first page
  addSignatureSection(doc, finalY + 25, preparedBy, endorsedBy);

  // Add weekly schedule grid on second page
  doc.addPage();
  addWeeklyScheduleGrid(doc, scheduleView.schedules, 20);

  // Add captured grid view if available
  if (gridRef?.current) {
    try {
      // Add new page for captured grid
      doc.addPage();
      
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      // Find the table element within the grid (excluding the legend)
      const tableElement = gridRef.current.querySelector('table');
      const elementToCapture = tableElement || gridRef.current;
      
      // Capture the grid
      const canvas = await html2canvas(elementToCapture, {
        scale: 2,
        logging: false,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      
      // Use full page dimensions with minimal margins
      const fullPageMargin = 10; // Smaller margin for full screen effect
      const availableWidth = pageWidth - (2 * fullPageMargin);
      const availableHeight = pageHeight - (2 * fullPageMargin);
      
      // Calculate scaled dimensions to fill the page
      const imgAspectRatio = canvas.width / canvas.height;
      const pageAspectRatio = availableWidth / availableHeight;
      
      let finalWidth, finalHeight, xOffset, yOffset;
      
      if (imgAspectRatio > pageAspectRatio) {
        // Image is wider than page ratio - fit to width
        finalWidth = availableWidth;
        finalHeight = finalWidth / imgAspectRatio;
        xOffset = fullPageMargin;
        yOffset = fullPageMargin + (availableHeight - finalHeight) / 2;
      } else {
        // Image is taller than page ratio - fit to height
        finalHeight = availableHeight;
        finalWidth = finalHeight * imgAspectRatio;
        xOffset = fullPageMargin + (availableWidth - finalWidth) / 2;
        yOffset = fullPageMargin;
      }
      
      // Add the image full screen
      doc.addImage(imgData, 'PNG', xOffset, yOffset, finalWidth, finalHeight);
      
    } catch (error) {
      console.error('Error capturing schedule grid:', error);
      // Continue without grid if capture fails
    }
  }

  console.log("✅ Section schedule PDF generation completed", {
    operation: "SECTION_SCHEDULE_PDF_GENERATION",
    sectionName: section.name,
    scheduleCount: scheduleView.schedules.length,
    totalPages: doc.internal.pages.length - 1,
    totalUnits: scheduleData.reduce((sum, row) => sum + parseInt(row[6]), 0),
    totalHours: scheduleData.reduce((sum, row) => sum + parseInt(row[7]), 0),
    status: "SUCCESS"
  });

  return doc;
}

function addWeeklyScheduleGrid(doc: jsPDF, schedules: ScheduleViewItem[], startY: number) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const timeSlots = generateTimeSlots();
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const availableWidth = pageWidth - (2 * margin);
  
  // Calculate cell dimensions to fit the page - more compact for better fit
  const timeColWidth = 22;
  const dayCellWidth = (availableWidth - timeColWidth) / days.length;
  const cellHeight = 9; // Further reduced to 9 to fit all time slots
  const headerHeight = 9; // Reduced to match cell height
  
  // Check if grid fits on current page, if not add new page
  const gridHeight = headerHeight + (timeSlots.length * cellHeight);
  if (startY + gridHeight > pageHeight - 20) {
    doc.addPage();
    startY = 20;
  }
  
  // Add title for weekly schedule
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('WEEKLY SCHEDULE GRID', pageWidth / 2, startY - 5, { align: 'center' });
  
  // Create grid header
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  
  // Time column header with light gray background
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, startY, timeColWidth, headerHeight, 'FD');
  doc.text('TIME', margin + timeColWidth/2, startY + 6, { align: 'center' });
  
  // Day headers with light gray background
  days.forEach((day, index) => {
    const x = margin + timeColWidth + (index * dayCellWidth);
    doc.setFillColor(240, 240, 240);
    doc.rect(x, startY, dayCellWidth, headerHeight, 'FD');
    doc.text(day.toUpperCase(), x + dayCellWidth/2, startY + 6, { align: 'center' });
  });
  
  // First, draw the grid lines
  doc.setFont('helvetica', 'normal');
  
  timeSlots.forEach((slot, slotIndex) => {
    const y = startY + headerHeight + (slotIndex * cellHeight);
    
    // Time cell with light gray background for time column
    doc.setFillColor(245, 245, 245);
    doc.rect(margin, y, timeColWidth, cellHeight, 'FD');
    doc.setFontSize(6);
    doc.setFont('helvetica', 'normal');
    doc.text(slot, margin + timeColWidth/2, y + 6, { align: 'center' });
    
    // Empty day cells (just draw borders)
    days.forEach((day, dayIndex) => {
      const x = margin + timeColWidth + (dayIndex * dayCellWidth);
      doc.setFillColor(255, 255, 255);
      doc.rect(x, y, dayCellWidth, cellHeight, 'D');
    });
  });
  
  // Then, draw schedule blocks on top
  const drawnSchedules = new Set<string>();
  
  console.log('Drawing schedules:', schedules.length);
  console.log('Time slots:', timeSlots.length);
  
  schedules.forEach((schedule, idx) => {
    // Skip if already drawn
    if (drawnSchedules.has(schedule.id)) return;
    
    console.log(`Processing schedule ${idx}:`, {
      id: schedule.id,
      day: schedule.day,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      courseCode: schedule.courseCode
    });
    
    // Try to match the day - schedule.day might be in uppercase like "MONDAY"
    const dayIndex = days.findIndex(d => d.toUpperCase() === schedule.day.toUpperCase());
    if (dayIndex === -1) {
      console.log(`Day not found for schedule ${schedule.courseCode}: ${schedule.day}`);
      return;
    }
    
    // Find the time slot indices by comparing with schedule times
    let startSlotIndex = -1;
    let endSlotIndex = -1;
    
    // Convert schedule times to minutes for comparison
    const scheduleStartMinutes = parseInt(schedule.startTime.split(':')[0]) * 60 + 
                                parseInt(schedule.startTime.split(':')[1]);
    const scheduleEndMinutes = parseInt(schedule.endTime.split(':')[0]) * 60 + 
                              parseInt(schedule.endTime.split(':')[1]);
    
    timeSlots.forEach((slot, index) => {
      const { timeFrom } = parseTimeSlot(slot);
      const slotMinutes = parseInt(timeFrom.split(':')[0]) * 60 + 
                         parseInt(timeFrom.split(':')[1]);
      
      // Find start slot
      if (slotMinutes === scheduleStartMinutes) {
        startSlotIndex = index;
      }
      
      // Find end slot (first slot at or after end time)
      if (endSlotIndex === -1 && slotMinutes >= scheduleEndMinutes) {
        endSlotIndex = index;
      }
    });
    
    if (startSlotIndex === -1) {
      console.log(`Schedule ${schedule.courseCode} on ${schedule.day} not found in time slots. Start time: ${schedule.startTime}`);
      return;
    }
    
    const blockHeight = endSlotIndex === -1 ? 
      cellHeight : 
      (endSlotIndex - startSlotIndex) * cellHeight;
    
    const x = margin + timeColWidth + (dayIndex * dayCellWidth);
    const y = startY + headerHeight + (startSlotIndex * cellHeight);
    
    // Draw schedule block with colored background
    const modalityColors: Record<string, { fill: number[], text: number[] }> = {
      'FACE_TO_FACE': { fill: [220, 237, 255], text: [0, 0, 0] }, // Light blue
      'ONLINE': { fill: [220, 255, 220], text: [0, 0, 0] }, // Light green
      'HYBRID': { fill: [240, 220, 255], text: [0, 0, 0] }, // Light purple
      'BLENDED_FLEXIBLE': { fill: [255, 240, 220], text: [0, 0, 0] }, // Light orange
      'MODULAR': { fill: [255, 255, 220], text: [0, 0, 0] } // Light yellow
    };
    
    // Check both deliveryMode and modality fields
    const modalityValue = schedule.deliveryMode || (schedule as any).modality;
    const modality = modalityValue?.toUpperCase() || 'FACE_TO_FACE';
    const colors = modalityColors[modality] || modalityColors['FACE_TO_FACE'];
    
    doc.setFillColor(colors.fill[0], colors.fill[1], colors.fill[2]);
    doc.rect(x + 0.5, y + 0.5, dayCellWidth - 1, blockHeight - 1, 'F');
    
    // Add border
    doc.setDrawColor(150, 150, 150);
    doc.rect(x + 0.5, y + 0.5, dayCellWidth - 1, blockHeight - 1, 'D');
    
    // Add text content - MUCH BIGGER for room posting
    doc.setTextColor(colors.text[0], colors.text[1], colors.text[2]);
    
    // Calculate available space
    const padding = 2;
    const availableHeight = blockHeight - (2 * padding);
    const centerX = x + dayCellWidth/2;
    
    // For small blocks (1 time slot = 9px)
    if (blockHeight <= 9) {
      doc.setFontSize(7);
      doc.setFont('helvetica', 'bold');
      const courseCode = schedule.courseCode.length > 7 ? 
        schedule.courseCode.substring(0, 6) + '.' : schedule.courseCode;
      doc.text(courseCode, centerX, y + 6, { align: 'center' });
    }
    // For medium blocks (2 time slots = 18px)
    else if (blockHeight <= 18) {
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.text(schedule.courseCode, centerX, y + 6, { align: 'center' });
      
      if (schedule.room) {
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.text(schedule.room, centerX, y + 13, { align: 'center' });
      }
    }
    // For larger blocks (3+ time slots = 27px+)
    else {
      const lineSpacing = Math.min(6, availableHeight / 4);
      let currentY = y + padding + 6;
      
      // Course code - still prominent but fits better
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(schedule.courseCode, centerX, currentY, { align: 'center' });
      currentY += lineSpacing;
      
      // Room - clearly visible
      if (schedule.room) {
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text(schedule.room, centerX, currentY, { align: 'center' });
        currentY += lineSpacing;
      }
      
      // Time range
      if (currentY + lineSpacing <= y + blockHeight - padding) {
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        const timeRange = `${format24to12Hour(schedule.startTime).replace(/ (AM|PM)/, '')}-${format24to12Hour(schedule.endTime)}`;
        doc.text(timeRange, centerX, currentY, { align: 'center' });
        currentY += lineSpacing;
      }
      
      // Faculty - if space permits
      if (schedule.faculty && currentY + lineSpacing <= y + blockHeight - padding) {
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        const faculty = schedule.faculty.length > 15 ? 
          schedule.faculty.substring(0, 14) + '...' : schedule.faculty;
        doc.text(faculty, centerX, currentY, { align: 'center' });
      }
    }
    
    // Mark as drawn
    drawnSchedules.add(schedule.id);
  });
  
  // Reset text color
  doc.setTextColor(0, 0, 0);
}

function generateTimeSlots(): string[] {
  // Filter TIME_SLOTS for extended hours (7 AM to 9 PM)
  const slots = TIME_SLOTS.filter(slot => {
    const { timeFrom } = parseTimeSlot(slot);
    const hour = parseInt(timeFrom.split(':')[0]);
    return hour >= 7 && hour <= 21; // Extended to 9 PM
  });
  
  return slots;
}


function formatSemester(semester: string): string {
  const semesterMap: Record<string, string> = {
    'FIRST_SEMESTER': '1st Semester',
    'SECOND_SEMESTER': '2nd Semester',
    'SUMMER': 'Summer',
    'INTERSESSION': 'Intersession'
  };
  return semesterMap[semester] || semester;
}

function mapDayAbbreviation(day: string): string {
  const dayMap: Record<string, string> = {
    'monday': 'MO',
    'tuesday': 'TU',
    'wednesday': 'WE',
    'thursday': 'TH',
    'friday': 'FR',
    'saturday': 'SA',
    'sunday': 'SU'
  };
  return dayMap[day.toLowerCase()] || day;
}

function formatTimeRange(startTime: string, endTime: string): string {
  // Use format24to12Hour to convert times to 12-hour format
  const startLabel = format24to12Hour(startTime);
  const endLabel = format24to12Hour(endTime);
  
  return `${startLabel} - ${endLabel}`;
}

function addSignatureSection(doc: jsPDF, startY: number, preparedBy?: { name: string; title: string }, endorsedBy?: { name: string; title: string }) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const availableWidth = pageWidth - (2 * margin);
  
  // Calculate position - ensure it fits on the page
  const sectionHeight = 100;
  const bottomMargin = 20;
  let yPosition = startY;
  
  // If section would go off page, position it at bottom
  if (yPosition + sectionHeight > pageHeight - bottomMargin) {
    yPosition = pageHeight - bottomMargin - sectionHeight;
  }
  
  // Calculate column positions (2 columns)
  const columnWidth = availableWidth / 2;
  const col1X = margin;
  const col2X = margin + columnWidth;
  
  // Row 1 - Prepared by and Endorsed by (side by side)
  const row1LabelY = yPosition + 10;
  const row1LineY = yPosition + 35;
  const row1NameY = row1LineY + 5;
  const row1TitleY = row1NameY + 5;
  
  doc.setLineWidth(0.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  
  // Left column - Prepared by
  doc.text('Prepared by:', col1X + 20, row1LabelY);
  doc.line(col1X + 20, row1LineY, col1X + columnWidth - 20, row1LineY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  const preparedName = preparedBy?.name || 'JADE MILGRACE ENRIQUEZ';
  doc.text(preparedName, col1X + columnWidth/2, row1NameY, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const preparedTitle = preparedBy?.title || 'Administrative Assistant';
  doc.text(preparedTitle, col1X + columnWidth/2, row1TitleY, { align: 'center' });
  
  // Right column - Endorsed by
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Endorsed by:', col2X + 20, row1LabelY);
  doc.line(col2X + 20, row1LineY, col2X + columnWidth - 20, row1LineY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  const endorsedName = endorsedBy?.name || 'REINA T. PAYONGAYONG, MIT';
  doc.text(endorsedName, col2X + columnWidth/2, row1NameY, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const endorsedTitle = endorsedBy?.title || 'Dean';
  doc.text(endorsedTitle, col2X + columnWidth/2, row1TitleY, { align: 'center' });
  
  // Row 2 - Approved by (centered, spanning full width)
  const row2LabelY = row1TitleY + 20;
  const row2LineY = row2LabelY + 25;
  const row2NameY = row2LineY + 5;
  const row2TitleY = row2NameY + 5;
  
  // Center the approved by section
  const approvedByWidth = availableWidth * 0.6; // 60% of available width
  const approvedByX = margin + (availableWidth - approvedByWidth) / 2;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Approved by:', pageWidth / 2, row2LabelY, { align: 'center' });
  doc.line(approvedByX, row2LineY, approvedByX + approvedByWidth, row2LineY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('DR. AIDA S. RAMOS', pageWidth / 2, row2NameY, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('VP for Academic Affairs and Research', pageWidth / 2, row2TitleY, { align: 'center' });
  
  // Reset font size
  doc.setFontSize(10);
}