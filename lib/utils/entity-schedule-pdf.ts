import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import { ScheduleView, ScheduleViewItem } from '@/lib/types/schedule';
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

interface EntitySchedulePDFData {
  entityType: "SECTION" | "FACULTY" | "ROOM";
  entityData: any; // Section, Faculty, or Room data
  scheduleView: ScheduleView;
  institutionName?: string;
  departmentName?: string;
  programName?: string;
  leftLogo?: string;
  rightLogo?: string;
  gridRef?: React.RefObject<HTMLDivElement>;
}

export async function generateEntitySchedulePDF(data: EntitySchedulePDFData) {
  const { 
    entityType, 
    entityData, 
    scheduleView, 
    institutionName, 
    departmentName, 
    programName, 
    leftLogo, 
    rightLogo,
    gridRef 
  } = data;
  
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

  // Add institution header
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(institutionName || 'Dalubhasaang Politekniko ng Lungsod ng Baliwag', centerX, 14, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(departmentName || 'Department Name', centerX, 19, { align: 'center' });
  
  if (programName) {
    doc.setFontSize(9);
    doc.text(programName, centerX, 24, { align: 'center' });
  }
  
  // Add semester info
  doc.setFontSize(9);
  doc.text(scheduleView.semester || 'Current Semester', centerX, programName ? 29 : 24, { align: 'center' });

  // Add entity-specific header
  const headerY = programName ? 36 : 31;
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  
  switch (entityType) {
    case "SECTION":
      doc.text(`Section: ${scheduleView.entityName}`, centerX, headerY, { align: 'center' });
      break;
    case "FACULTY":
      doc.text(`Faculty Schedule`, centerX, headerY, { align: 'center' });
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(scheduleView.entityName, centerX, headerY + 6, { align: 'center' });
      if (entityData.designation) {
        doc.setFontSize(10);
        doc.text(entityData.designation, centerX, headerY + 11, { align: 'center' });
      }
      break;
    case "ROOM":
      doc.text(`Room Schedule`, centerX, headerY, { align: 'center' });
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Room ${scheduleView.entityName}`, centerX, headerY + 6, { align: 'center' });
      if (entityData.capacity) {
        doc.setFontSize(10);
        doc.text(`Capacity: ${entityData.capacity} students`, centerX, headerY + 11, { align: 'center' });
      }
      break;
  }

  // Calculate start position for table
  const tableStartY = headerY + (entityType === "SECTION" ? 10 : 20);

  // Group schedules by day for better organization
  const schedulesByDay = scheduleView.schedules.reduce((acc: Record<string, ScheduleViewItem[]>, schedule) => {
    if (!acc[schedule.day]) {
      acc[schedule.day] = [];
    }
    acc[schedule.day].push(schedule);
    return acc;
  }, {});

  // Sort days in order
  const dayOrder = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  const sortedDays = Object.keys(schedulesByDay).sort((a, b) => 
    dayOrder.indexOf(a) - dayOrder.indexOf(b)
  );

  // Prepare table data
  const tableData: any[] = [];
  
  sortedDays.forEach(day => {
    // Add day header
    tableData.push([{
      content: formatDay(day),
      colSpan: entityType === "ROOM" ? 6 : 5,
      styles: { 
        fillColor: [240, 240, 240], 
        fontStyle: 'bold',
        halign: 'center' 
      }
    }]);
    
    // Sort schedules by time
    const daySchedules = schedulesByDay[day].sort((a, b) => 
      a.startTime.localeCompare(b.startTime)
    );
    
    // Add schedule rows
    daySchedules.forEach(schedule => {
      const row = [
        `${format24to12Hour(schedule.startTime)} - ${format24to12Hour(schedule.endTime)}`,
        schedule.courseCode || 'N/A',
        schedule.courseName || 'N/A',
      ];
      
      switch (entityType) {
        case "SECTION":
          row.push(schedule.faculty || 'TBA');
          row.push(schedule.room || 'TBA');
          break;
        case "FACULTY":
          row.push(schedule.section || 'N/A');
          row.push(schedule.room || 'TBA');
          break;
        case "ROOM":
          row.push(schedule.section || 'N/A');
          row.push(schedule.faculty || 'TBA');
          row.push(String(schedule.units || 3));
          break;
      }
      
      tableData.push(row);
    });
  });

  // Define headers based on entity type
  let headers: string[] = [];
  switch (entityType) {
    case "SECTION":
      headers = ['Time', 'Course Code', 'Course Title', 'Faculty', 'Room'];
      break;
    case "FACULTY":
      headers = ['Time', 'Course Code', 'Course Title', 'Section', 'Room'];
      break;
    case "ROOM":
      headers = ['Time', 'Course Code', 'Course Title', 'Section', 'Faculty', 'Units'];
      break;
  }

  // Add table
  autoTable(doc, {
    head: [headers],
    body: tableData,
    startY: tableStartY,
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [50, 50, 50],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 35 }, // Time
      1: { cellWidth: 25 }, // Course Code
      2: { cellWidth: entityType === "ROOM" ? 50 : 60 }, // Course Title
      3: { cellWidth: entityType === "ROOM" ? 25 : 35 }, // Section/Faculty
      4: { cellWidth: entityType === "ROOM" ? 35 : 30 }, // Room/Faculty
      5: { cellWidth: 15 }, // Units (Room only)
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

  // Add footer
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  // Add summary
  doc.text(`Total Classes: ${scheduleView.schedules.length}`, margin, finalY);
  if (scheduleView.metadata?.totalHours) {
    doc.text(`Total Hours: ${scheduleView.metadata.totalHours.toFixed(1)}`, margin, finalY + 5);
  }
  
  // Add generation date
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  const generationDate = new Date().toLocaleString();
  doc.text(`Generated on: ${generationDate}`, margin, pageHeight - 10);
  
  // Add schedule grid if available
  if (gridRef?.current) {
    try {
      // Add new page for grid
      doc.addPage();
      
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
  
  return doc;
}

// Helper function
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

function formatSemester(semester: string): string {
  if (!semester) return 'Current Semester';
  return semester.replace(/_/g, ' ').toLowerCase()
    .replace(/\b\w/g, l => l.toUpperCase());
}