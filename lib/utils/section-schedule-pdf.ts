import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ScheduleView, ScheduleViewItem } from '@/lib/types/schedule';
import { SectionData } from '@/app/dashboard/sections/data/schema';
import { TIME_SLOTS, TIME_OPTIONS } from '@/lib/constants/time-slots';

interface SectionSchedulePDFData {
  section: SectionData;
  scheduleView: ScheduleView;
  institutionName?: string;
  departmentName?: string;
  programName?: string;
  leftLogo?: string;
  rightLogo?: string;
}

export async function generateSectionSchedulePDF(data: SectionSchedulePDFData) {
  const { section, scheduleView, institutionName, departmentName, programName, leftLogo, rightLogo } = data;
  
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

  // Helper function to convert image URL to base64
  const getImageBase64 = async (url: string): Promise<string> => {
    try {
      // Convert relative URL to absolute URL
      const absoluteUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
      const response = await fetch(absoluteUrl);
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error(`Failed to load image ${url}:`, error);
      return '';
    }
  };

  // Add logos
  const logoSize = 20;
  const logoY = 10;
  
  // Left logo
  if (leftLogo) {
    try {
      const leftLogoBase64 = await getImageBase64(leftLogo);
      if (leftLogoBase64) {
        doc.addImage(leftLogoBase64, 'PNG', margin, logoY, logoSize, logoSize);
      }
    } catch (error) {
      console.error('Failed to add left logo:', error);
    }
  }
  
  // Right logo
  if (rightLogo) {
    try {
      const rightLogoBase64 = await getImageBase64(rightLogo);
      if (rightLogoBase64) {
        doc.addImage(rightLogoBase64, 'PNG', pageWidth - margin - logoSize, logoY, logoSize, logoSize);
      }
    } catch (error) {
      console.error('Failed to add right logo:', error);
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

  // Add weekly schedule grid with more space
  addWeeklyScheduleGrid(doc, scheduleView.schedules, finalY + 25);

  return doc;
}

function addWeeklyScheduleGrid(doc: jsPDF, schedules: ScheduleViewItem[], startY: number) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const timeSlots = generateTimeSlots();
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const availableWidth = pageWidth - (2 * margin);
  
  // Calculate cell dimensions to fit the page
  const timeColWidth = 18;
  const dayCellWidth = (availableWidth - timeColWidth) / days.length;
  const cellHeight = 10;
  const headerHeight = 8;
  
  // Check if grid fits on current page, if not add new page
  const gridHeight = headerHeight + (timeSlots.length * cellHeight);
  if (startY + gridHeight > pageHeight - 20) {
    doc.addPage();
    startY = 20;
  }
  
  // Add title for weekly schedule
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('WEEKLY SCHEDULE GRID', pageWidth / 2, startY - 5, { align: 'center' });
  
  // Create grid header
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  
  // Time column header with light gray background
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, startY, timeColWidth, headerHeight, 'FD');
  doc.text('TIME', margin + timeColWidth/2, startY + 5, { align: 'center' });
  
  // Day headers with light gray background
  days.forEach((day, index) => {
    const x = margin + timeColWidth + (index * dayCellWidth);
    doc.setFillColor(240, 240, 240);
    doc.rect(x, startY, dayCellWidth, headerHeight, 'FD');
    doc.text(day.substring(0, 3).toUpperCase(), x + dayCellWidth/2, startY + 5, { align: 'center' });
  });
  
  // Create time slots and grid
  doc.setFont('helvetica', 'normal');
  
  timeSlots.forEach((slot, slotIndex) => {
    const y = startY + headerHeight + (slotIndex * cellHeight);
    
    // Time cell with light gray background for time column
    doc.setFillColor(245, 245, 245);
    doc.rect(margin, y, timeColWidth, cellHeight, 'FD');
    doc.setFontSize(6);
    doc.text(slot, margin + timeColWidth/2, y + 6, { align: 'center' });
    
    // Day cells
    days.forEach((day, dayIndex) => {
      const x = margin + timeColWidth + (dayIndex * dayCellWidth);
      
      // Find schedule for this time slot and day
      const schedule = findScheduleForSlot(schedules, day, slot);
      
      if (schedule) {
        // Add colored background for scheduled classes
        doc.setFillColor(220, 237, 255); // Light blue
        doc.rect(x, y, dayCellWidth, cellHeight, 'FD');
        
        // Add text
        doc.setFontSize(5);
        doc.setFont('helvetica', 'bold');
        
        // Truncate text if too long
        const courseCode = schedule.courseCode.length > 8 ? 
          schedule.courseCode.substring(0, 7) + '...' : schedule.courseCode;
        const room = schedule.room ? 
          (schedule.room.length > 10 ? schedule.room.substring(0, 9) + '...' : schedule.room) : '';
        
        doc.text(courseCode, x + dayCellWidth/2, y + 4, { align: 'center' });
        if (room) {
          doc.setFont('helvetica', 'normal');
          doc.text(room, x + dayCellWidth/2, y + 7, { align: 'center' });
        }
      } else {
        // Empty cell with white background
        doc.setFillColor(255, 255, 255);
        doc.rect(x, y, dayCellWidth, cellHeight, 'FD');
      }
    });
  });
}

function generateTimeSlots(): string[] {
  // Get time slots from TIME_OPTIONS to ensure consistent formatting
  const slots = TIME_OPTIONS
    .filter(opt => {
      const hour = parseInt(opt.value.split(':')[0]);
      return hour >= 7 && hour <= 18;
    })
    .map(opt => opt.label);
  
  return slots;
}

function findScheduleForSlot(schedules: ScheduleViewItem[], day: string, timeSlot: string): ScheduleViewItem | null {
  return schedules.find(schedule => {
    if (schedule.day.toLowerCase() !== day.toLowerCase()) return false;
    
    // Convert the formatted time slot back to 24-hour format for comparison
    const timeOption = TIME_OPTIONS.find(opt => opt.label === timeSlot);
    if (!timeOption) return false;
    
    const slotTime = timeOption.value.replace(':', '');
    const scheduleStart = schedule.startTime.replace(':', '');
    const scheduleEnd = schedule.endTime.replace(':', '');
    
    return slotTime >= scheduleStart && slotTime < scheduleEnd;
  }) || null;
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
  // Use TIME_OPTIONS to get the formatted time labels
  const startOption = TIME_OPTIONS.find(opt => opt.value === startTime);
  const endOption = TIME_OPTIONS.find(opt => opt.value === endTime);
  
  const startLabel = startOption ? startOption.label : formatTimeFallback(startTime);
  const endLabel = endOption ? endOption.label : formatTimeFallback(endTime);
  
  return `${startLabel} - ${endLabel}`;
}

// Fallback function if time not found in TIME_OPTIONS
function formatTimeFallback(time: string): string {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour.toString().padStart(2, '0')}:${minutes} ${ampm}`;
}