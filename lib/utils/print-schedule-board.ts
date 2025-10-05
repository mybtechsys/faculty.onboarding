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
  doc.setFontSize(20); // Bigger header font
  doc.setFont('helvetica', 'bold');
  const headerText = scheduleView.entityType === 'ROOM' 
    ? `ROOM ${scheduleView.entityName}` 
    : scheduleView.entityName;
  doc.text(headerText, centerX, margin + 7, { align: 'center' });
  
  doc.setFontSize(12); // Bigger subtitle
  doc.setFont('helvetica', 'normal');
  doc.text(title, centerX, margin + 13, { align: 'center' });
  
  // Reset text color
  doc.setTextColor(0, 0, 0);
  
  // Subtitle info below header
  doc.setFontSize(11); // Increased from 9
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
  
  // Grid dimensions - adjusted for 7 days with much larger time column
  const gridStartY = margin + 30; // Reduced header space
  const timeColWidth = 30; // Much bigger time column for better readability
  // Use 85% of available width to accommodate much larger time column
  const maxGridWidth = usableWidth * 0.85; // Further reduced to give more space to time
  const remainingWidth = maxGridWidth - timeColWidth;
  const dayColWidth = Math.floor(remainingWidth / days.length * 100) / 100; // Round down to 2 decimals
  const actualGridWidth = timeColWidth + (dayColWidth * days.length); // Actual width used
  const headerHeight = 12; // Increased header height for more padding
  const availableGridHeight = usableHeight - 34; // Adjusted for larger header
  const rowHeight = (availableGridHeight - headerHeight) / timeSlots.length;
  
  // Calculate horizontal centering offset
  const gridStartX = margin + (usableWidth - actualGridWidth) / 2; // Center the grid horizontally
  
  // Draw header with days - use actual grid width and centered position
  doc.setFillColor(240, 240, 240);
  doc.rect(gridStartX, gridStartY, actualGridWidth, headerHeight, 'F');
  doc.setDrawColor(180, 180, 180);
  doc.rect(gridStartX, gridStartY, actualGridWidth, headerHeight, 'S');
  
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14); // Much bigger for TIME header
  doc.setFont('helvetica', 'bold');
  
  // Time header - centered vertically in the taller header
  doc.text('TIME', gridStartX + timeColWidth/2, gridStartY + 7.5, { align: 'center' });
  
  // Day headers - use 3-letter abbreviations
  doc.setFontSize(12); // Bigger font for day headers too
  days.forEach((day, index) => {
    const x = gridStartX + timeColWidth + (index * dayColWidth) + dayColWidth/2;
    const dayName = formatDay(day).substring(0, 3).toUpperCase(); // MON, TUE, WED, etc.
    doc.text(dayName, x, gridStartY + 7.5, { align: 'center' });
  });
  
  let currentY = gridStartY + headerHeight;
  
  // Draw time slots and schedule data
  timeSlots.forEach((timeSlot, timeIndex) => {
    // Check if this is 2:00 PM or 2:30 PM slot
    const is2PM = timeSlot === '14:00';
    const is230PM = timeSlot === '14:30';
    
    // Alternate row colors for better readability
    if (timeIndex % 2 === 0) {
      doc.setFillColor(250, 250, 250);
      doc.rect(gridStartX, currentY, actualGridWidth, rowHeight, 'F');
    }
    
    // Draw grid lines - skip for 2:30 PM to merge with 2:00 PM
    doc.setDrawColor(200, 200, 200);
    if (!is230PM) {
      doc.rect(gridStartX, currentY, timeColWidth, rowHeight, 'S');
    } else {
      // Draw only vertical lines for 2:30 PM, no horizontal separator
      doc.line(gridStartX, currentY, gridStartX, currentY + rowHeight);
      doc.line(gridStartX + timeColWidth, currentY, gridStartX + timeColWidth, currentY + rowHeight);
    }
    
    // Time label - normal for all slots including 2:00 PM and 2:30 PM
    doc.setFontSize(14); // Even bigger for maximum visibility
    doc.setFont('helvetica', 'bold'); // Made bold for better readability
    const timeText = format24to12Hour(timeSlot).replace(' ', '');
    doc.text(timeText, gridStartX + timeColWidth/2, currentY + (rowHeight/2) + 1, { align: 'center' });
    
    // Check each day for schedules at this time
    days.forEach((day, dayIndex) => {
      const x = gridStartX + timeColWidth + (dayIndex * dayColWidth);
      // Make sure we don't exceed the grid width
      const cellWidth = (dayIndex === days.length - 1) 
        ? actualGridWidth - (x - gridStartX) // Last column takes remaining space
        : dayColWidth;
      
      // Draw the cell border first with default gray color
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.25);
      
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
        
        // Check if this is a continuation of the schedule (not the start)
        const isContinuation = schedule.startTime !== timeSlot;
        
        // Check if this is an overload schedule
        const isOverload = schedule.isOverload || false;

        // Choose color based on overload status first, then modality
        // Match colors from schedule-table-grid.tsx for consistency
        if (isOverload) {
          doc.setFillColor(254, 226, 226); // bg-red-100 for overload schedules
        } else {
          // Choose color based on modality for regular schedules
          const modality = schedule.modality || 'FACE_TO_FACE';
          switch(modality) {
            case 'ONLINE':
              doc.setFillColor(220, 252, 231); // bg-green-100 for online
              break;
            case 'HYBRID':
              doc.setFillColor(204, 251, 241); // bg-teal-100 for hybrid
              break;
            case 'BLENDED_FLEXIBLE':
              doc.setFillColor(250, 232, 255); // bg-fuchsia-100 for blended/flexible
              break;
            case 'MODULAR':
              doc.setFillColor(254, 249, 195); // bg-yellow-100 for modular
              break;
            default:
              doc.setFillColor(219, 234, 254); // bg-blue-100 for face-to-face (default)
          }
        }
        
        // Fill cell with color (this will cover the gray border we drew earlier)
        doc.rect(x, currentY, cellWidth, rowHeight, 'F');
        
        // For overload schedules only, redraw the border with red
        if (isOverload) {
          doc.setDrawColor(220, 38, 38); // Red border for overload
          doc.setLineWidth(0.5); // Thicker border for overload
          
          if (!isContinuation) {
            // For start cell, draw all borders
            doc.rect(x, currentY, cellWidth, rowHeight, 'S');
          } else {
            // For continuation cells, skip the top border to create seamless block
            // Draw left, right, and bottom borders only
            doc.line(x, currentY, x, currentY + rowHeight); // Left
            doc.line(x + cellWidth, currentY, x + cellWidth, currentY + rowHeight); // Right
            doc.line(x, currentY + rowHeight, x + cellWidth, currentY + rowHeight); // Bottom
          }
          
          // Reset after drawing overload border
          doc.setLineWidth(0.25);
          doc.setDrawColor(200, 200, 200);
        } else if (!isContinuation) {
          // For regular schedules, only redraw if it's the start cell (to ensure border is on top of fill)
          doc.setDrawColor(200, 200, 200);
          doc.rect(x, currentY, cellWidth, rowHeight, 'S');
        } else {
          // For continuation cells of regular schedules, redraw borders without top
          doc.setDrawColor(200, 200, 200);
          doc.line(x, currentY, x, currentY + rowHeight); // Left
          doc.line(x + cellWidth, currentY, x + cellWidth, currentY + rowHeight); // Right
          doc.line(x, currentY + rowHeight, x + cellWidth, currentY + rowHeight); // Bottom
        }
      }
    });
    
    currentY += rowHeight;
  });
  
  // Second pass: Draw text on top of the colored cells
  currentY = gridStartY + headerHeight;
  timeSlots.forEach((timeSlot, timeIndex) => {
    days.forEach((day, dayIndex) => {
      const x = gridStartX + timeColWidth + (dayIndex * dayColWidth);
      // Recalculate cellWidth for this pass
      const cellWidth = (dayIndex === days.length - 1) 
        ? actualGridWidth - (x - gridStartX) // Last column takes remaining space
        : dayColWidth;
      
      // Find schedules that START at this time slot
      const startingSchedule = scheduleView.schedules.find(s => {
        return s.day === day && s.startTime === timeSlot;
      });
      
      if (startingSchedule) {
        // Calculate the total height of the schedule block
        const duration = (timeToMinutes(startingSchedule.endTime) - timeToMinutes(startingSchedule.startTime)) / 30;
        const totalHeight = rowHeight * duration;
        
        // Center text vertically in the entire schedule block
        const centerY = currentY + (totalHeight / 2);
        
        // Check if this is an overload schedule
        const isOverload = startingSchedule.isOverload || false;
        
        // Set text color for good contrast
        doc.setTextColor(0, 0, 0); // Black text on light backgrounds
        
        // Add overload indicator if needed
        if (isOverload) {
          // Draw OL badge in top-right corner
          doc.setFillColor(255, 140, 0); // Orange background
          doc.setDrawColor(255, 140, 0);
          const badgeX = x + cellWidth - 10;
          const badgeY = currentY + 3;
          doc.roundedRect(badgeX, badgeY, 8, 5, 1, 1, 'F');
          
          doc.setTextColor(255, 255, 255); // White text
          doc.setFontSize(6);
          doc.setFont('helvetica', 'bold');
          doc.text('OL', badgeX + 4, badgeY + 3.5, { align: 'center' });
          
          // Reset text color for main text
          doc.setTextColor(0, 0, 0);
        }
        
        // Add schedule text - properly spaced for readability
        doc.setFontSize(10); // Slightly smaller for better fit
        doc.setFont('helvetica', 'bold');
        
        // Course code - split if too long
        const courseText = startingSchedule.courseCode || 'N/A';
        const maxCharsPerLine = 12; // Maximum characters that fit comfortably
        
        if (courseText.length > maxCharsPerLine) {
          // Split long course codes into two lines
          const splitPoint = courseText.lastIndexOf('-', maxCharsPerLine);
          if (splitPoint > 0) {
            // Split at last hyphen before max chars
            const line1 = courseText.substring(0, splitPoint);
            const line2 = courseText.substring(splitPoint + 1);
            doc.text(line1, x + cellWidth/2, centerY - 8, { align: 'center' });
            doc.text(line2, x + cellWidth/2, centerY - 3, { align: 'center' });
          } else {
            // No hyphen, just truncate or wrap
            const line1 = courseText.substring(0, maxCharsPerLine);
            const line2 = courseText.substring(maxCharsPerLine);
            doc.text(line1, x + cellWidth/2, centerY - 8, { align: 'center' });
            if (line2) {
              doc.setFontSize(9); // Smaller for second line
              doc.text(line2, x + cellWidth/2, centerY - 3, { align: 'center' });
            }
          }
        } else {
          // Short enough to fit on one line
          doc.text(courseText, x + cellWidth/2, centerY - 5, { align: 'center' });
        }
        
        // Section - in the middle
        doc.setFontSize(8); // Smaller
        doc.setFont('helvetica', 'normal');
        const sectionText = startingSchedule.section || '';
        if (sectionText) {
          doc.text(sectionText, x + cellWidth/2, centerY + 2, { align: 'center' });
        }
        
        // Time range - at bottom
        doc.setFontSize(7); // Smaller
        const startTimeStr = format24to12Hour(startingSchedule.startTime).replace(' ', '');
        const endTimeStr = format24to12Hour(startingSchedule.endTime).replace(' ', '');
        const timeText = `${startTimeStr}-${endTimeStr}`;
        doc.text(timeText, x + cellWidth/2, centerY + 7, { align: 'center' });
      }
    });
    
    currentY += rowHeight;
  });
  
  // Minimal footer
  doc.setFontSize(10); // Bigger footer text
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