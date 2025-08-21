import jsPDF from 'jspdf';
import { ScheduleView } from '@/lib/types/schedule';
import { format24to12Hour } from './time-format';

interface PrintScheduleBoardOptions {
  scheduleView: ScheduleView;
  roomData: any; // Can be room or faculty data
  semester?: string;
  academicYear?: string;
}

export async function printScheduleBoard(options: PrintScheduleBoardOptions) {
  const { 
    scheduleView, 
    roomData, 
    semester = scheduleView.semester,
    academicYear = new Date().getFullYear().toString(),
  } = options;
  
  // Create PDF in landscape
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297mm for landscape A4
  const pageHeight = doc.internal.pageSize.getHeight(); // 210mm for landscape A4
  const margin = 5; // Minimal 5mm margins for maximum content space
  const usableWidth = pageWidth - (2 * margin); // 287mm usable width
  const usableHeight = pageHeight - (2 * margin); // 200mm usable height
  
  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  
  // Generate page 1: 7:00 AM - 2:00 PM
  generateGridPage(
    doc, 
    scheduleView, 
    roomData,
    '7:00', 
    '14:00',
    'Morning Schedule (7:00 AM - 2:00 PM)',
    margin,
    usableWidth,
    usableHeight,
    days,
    semester,
    academicYear
  );
  
  // Add second page
  doc.addPage();
  
  // Generate page 2: 2:00 PM - 9:00 PM
  generateGridPage(
    doc, 
    scheduleView, 
    roomData,
    '14:00', 
    '21:00',
    'Afternoon/Evening Schedule (2:00 PM - 9:00 PM)',
    margin,
    usableWidth,
    usableHeight,
    days,
    semester,
    academicYear
  );
  
  // Open print dialog
  doc.autoPrint();
  const pdfBlob = doc.output('blob');
  const pdfUrl = URL.createObjectURL(pdfBlob);
  const printWindow = window.open(pdfUrl);
  
  if (printWindow) {
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 100);
    };
  }
  
  return doc;
}

function generateGridPage(
  doc: jsPDF,
  scheduleView: ScheduleView,
  roomData: any,
  startTime: string,
  endTime: string,
  title: string,
  margin: number,
  usableWidth: number,
  usableHeight: number,
  days: string[],
  semester?: string,
  academicYear?: string
) {
  const centerX = usableWidth / 2 + margin;
  
  // Header with entity info - more compact
  doc.setFillColor(0, 51, 102); // Dark blue
  doc.rect(margin, margin, usableWidth, 18, 'F'); // Reduced header height
  
  // Entity name and title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16); // Slightly smaller
  doc.setFont('helvetica', 'bold');
  const headerText = scheduleView.entityType === 'ROOM' 
    ? `ROOM ${scheduleView.entityName}` 
    : scheduleView.entityName;
  doc.text(headerText, centerX, margin + 7, { align: 'center' });
  
  doc.setFontSize(10); // Smaller subtitle
  doc.setFont('helvetica', 'normal');
  doc.text(title, centerX, margin + 13, { align: 'center' });
  
  // Reset text color
  doc.setTextColor(0, 0, 0);
  
  // Subtitle info below header
  doc.setFontSize(9); // Smaller
  doc.setFont('helvetica', 'normal');
  let subtitle = `${semester} ${academicYear}`;
  if (scheduleView.entityType === 'ROOM' && roomData?.capacity) {
    subtitle += ` • Cap: ${roomData.capacity}`;
  } else if (scheduleView.entityType === 'FACULTY' && roomData?.department) {
    subtitle += ` • ${roomData.department}`;
  }
  doc.text(subtitle, centerX, margin + 23, { align: 'center' });
  
  // Generate time slots for this page
  const timeSlots = generateTimeSlots(startTime, endTime);
  
  // Grid dimensions - adjusted for 7 days with optimal column width
  const gridStartY = margin + 30; // Reduced header space
  const timeColWidth = 15; // Minimal time column
  // Use 92% of available width for optimal fit
  const maxGridWidth = usableWidth * 0.92; // Use 92% of available width
  const remainingWidth = maxGridWidth - timeColWidth;
  const dayColWidth = Math.floor(remainingWidth / days.length * 100) / 100; // Round down to 2 decimals
  const actualGridWidth = timeColWidth + (dayColWidth * days.length); // Actual width used
  const headerHeight = 8; // Smaller header
  const availableGridHeight = usableHeight - 30; // Subtract header space
  const rowHeight = (availableGridHeight - headerHeight) / timeSlots.length;
  
  // Draw header with days - use actual grid width
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, gridStartY, actualGridWidth, headerHeight, 'F');
  doc.setDrawColor(180, 180, 180);
  doc.rect(margin, gridStartY, actualGridWidth, headerHeight, 'S');
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  
  // Time header
  doc.text('TIME', margin + timeColWidth/2, gridStartY + 5, { align: 'center' });
  
  // Day headers - use 3-letter abbreviations
  doc.setFontSize(7);
  days.forEach((day, index) => {
    const x = margin + timeColWidth + (index * dayColWidth) + dayColWidth/2;
    const dayName = formatDay(day).substring(0, 3).toUpperCase(); // MON, TUE, WED, etc.
    doc.text(dayName, x, gridStartY + 5, { align: 'center' });
  });
  
  let currentY = gridStartY + headerHeight;
  
  // Draw time slots and schedule data
  timeSlots.forEach((timeSlot, timeIndex) => {
    // Check if this is 2:00 PM or 2:30 PM slot
    const is2PM = timeSlot === '14:00';
    const is230PM = timeSlot === '14:30';
    const isTransitionSlot = is2PM || is230PM;
    
    // Alternate row colors, but highlight transition slots
    if (isTransitionSlot) {
      doc.setFillColor(255, 239, 213); // Light orange/peach for transition
      doc.rect(margin, currentY, actualGridWidth, rowHeight, 'F');
    } else if (timeIndex % 2 === 0) {
      doc.setFillColor(250, 250, 250);
      doc.rect(margin, currentY, actualGridWidth, rowHeight, 'F');
    }
    
    // Draw grid lines - skip for 2:30 PM to merge with 2:00 PM
    doc.setDrawColor(200, 200, 200);
    if (!is230PM) {
      doc.rect(margin, currentY, timeColWidth, rowHeight, 'S');
    } else {
      // Draw only vertical lines for 2:30 PM, no horizontal separator
      doc.line(margin, currentY, margin, currentY + rowHeight);
      doc.line(margin + timeColWidth, currentY, margin + timeColWidth, currentY + rowHeight);
    }
    
    // Time label - normal for all slots including 2:00 PM and 2:30 PM
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    const timeText = format24to12Hour(timeSlot).replace(' ', '');
    doc.text(timeText, margin + timeColWidth/2, currentY + (rowHeight/2) + 1, { align: 'center' });
    
    // Check each day for schedules at this time
    days.forEach((day, dayIndex) => {
      const x = margin + timeColWidth + (dayIndex * dayColWidth);
      // Make sure we don't exceed the grid width
      const cellWidth = (dayIndex === days.length - 1) 
        ? actualGridWidth - (x - margin) // Last column takes remaining space
        : dayColWidth;
      
      // For 2:30 PM slot, only draw vertical lines, no horizontal top line
      if (is230PM) {
        doc.line(x, currentY, x, currentY + rowHeight); // Left vertical
        doc.line(x + cellWidth, currentY, x + cellWidth, currentY + rowHeight); // Right vertical
        doc.line(x, currentY + rowHeight, x + cellWidth, currentY + rowHeight); // Bottom horizontal
      } else {
        doc.rect(x, currentY, cellWidth, rowHeight, 'S');
      }
      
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
          const duration = Math.min(
            (timeToMinutes(schedule.endTime) - timeToMinutes(schedule.startTime)) / 30,
            timeSlots.length - timeIndex // Don't exceed page boundary
          );
          const cellHeight = rowHeight * duration;
          
          // Check if this schedule starts at 2:00 PM and spans to 2:30 PM or beyond
          const startsAt2PM = schedule.startTime === '14:00';
          const spans230PM = startsAt2PM && timeToMinutes(schedule.endTime) > timeToMinutes('14:30');
          
          // Fill cell with light color
          doc.setFillColor(173, 216, 230); // Light blue
          doc.rect(x, currentY, cellWidth, cellHeight, 'F');
          doc.rect(x, currentY, cellWidth, cellHeight, 'S'); // Redraw border
          
          // Add schedule text - ultra compact for 7-day layout
          doc.setFontSize(6); // Very small font
          doc.setFont('helvetica', 'bold');
          
          // For schedules spanning 2:00-2:30 PM, center text across the merged area
          let textYPosition = currentY + 2.5;
          if (startsAt2PM && spans230PM) {
            // Center vertically in the merged cell area
            textYPosition = currentY + rowHeight; // Position in middle of merged area
          }
          
          // Course code - abbreviated if needed
          const courseText = schedule.courseCode || 'N/A';
          const courseAbbrev = courseText.length > 10 ? courseText.substring(0, 10) : courseText;
          doc.text(courseAbbrev, x + cellWidth/2, textYPosition, { align: 'center' });
          
          // Section - only if space allows
          if (duration > 1.5) {
            doc.setFontSize(5); // Tiny font
            doc.setFont('helvetica', 'normal');
            const sectionText = schedule.section ? schedule.section.substring(0, 6) : '';
            if (sectionText) {
              const sectionY = startsAt2PM && spans230PM ? textYPosition + 3 : currentY + 5.5;
              doc.text(sectionText, x + cellWidth/2, sectionY, { align: 'center' });
            }
          }
          
          // Faculty name - only initials or very short
          if (duration > 2.5 && schedule.faculty) {
            doc.setFontSize(5); // Tiny font
            // Get initials or first 8 chars of last name
            const parts = schedule.faculty.split(' ');
            const facultyText = parts.length > 1 
              ? parts.map(p => p[0]).join('.') + '.' // Initials like "J.S."
              : parts[0].substring(0, 8);
            const facultyY = startsAt2PM && spans230PM ? textYPosition + 6 : currentY + 8.5;
            doc.text(facultyText, x + cellWidth/2, facultyY, { align: 'center' });
          }
        }
      }
    });
    
    currentY += rowHeight;
  });
  
  // Minimal footer
  doc.setFontSize(6);
  doc.setTextColor(150, 150, 150);
  const footerY = margin + usableHeight - 1;
  doc.text(`${new Date().toLocaleDateString()}`, centerX, footerY, { align: 'center' });
}

// Helper to generate time slots for a range
function generateTimeSlots(startTime: string, endTime: string): string[] {
  const slots = [];
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  
  for (let minutes = start; minutes < end; minutes += 30) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    slots.push(`${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`);
  }
  
  return slots;
}

// Helper function to convert time string to minutes
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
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
  return dayMap[day.toUpperCase()] || day;
}