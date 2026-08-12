import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FacultyLoadData, FacultyLoadScheduleSummary } from '@/lib/types/entities';
import { format24to12Hour } from './time-format';

interface FacultySchedulePDFOptions {
  faculty: FacultyLoadData;
  exportType: 'regular' | 'full';
  institutionName?: string;
  departmentName?: string;
  academicYear?: string;
  semester?: string;
  leftLogo?: string;
  rightLogo?: string;
}

export async function generateFacultySchedulePDF(options: FacultySchedulePDFOptions) {
  const { 
    faculty, 
    exportType, 
    institutionName, 
    departmentName, 
    academicYear,
    semester,
    leftLogo, 
    rightLogo 
  } = options;
  
  // Create new PDF document
  const doc = new jsPDF({
    orientation: 'landscape',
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

  // Add header
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(institutionName || 'Institution Name', centerX, 15, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(departmentName || 'Department Name', centerX, 21, { align: 'center' });
  
  // Add title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  const title = exportType === 'regular' ? 'REGULAR FACULTY LOAD' : 'FULL FACULTY LOAD (INCLUDING OVERLOAD)';
  doc.text(title, centerX, 30, { align: 'center' });
  
  // Add faculty info
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Faculty: ${faculty.facultyName?.toUpperCase() || 'N/A'}`, margin, 40);
  doc.text(`Faculty Type: ${formatFacultyType(faculty.facultyType)}`, margin, 46);
  doc.text(`Academic Year: ${academicYear || 'N/A'}`, margin, 52);
  doc.text(`Semester: ${formatSemester(semester || '')}`, margin, 58);
  
  // Add load summary on the right
  const rightX = pageWidth - margin - 80;
  doc.setFont('helvetica', 'bold');
  doc.text('Load Summary:', rightX, 40);
  doc.setFont('helvetica', 'normal');
  const loadTypeText = faculty.facultyType === 'PART_TIME' ? '(Part-time limit: 12)' : '(Full-time limit: 24)';
  doc.text(`Regular Load: ${faculty.currentLoadUnits} / ${faculty.maxRegularUnits} units`, rightX, 46);
  doc.setFontSize(9);
  doc.text(loadTypeText, rightX, 51);
  doc.setFontSize(11);
  
  if (faculty.isOverloaded && exportType === 'full') {
    doc.setTextColor(255, 0, 0);
    doc.text(`Overload: ${faculty.overloadUnits} units`, rightX, 58);
    doc.setTextColor(0, 0, 0);
  }
  
  // Determine which schedules to show
  // Summaries, not Schedule entities - the load endpoint returns flat rows so Jackson cannot walk
  // the Schedule -> Faculty -> Schedule cycle that used to make every call to it return 500.
  let schedulesToShow: FacultyLoadScheduleSummary[] = [];
  if (exportType === 'regular') {
    schedulesToShow = faculty.regularSchedules;
  } else {
    schedulesToShow = [...faculty.regularSchedules, ...faculty.overloadSchedules];
  }
  
  // Sort schedules by day and time
  schedulesToShow.sort((a, b) => {
    const dayOrder = getDayOrder(a.day) - getDayOrder(b.day);
    if (dayOrder !== 0) return dayOrder;
    return a.timeFrom.localeCompare(b.timeFrom);
  });
  
  // Prepare table data
  const tableData = schedulesToShow.map((schedule, index) => {
    const isOverload = faculty.overloadSchedules.includes(schedule);
    return [
      index + 1,
      schedule.code || 'N/A',
      schedule.courseName || 'N/A',
      schedule.units || 0,
      `${schedule.lec || 0}/${schedule.lab || 0}/${schedule.prep || 0}`,
      formatDay(schedule.day),
      `${format24to12Hour(schedule.timeFrom)} - ${format24to12Hour(schedule.timeTo)}`,
      schedule.roomName || 'TBA',
      schedule.sectionId || 'N/A',
      isOverload && exportType === 'full' ? 'OVERLOAD' : 'REGULAR'
    ];
  });
  
  // Add schedule table
  const startY = 70;
  autoTable(doc, {
    head: [['#', 'Course Code', 'Course Name', 'Units', 'Lec/Lab/Prep', 'Day', 'Time', 'Room', 'Section', 'Type']],
    body: tableData,
    startY: startY,
    styles: {
      fontSize: 9,
      cellPadding: 2,
    },
    headStyles: {
      fillColor: [50, 50, 50],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 25 },
      2: { cellWidth: 50 },
      3: { cellWidth: 15 },
      4: { cellWidth: 25 },
      5: { cellWidth: 20 },
      6: { cellWidth: 35 },
      7: { cellWidth: 25 },
      8: { cellWidth: 25 },
      9: { cellWidth: 20 },
    },
    didDrawCell: (data) => {
      // Highlight overload rows
      if (data.row.index !== undefined && data.row.index >= 0 && data.column.index === 9) {
        const cellValue = data.cell.raw as string;
        if (cellValue === 'OVERLOAD') {
          doc.setTextColor(255, 0, 0);
          doc.setFontSize(8);
          doc.setFont('helvetica', 'bold');
          doc.text(cellValue, data.cell.x + 2, data.cell.y + data.cell.height / 2 + 1);
        }
      }
    },
  });
  
  // Add footer
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  
  // Add totals
  doc.setFont('helvetica', 'bold');
  doc.text('Total Units:', margin, finalY);
  doc.setFont('helvetica', 'normal');
  doc.text(`Regular: ${faculty.currentLoadUnits <= faculty.maxRegularUnits ? faculty.currentLoadUnits : faculty.maxRegularUnits} units`, margin + 25, finalY);
  
  if (faculty.isOverloaded && exportType === 'full') {
    doc.setTextColor(255, 0, 0);
    doc.text(`Overload: ${faculty.overloadUnits} units`, margin + 75, finalY);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total: ${faculty.currentLoadUnits} units`, margin + 125, finalY);
  }
  
  // Add generation date
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  const generationDate = new Date().toLocaleString();
  doc.text(`Generated on: ${generationDate}`, margin, pageHeight - 10);
  
  // Add page number
  doc.text(`Page 1 of 1`, pageWidth - margin - 20, pageHeight - 10);
  
  // Save the PDF
  const filename = `${faculty.facultyName.replace(/\s+/g, '_')}_${exportType}_schedule_${Date.now()}.pdf`;
  doc.save(filename);
}

// Helper functions
function formatFacultyType(type: string): string {
  return type.replace(/_/g, ' ').toLowerCase()
    .replace(/\b\w/g, l => l.toUpperCase());
}

function formatSemester(semester: string): string {
  if (!semester) return 'N/A';
  return semester.replace(/_/g, ' ').toLowerCase()
    .replace(/\b\w/g, l => l.toUpperCase());
}

function formatDay(day: string): string {
  const dayMap: Record<string, string> = {
    'MONDAY': 'Mon',
    'TUESDAY': 'Tue',
    'WEDNESDAY': 'Wed',
    'THURSDAY': 'Thu',
    'FRIDAY': 'Fri',
    'SATURDAY': 'Sat',
    'SUNDAY': 'Sun'
  };
  return dayMap[day.toUpperCase()] || day;
}

function getDayOrder(day: string): number {
  const dayOrder: Record<string, number> = {
    'MONDAY': 1,
    'TUESDAY': 2,
    'WEDNESDAY': 3,
    'THURSDAY': 4,
    'FRIDAY': 5,
    'SATURDAY': 6,
    'SUNDAY': 7
  };
  return dayOrder[day.toUpperCase()] || 8;
}