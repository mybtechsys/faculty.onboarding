import { ScheduleViewItem } from '@/lib/types/schedule';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { format24to12Hour } from './time-format';
import { TIME_OPTIONS } from '@/lib/constants/time-slots';

// Helper function to format time using TIME_OPTIONS
function formatTimeWithOptions(time: string): string {
  const option = TIME_OPTIONS.find(opt => opt.value === time);
  return option ? option.label : format24to12Hour(time);
}

export function exportScheduleToCSV(
  schedules: ScheduleViewItem[],
  entityName: string,
  semester: string
) {
  const headers = [
    'Day',
    'Start Time',
    'End Time',
    'Course Code',
    'Course Name',
    'Section',
    'Room',
    'Faculty',
    'Delivery Mode',
    'Enrolled Students',
    'Capacity'
  ];

  const rows = schedules.map(schedule => [
    schedule.day,
    formatTimeWithOptions(schedule.startTime),
    formatTimeWithOptions(schedule.endTime),
    schedule.courseCode,
    schedule.courseName,
    schedule.section || '',
    schedule.room || '',
    schedule.faculty || '',
    schedule.deliveryMode || '',
    schedule.enrolledStudents?.toString() || '',
    schedule.capacity?.toString() || ''
  ]);

  const csvContent = [
    `${entityName} - ${semester} Schedule`,
    '',
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${entityName.replace(/\s+/g, '_')}_${semester.replace(/\s+/g, '_')}_schedule.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportScheduleToPDF(
  elementRef: React.RefObject<HTMLDivElement>,
  entityName: string,
  semester: string,
  settings?: any
) {
  if (!elementRef.current) return;

  try {
    const canvas = await html2canvas(elementRef.current, {
      scale: 2,
      logging: false,
      useCORS: true,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;

    const imgWidth = pageWidth - (2 * margin);
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let position = margin;

    // Add header
    pdf.setFontSize(16);
    pdf.text(`${entityName} - ${semester} Schedule`, pageWidth / 2, position, { align: 'center' });
    position += 10;

    // Add timestamp
    pdf.setFontSize(10);
    pdf.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, position, { align: 'center' });
    position += 10;

    // Add the schedule image
    if (imgHeight <= pageHeight - position - margin) {
      pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
    } else {
      // Scale down if too tall
      const scaledHeight = pageHeight - position - margin;
      const scaledWidth = (scaledHeight * canvas.width) / canvas.height;
      const xOffset = (pageWidth - scaledWidth) / 2;
      pdf.addImage(imgData, 'PNG', xOffset, position, scaledWidth, scaledHeight);
    }

    pdf.save(`${entityName.replace(/\s+/g, '_')}_${semester.replace(/\s+/g, '_')}_schedule.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}

export function generatePrintableSchedule(
  schedules: ScheduleViewItem[],
  entityName: string,
  semester: string
) {
  const sortedSchedules = [...schedules].sort((a, b) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayDiff = days.indexOf(a.day) - days.indexOf(b.day);
    if (dayDiff !== 0) return dayDiff;
    return a.startTime.localeCompare(b.startTime);
  });

  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${entityName} - ${semester} Schedule</title>
      <style>
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
          @page {
            size: landscape;
            margin: 0.5in;
          }
        }
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
        }
        h1 {
          text-align: center;
          color: #333;
          margin-bottom: 10px;
        }
        .subtitle {
          text-align: center;
          color: #666;
          margin-bottom: 30px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 12px;
          text-align: left;
        }
        th {
          background-color: #f5f5f5;
          font-weight: bold;
        }
        tr:nth-child(even) {
          background-color: #f9f9f9;
        }
        .footer {
          text-align: center;
          color: #666;
          font-size: 12px;
          margin-top: 30px;
        }
      </style>
    </head>
    <body>
      <h1>${entityName}</h1>
      <p class="subtitle">${semester} Schedule</p>
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Time</th>
            <th>Course</th>
            <th>Section</th>
            <th>Room</th>
            <th>Faculty</th>
            <th>Mode</th>
            <th>Students</th>
          </tr>
        </thead>
        <tbody>
          ${sortedSchedules.map(schedule => `
            <tr>
              <td>${schedule.day}</td>
              <td>${formatTimeWithOptions(schedule.startTime)} - ${formatTimeWithOptions(schedule.endTime)}</td>
              <td>${schedule.courseCode} - ${schedule.courseName}</td>
              <td>${schedule.section || '-'}</td>
              <td>${schedule.room || '-'}</td>
              <td>${schedule.faculty || '-'}</td>
              <td>${schedule.deliveryMode || '-'}</td>
              <td>${schedule.enrolledStudents || '-'}/${schedule.capacity || '-'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div class="footer">
        Generated on ${new Date().toLocaleString()}
      </div>
    </body>
    </html>
  `;

  // Create iframe method for better reliability
  const iframe = document.createElement('iframe');
  iframe.style.position = 'absolute';
  iframe.style.top = '-10000px';
  iframe.style.left = '-10000px';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';
  
  document.body.appendChild(iframe);
  
  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (iframeDoc) {
    iframeDoc.open();
    iframeDoc.write(printContent);
    iframeDoc.close();
    
    // Wait for content to load
    iframe.onload = () => {
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          
          // Clean up after printing
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        } catch (error) {
          console.error('Print error:', error);
          // Fallback to window.print() if iframe fails
          const printWindow = window.open('', '_blank', 'width=800,height=600');
          if (printWindow) {
            printWindow.document.write(printContent);
            printWindow.document.close();
            setTimeout(() => {
              printWindow.print();
            }, 250);
          }
        }
      }, 250);
    };
  }
}