import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ScheduleView, ScheduleViewItem } from '@/lib/types/schedule';
import { format24to12Hour } from './time-format';

interface RoomSchedulePDFOptions {
  scheduleView: ScheduleView;
  roomData: any;
  institutionName?: string;
  buildingName?: string;
  semester?: string;
  academicYear?: string;
  format?: 'table' | 'weekly-grid';
  preparedBy?: {
    name: string;
    title: string;
  };
  endorsedBy?: {
    name: string;
    title: string;
  };
}

// Helper to format day names
function formatDay(day: string): string {
  const dayMap: Record<string, string> = {
    'MONDAY': 'Monday',
    'TUESDAY': 'Tuesday',
    'WEDNESDAY': 'Wednesday',
    'THURSDAY': 'Thursday',
    'FRIDAY': 'Friday',
    'SATURDAY': 'Saturday',
    'SUNDAY': 'Sunday'
  };
  return dayMap[day] || day;
}

export async function generateRoomSchedulePDF(options: RoomSchedulePDFOptions) {
  const { 
    scheduleView, 
    roomData, 
    institutionName = 'Dalubhasaang Politekniko ng Lungsod ng Baliwag',
    buildingName,
    semester = scheduleView.semester,
    academicYear = new Date().getFullYear().toString(),
    format = 'weekly-grid',
    preparedBy,
    endorsedBy
  } = options;
  
  console.log("📄 Starting room schedule PDF generation", {
    operation: "ROOM_SCHEDULE_PDF_GENERATION",
    roomNumber: roomData?.roomNumber,
    roomId: roomData?.id,
    buildingName,
    format,
    semester,
    academicYear,
    scheduleCount: scheduleView.schedules.length,
    institutionName,
    hasSignatures: !!(preparedBy || endorsedBy),
    timestamp: new Date().toISOString()
  });
  
  // Create PDF in landscape - optimize for actual printing
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 210mm
  // Use realistic margins that work with printers and look good
  const margin = 5; // 5mm margins - small but printable
  const usableWidth = pageWidth - (2 * margin);
  const usableHeight = pageHeight - (2 * margin);
  const centerX = pageWidth / 2;

  // Add detailed institution header (same as section format)
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(institutionName, centerX, 14, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(roomData?.institutePrimary?.name || 'INSTITUTE OF ARTS AND SCIENCES', centerX, 19, { align: 'center' });
  
  doc.setFontSize(9);
  doc.text('ROOM SCHEDULE', centerX, 24, { align: 'center' });
  
  // Add semester info
  doc.setFontSize(9);
  const semesterText = `${semester} A.Y. ${academicYear}`;
  doc.text(semesterText, centerX, 29, { align: 'center' });

  // Add room name in larger font
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`ROOM ${scheduleView.entityName}`, centerX, 36, { align: 'center' });

  // Add date
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Date: ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, pageWidth - margin, 42, { align: 'right' });

  const contentStartY = 48; // After detailed header
  
  // Always create table format first
  generateTableFormat(doc, scheduleView, contentStartY, margin, usableWidth);

  // Add boxed summary after the table
  const finalY = (doc as any).lastAutoTable?.finalY + 10 || contentStartY + 50;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setFillColor(245, 245, 245);
  doc.rect(margin, finalY, pageWidth - (2 * margin), 12, 'FD');
  doc.setTextColor(0, 0, 0);
  doc.text(`Total Classes: ${scheduleView.schedules.length}`, margin + 20, finalY + 7);
  doc.text(`Total Hours: ${(scheduleView.metadata?.totalHours || 0).toFixed(1)}`, pageWidth - margin - 80, finalY + 7);

  // Add signature section at fixed position at bottom of page - two rows
  if (preparedBy || endorsedBy) {
    const signatureY = pageHeight - 100; // Moved higher up to prevent cutoff
    const columnWidth = 60; // Signature line width
    
    // Top row - Prepared by (left) and Endorsed by (right)
    const col1X = margin; // Far left
    const col2X = pageWidth - margin - columnWidth; // Far right
    
    // Bottom row - Approved by (centered)
    const col3X = (pageWidth / 2) - (columnWidth / 2); // Center
    
    // Row 1 positions
    const row1LabelY = signatureY;
    const row1LineY = signatureY + 20; // Space for signature
    const row1NameY = row1LineY + 5; // Name below the line
    const row1TitleY = row1NameY + 4; // Title below name
    
    // Row 2 positions (Approved by)
    const row2Y = signatureY + 45; // Second row
    const row2LabelY = row2Y;
    const row2LineY = row2Y + 20; // Space for signature
    const row2NameY = row2LineY + 5;
    const row2TitleY = row2NameY + 4;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    
    // Row 1, Column 1 - Prepared by (left)
    doc.text('Prepared by:', col1X + columnWidth/2, row1LabelY, { align: 'center' });
    doc.setLineWidth(0.5);
    doc.line(col1X, row1LineY, col1X + columnWidth, row1LineY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    const preparedName = preparedBy?.name || 'JADE MILGRACE ENRIQUEZ';
    doc.text(preparedName, col1X + columnWidth/2, row1NameY, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const preparedTitle = preparedBy?.title || 'Administrative Assistant';
    doc.text(preparedTitle, col1X + columnWidth/2, row1TitleY, { align: 'center' });
    
    // Row 1, Column 2 - Endorsed by (right)
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Endorsed by:', col2X + columnWidth/2, row1LabelY, { align: 'center' });
    doc.line(col2X, row1LineY, col2X + columnWidth, row1LineY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    const endorsedName = endorsedBy?.name || 'REINA T. PAYONGAYONG, MIT';
    doc.text(endorsedName, col2X + columnWidth/2, row1NameY, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const endorsedTitle = endorsedBy?.title || 'Dean';
    doc.text(endorsedTitle, col2X + columnWidth/2, row1TitleY, { align: 'center' });
    
    // Row 2 - Approved by (centered)
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Approved by:', col3X + columnWidth/2, row2LabelY, { align: 'center' });
    doc.line(col3X, row2LineY, col3X + columnWidth, row2LineY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('DR. AIDA S. RAMOS', col3X + columnWidth/2, row2NameY, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('VP for Academic Affairs and Research', col3X + columnWidth/2, row2TitleY, { align: 'center' });
    
    // Reset line width
    doc.setLineWidth(0.1);
  }
  
  // Add weekly schedule grid on second page (like section PDF)
  doc.addPage();
  addWeeklyScheduleGrid(doc, scheduleView.schedules, 20);
  
  // Minimal footer
  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  const footerY = pageHeight - margin - 2;
  doc.text(`${scheduleView.schedules.length} classes • ${scheduleView.metadata?.totalHours || 0} hours • Generated: ${new Date().toLocaleDateString()}`, centerX, footerY, { align: 'center' });
  
  console.log("✅ Room schedule PDF generation completed", {
    operation: "ROOM_SCHEDULE_PDF_GENERATION",
    roomNumber: roomData?.roomNumber,
    format,
    scheduleCount: scheduleView.schedules.length,
    totalPages: doc.internal.pages.length - 1,
    totalHours: scheduleView.metadata?.totalHours || 0,
    status: "SUCCESS"
  });
  
  return doc;
}

function generateWeeklyGrid(doc: jsPDF, scheduleView: ScheduleView, startY: number, margin: number, gridWidth: number, availableHeight: number) {
  // Define time slots (7 AM to 8 PM) - reduced for better fit
  const timeSlots = [];
  for (let hour = 7; hour <= 20; hour++) {
    timeSlots.push(`${hour}:00`);
    if (hour < 20) { // Skip 8:30 PM for space
      timeSlots.push(`${hour}:30`);
    }
  }
  
  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  
  // Optimize dimensions for readability
  const timeColWidth = 18; // Compact time column
  const dayColWidth = (gridWidth - timeColWidth) / days.length;
  const headerHeight = 8;
  const rowHeight = (availableHeight - headerHeight) / timeSlots.length;
  
  // Group schedules by day and time
  const scheduleGrid: Record<string, Record<string, ScheduleViewItem[]>> = {};
  days.forEach(day => {
    scheduleGrid[day] = {};
  });
  
  scheduleView.schedules.forEach(schedule => {
    if (!scheduleGrid[schedule.day]) {
      scheduleGrid[schedule.day] = {};
    }
    const timeKey = schedule.startTime;
    if (!scheduleGrid[schedule.day][timeKey]) {
      scheduleGrid[schedule.day][timeKey] = [];
    }
    scheduleGrid[schedule.day][timeKey].push(schedule);
  });
  
  // Draw header with border
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, startY, gridWidth, headerHeight, 'F');
  doc.setDrawColor(180, 180, 180);
  doc.rect(margin, startY, gridWidth, headerHeight, 'S');
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  
  // Time header
  doc.text('TIME', margin + timeColWidth/2, startY + 5, { align: 'center' });
  
  // Day headers
  days.forEach((day, index) => {
    const x = margin + timeColWidth + (index * dayColWidth) + dayColWidth/2;
    doc.text(formatDay(day).toUpperCase(), x, startY + 5, { align: 'center' });
  });
  
  let currentY = startY + headerHeight;
  
  // Draw time slots and schedule data
  timeSlots.forEach((timeSlot, timeIndex) => {
    // Alternate row colors
    if (timeIndex % 2 === 0) {
      doc.setFillColor(250, 250, 250);
      doc.rect(margin, currentY, gridWidth, rowHeight, 'F');
    }
    
    // Draw grid lines
    doc.setDrawColor(200, 200, 200);
    doc.rect(margin, currentY, timeColWidth, rowHeight, 'S');
    
    // Time label
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(format24to12Hour(timeSlot), margin + timeColWidth/2, currentY + (rowHeight/2) + 1, { align: 'center' });
    
    // Check each day for schedules at this time
    days.forEach((day, dayIndex) => {
      const x = margin + timeColWidth + (dayIndex * dayColWidth);
      doc.rect(x, currentY, dayColWidth, rowHeight, 'S');
      
      // Find schedules that span this time slot
      const daySchedules = scheduleView.schedules.filter(s => {
        if (s.day !== day) return false;
        const schedStart = timeToMinutes(s.startTime);
        const schedEnd = timeToMinutes(s.endTime);
        const slotTime = timeToMinutes(timeSlot);
        return slotTime >= schedStart && slotTime < schedEnd;
      });
      
      if (daySchedules.length > 0) {
        const schedule = daySchedules[0]; // Take first if multiple
        
        // Only draw at the start time of the schedule
        if (schedule.startTime === timeSlot) {
          // Calculate how many slots this schedule spans
          const duration = (timeToMinutes(schedule.endTime) - timeToMinutes(schedule.startTime)) / 30;
          const cellHeight = rowHeight * duration;
          
          // Fill cell with light color
          doc.setFillColor(173, 216, 230); // Light blue
          doc.rect(x, currentY, dayColWidth, cellHeight, 'F');
          doc.rect(x, currentY, dayColWidth, cellHeight, 'S'); // Redraw border
          
          // Add schedule text
          doc.setFontSize(7);
          doc.setFont('helvetica', 'bold');
          
          // Course code
          const courseText = schedule.courseCode || 'N/A';
          const lines = doc.splitTextToSize(courseText, dayColWidth - 2);
          doc.text(lines[0], x + dayColWidth/2, currentY + 3, { align: 'center' });
          
          // Section
          if (schedule.section && duration > 1) {
            doc.setFontSize(6);
            doc.setFont('helvetica', 'normal');
            doc.text(schedule.section, x + dayColWidth/2, currentY + 6, { align: 'center' });
          }
          
          // Faculty name (if space allows)
          if (schedule.faculty && duration > 2) {
            doc.setFontSize(6);
            const facultyLines = doc.splitTextToSize(schedule.faculty, dayColWidth - 2);
            doc.text(facultyLines[0], x + dayColWidth/2, currentY + 9, { align: 'center' });
          }
        }
      }
    });
    
    currentY += rowHeight;
  });
}

function generateTableFormat(doc: jsPDF, scheduleView: ScheduleView, startY: number, margin: number, usableWidth: number) {
  // Prepare schedule data for table (same format as section)
  const tableData = scheduleView.schedules.map(schedule => [
    schedule.courseCode || 'N/A',
    schedule.courseName || 'N/A',
    schedule.section || 'N/A',
    schedule.faculty || 'TBA',
    mapDayAbbreviation(schedule.day),
    `${format24to12Hour(schedule.startTime)} - ${format24to12Hour(schedule.endTime)}`,
    String(schedule.units || 3),
    String(schedule.units || 3) // Hours same as units for now
  ]);

  // Create main schedule table (same as section format)
  autoTable(doc, {
    startY: startY,
    head: [['CODE', 'COURSE', 'SECTION', 'FACULTY', 'DAY', 'TIME', 'UNITS', 'HOURS']],
    body: tableData,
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
      1: { halign: 'left', cellWidth: 40 },   // COURSE
      2: { halign: 'left', cellWidth: 30 },   // SECTION
      3: { halign: 'left', cellWidth: 30 },   // FACULTY
      4: { halign: 'center', cellWidth: 12 }, // DAY
      5: { halign: 'center', cellWidth: 25 }, // TIME
      6: { halign: 'center', cellWidth: 15 }, // UNITS
      7: { halign: 'center', cellWidth: 15 }  // HOURS
    },
  });
}

// Helper function to convert time string to minutes
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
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

function addWeeklyScheduleGrid(doc: jsPDF, schedules: any[], startY: number) {
  console.log("📊 Generating weekly schedule grid", {
    operation: "WEEKLY_GRID_GENERATION",
    scheduleCount: schedules.length,
    startY,
    timestamp: new Date().toISOString()
  });
  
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
  
  schedules.forEach((schedule, idx) => {
    // Skip if already drawn
    if (drawnSchedules.has(schedule.id)) return;
    
    // Try to match the day - schedule.day might be in uppercase like "MONDAY"
    const dayIndex = days.findIndex(d => d.toUpperCase() === schedule.day.toUpperCase());
    if (dayIndex === -1) {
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
    const modality = schedule.deliveryMode || schedule.modality || 'FACE_TO_FACE';
    const colors = modalityColors[modality.toUpperCase()] || modalityColors['FACE_TO_FACE'];
    
    // Draw colored background
    doc.setFillColor(...colors.fill);
    doc.rect(x + 1, y + 1, dayCellWidth - 2, blockHeight - 2, 'F');
    
    // Draw border
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.5);
    doc.rect(x + 1, y + 1, dayCellWidth - 2, blockHeight - 2, 'S');
    
    // Add text content if there's enough space
    if (blockHeight >= 15) {
      doc.setTextColor(...colors.text);
      doc.setFontSize(6);
      doc.setFont('helvetica', 'bold');
      
      const centerX = x + dayCellWidth / 2;
      const padding = 2;
      let currentY = y + padding + 5;
      const lineSpacing = 7;
      
      // Course code - always show if space permits
      if (schedule.courseCode && currentY <= y + blockHeight - padding) {
        const courseCode = schedule.courseCode.length > 10 ? 
          schedule.courseCode.substring(0, 9) + '...' : schedule.courseCode;
        doc.text(courseCode, centerX, currentY, { align: 'center' });
        currentY += lineSpacing;
      }
      
      // Time range - if space permits  
      if (currentY + lineSpacing <= y + blockHeight - padding) {
        doc.setFontSize(5);
        doc.setFont('helvetica', 'normal');
        const timeRange = `${format24to12Hour(schedule.startTime).replace(/ (AM|PM)/, '')}-${format24to12Hour(schedule.endTime)}`;
        doc.text(timeRange, centerX, currentY, { align: 'center' });
        currentY += lineSpacing;
      }
      
      // Section - if space permits
      if (schedule.section && currentY + lineSpacing <= y + blockHeight - padding) {
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        const section = schedule.section.length > 15 ? 
          schedule.section.substring(0, 14) + '...' : schedule.section;
        doc.text(section, centerX, currentY, { align: 'center' });
      }
    }
    
    // Mark as drawn
    drawnSchedules.add(schedule.id);
  });
  
  // Reset text color
  doc.setTextColor(0, 0, 0);
  
  console.log("✅ Weekly schedule grid generation completed", {
    operation: "WEEKLY_GRID_GENERATION",
    scheduleCount: schedules.length,
    drawnScheduleCount: drawnSchedules.size,
    timeSlotCount: timeSlots.length,
    status: "SUCCESS"
  });
}

function generateTimeSlots(): string[] {
  const slots = [];
  for (let hour = 7; hour <= 21; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} - ${
        minute === 30 ? (hour + 1).toString().padStart(2, '0') + ':00' : hour.toString().padStart(2, '0') + ':30'
      }`;
      slots.push(timeString);
    }
  }
  return slots;
}

function parseTimeSlot(timeSlot: string): { timeFrom: string; timeTo: string } {
  const [timeFrom, timeTo] = timeSlot.split(' - ');
  return { timeFrom, timeTo };
}