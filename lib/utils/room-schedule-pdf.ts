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
    format = 'weekly-grid'
  } = options;
  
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

  // Simplified header - bigger room number for visibility
  doc.setFillColor(0, 51, 102); // Dark blue
  doc.rect(margin, margin, usableWidth, 25, 'F');
  
  // Large room number - most important info
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text(`ROOM ${scheduleView.entityName}`, centerX, margin + 10, { align: 'center' });
  
  // Subtitle info
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  const subtitle = `${semester} ${academicYear}${buildingName ? ' • ' + buildingName : ''}${roomData?.capacity ? ' • Capacity: ' + roomData.capacity : ''}`;
  doc.text(subtitle, centerX, margin + 18, { align: 'center' });
  
  // Reset text color
  doc.setTextColor(0, 0, 0);

  const contentStartY = margin + 32; // After header
  
  if (format === 'weekly-grid') {
    // Create weekly grid format
    generateWeeklyGrid(doc, scheduleView, contentStartY, margin, usableWidth, usableHeight - 35);
  } else {
    // Create table format
    generateTableFormat(doc, scheduleView, contentStartY, margin, usableWidth);
  }

  // Minimal footer
  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  const footerY = pageHeight - margin - 2;
  doc.text(`${scheduleView.schedules.length} classes • ${scheduleView.metadata?.totalHours || 0} hours • Generated: ${new Date().toLocaleDateString()}`, centerX, footerY, { align: 'center' });
  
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
  // Group schedules by day
  const schedulesByDay = scheduleView.schedules.reduce((acc: Record<string, ScheduleViewItem[]>, schedule) => {
    if (!acc[schedule.day]) {
      acc[schedule.day] = [];
    }
    acc[schedule.day].push(schedule);
    return acc;
  }, {});

  const dayOrder = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  const sortedDays = Object.keys(schedulesByDay).sort((a, b) => 
    dayOrder.indexOf(a) - dayOrder.indexOf(b)
  );

  const tableData: any[] = [];
  
  sortedDays.forEach(day => {
    // Add day header
    tableData.push([{
      content: formatDay(day),
      colSpan: 6,
      styles: { 
        fillColor: [240, 240, 240], 
        fontStyle: 'bold',
        halign: 'center',
        fontSize: 12  // Larger for readability
      }
    }]);
    
    // Sort schedules by time
    const daySchedules = schedulesByDay[day].sort((a, b) => 
      a.startTime.localeCompare(b.startTime)
    );
    
    // Add schedule rows
    daySchedules.forEach(schedule => {
      tableData.push([
        `${format24to12Hour(schedule.startTime)} - ${format24to12Hour(schedule.endTime)}`,
        schedule.courseCode || 'N/A',
        schedule.courseName || 'N/A',
        schedule.section || 'N/A',
        schedule.faculty || 'TBA',
        String(schedule.units || 3)
      ]);
    });
  });

  // Add table with optimized width distribution
  autoTable(doc, {
    head: [['Time', 'Course Code', 'Course Title', 'Section', 'Faculty', 'Units']],
    body: tableData,
    startY: startY,
    margin: { top: margin, right: margin, bottom: margin, left: margin },
    tableWidth: usableWidth,
    tableLineWidth: 0.1,
    styles: {
      fontSize: 11,  // Larger base font
      cellPadding: 4,
    },
    headStyles: {
      fillColor: [50, 50, 50],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 12,  // Larger header font
    },
    columnStyles: {
      0: { cellWidth: usableWidth * 0.17 }, // Time - 17%
      1: { cellWidth: usableWidth * 0.13 }, // Course Code - 13%
      2: { cellWidth: usableWidth * 0.28 }, // Course Title - 28%
      3: { cellWidth: usableWidth * 0.13 }, // Section - 13%
      4: { cellWidth: usableWidth * 0.22 }, // Faculty - 22%
      5: { cellWidth: usableWidth * 0.07 }, // Units - 7%
    },
    didParseCell: function(data) {
      // Style day header rows
      if (data.cell.raw && typeof data.cell.raw === 'object' && 'colSpan' in data.cell.raw) {
        data.cell.styles.fillColor = [240, 240, 240];
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.halign = 'center';
      }
    },
  });
}

// Helper function to convert time string to minutes
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}