import { ScheduleViewItem } from '@/lib/types/schedule';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { format24to12Hour } from './time-format';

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
    format24to12Hour(schedule.startTime),
    format24to12Hour(schedule.endTime),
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
  settings?: any,
  organizationName: string = "Rizal State University"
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

    // Add organization header
    pdf.setFontSize(12);
    pdf.text(organizationName, pageWidth / 2, position, { align: 'center' });
    position += 8;
    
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
    console.error('Error exporting to PDF:', error);
    throw error;
  }
}

export async function exportScheduleToPDFWithPreview(
  elementRef: React.RefObject<HTMLDivElement>,
  entityName: string,
  semester: string,
  settings?: any,
  organizationName: string = "Rizal State University"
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

    // Add organization header
    pdf.setFontSize(12);
    pdf.text(organizationName, pageWidth / 2, position, { align: 'center' });
    position += 8;
    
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

    // Open in new window for print preview instead of downloading
    const pdfBlob = pdf.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);
    const printWindow = window.open(pdfUrl, '_blank');
    
    if (printWindow) {
      printWindow.addEventListener('load', () => {
        // Automatically trigger print dialog after PDF loads
        setTimeout(() => {
          printWindow.print();
        }, 100);
      });
    }
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}

export function generatePrintableSchedule(
  schedules: ScheduleViewItem[],
  entityName: string,
  semester: string,
  organizationName: string = "Rizal State University"
) {
  const sortedSchedules = [...schedules].sort((a, b) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayDiff = days.indexOf(a.day) - days.indexOf(b.day);
    if (dayDiff !== 0) return dayDiff;
    return a.startTime.localeCompare(b.startTime);
  });

  // Group schedules by day for better formatting
  const schedulesByDay = sortedSchedules.reduce((acc, schedule) => {
    if (!acc[schedule.day]) acc[schedule.day] = [];
    acc[schedule.day].push(schedule);
    return acc;
  }, {} as Record<string, ScheduleViewItem[]>);

  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${entityName} - ${semester} Schedule</title>
      <style>
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
          .page-break { page-break-inside: avoid; }
          @page {
            size: landscape;
            margin: 0.5in;
          }
        }
        * {
          box-sizing: border-box;
        }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          padding: 20px;
          margin: 0;
          background: white;
          color: #333;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 3px solid #2563eb;
          padding-bottom: 20px;
        }
        h1 {
          margin: 0;
          font-size: 28px;
          color: #1e293b;
          letter-spacing: -0.5px;
        }
        .subtitle {
          margin: 5px 0 0 0;
          font-size: 18px;
          color: #64748b;
          font-weight: 500;
        }
        .info-row {
          display: flex;
          justify-content: center;
          gap: 30px;
          margin-top: 15px;
          font-size: 14px;
          color: #64748b;
        }
        .container {
          max-width: 1400px;
          margin: 0 auto;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          background: white;
        }
        th {
          background-color: #f8fafc;
          color: #1e293b;
          font-weight: 600;
          text-align: left;
          padding: 16px 12px;
          border-bottom: 2px solid #e2e8f0;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        td {
          padding: 14px 12px;
          border-bottom: 1px solid #e2e8f0;
          font-size: 14px;
          vertical-align: middle;
        }
        tr:hover {
          background-color: #f8fafc;
        }
        .day-header {
          background-color: #e0e7ff !important;
          font-weight: 600;
          color: #4338ca;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-size: 13px;
        }
        .time-cell {
          font-weight: 500;
          color: #3730a3;
          white-space: nowrap;
        }
        .course-cell {
          font-weight: 500;
          color: #1e293b;
        }
        .course-code {
          font-size: 12px;
          color: #64748b;
          margin-top: 2px;
        }
        .room-cell {
          color: #059669;
          font-weight: 500;
        }
        .faculty-cell {
          color: #7c3aed;
        }
        .mode-cell {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 500;
          display: inline-block;
        }
        .mode-f2f { background: #dbeafe; color: #1e40af; }
        .mode-online { background: #d1fae5; color: #065f46; }
        .mode-hybrid { background: #e9d5ff; color: #6b21a8; }
        .mode-blended { background: #fed7aa; color: #c2410c; }
        .mode-modular { background: #fef3c7; color: #d97706; }
        .empty-cell {
          color: #cbd5e1;
          font-style: italic;
        }
        .footer {
          text-align: center;
          color: #94a3b8;
          font-size: 12px;
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
        }
        .stats {
          display: flex;
          justify-content: center;
          gap: 30px;
          margin: 20px 0;
          font-size: 14px;
        }
        .stat-item {
          text-align: center;
        }
        .stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #2563eb;
        }
        .stat-label {
          color: #64748b;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div style="color: #1e293b; font-size: 14px; font-weight: 600; margin-bottom: 10px;">${organizationName}</div>
          <h1>${entityName}</h1>
          <p class="subtitle">${semester} Class Schedule</p>
          <div class="info-row">
            <span>Academic Year ${new Date().getFullYear()}-${new Date().getFullYear() + 1}</span>
            <span>•</span>
            <span>Generated: ${new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</span>
          </div>
        </div>

        <div class="stats">
          <div class="stat-item">
            <div class="stat-value">${schedules.length}</div>
            <div class="stat-label">Total Classes</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">${Object.keys(schedulesByDay).length}</div>
            <div class="stat-label">Days/Week</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">${[...new Set(schedules.map(s => s.faculty))].filter(Boolean).length}</div>
            <div class="stat-label">Faculty</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 12%">Day</th>
              <th style="width: 15%">Time</th>
              <th style="width: 25%">Course</th>
              <th style="width: 12%">Room</th>
              <th style="width: 18%">Faculty</th>
              <th style="width: 13%">Mode</th>
              <th style="width: 5%">Units</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(schedulesByDay).map(([day, daySchedules]) => `
              <tr>
                <td colspan="7" class="day-header">${day}</td>
              </tr>
              ${daySchedules.map(schedule => `
                <tr class="page-break">
                  <td></td>
                  <td class="time-cell">${format24to12Hour(schedule.startTime)} - ${format24to12Hour(schedule.endTime)}</td>
                  <td class="course-cell">
                    <div>${schedule.courseName}</div>
                    <div class="course-code">${schedule.courseCode}</div>
                  </td>
                  <td class="room-cell">${schedule.room || '<span class="empty-cell">TBA</span>'}</td>
                  <td class="faculty-cell">${schedule.faculty || '<span class="empty-cell">TBA</span>'}</td>
                  <td>
                    <span class="mode-cell ${
                      schedule.deliveryMode?.toLowerCase().includes('online') ? 'mode-online' :
                      schedule.deliveryMode?.toLowerCase().includes('hybrid') ? 'mode-hybrid' :
                      schedule.deliveryMode?.toLowerCase().includes('blended') ? 'mode-blended' :
                      schedule.deliveryMode?.toLowerCase().includes('modular') ? 'mode-modular' :
                      'mode-f2f'
                    }">
                      ${schedule.deliveryMode || 'Face to Face'}
                    </span>
                  </td>
                  <td style="text-align: center;">${schedule.units || '-'}</td>
                </tr>
              `).join('')}
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <p>This is an official schedule document. Please verify all information with the registrar's office.</p>
          <p>Generated on ${new Date().toLocaleString()} | © ${new Date().getFullYear()} ${organizationName}</p>
        </div>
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