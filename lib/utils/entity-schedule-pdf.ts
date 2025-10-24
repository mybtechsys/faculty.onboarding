import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";
import { ScheduleView, ScheduleViewItem } from "@/lib/types/schedule";
import { format24to12Hour } from "./time-format";
import { TIME_SLOTS, parseTimeSlot } from "@/lib/constants/time-slots";

// Simplified image loading function with better error handling
async function loadImageAsBase64(url: string): Promise<string> {
  if (!url) {
    console.warn("No image URL provided, returning empty string");
    return "";
  }

  try {
    // For external URLs, try proxy first
    if (url.startsWith("http://") || url.startsWith("https://")) {
      console.log(`Loading external image through proxy: ${url}`);

      try {
        // Try fetching through proxy
        const proxyUrl = `/api/proxy-image?url=${encodeURIComponent(url)}`;
        const response = await fetch(proxyUrl);

        if (!response.ok) {
          throw new Error(`Proxy fetch failed: ${response.status}`);
        }

        const blob = await response.blob();

        // Convert image to ensure white background for transparent PNGs
        return new Promise((resolve) => {
          const img = new Image();
          const objectUrl = URL.createObjectURL(blob);

          img.onload = function() {
            try {
              const canvas = document.createElement("canvas");
              canvas.width = img.width;
              canvas.height = img.height;

              const ctx = canvas.getContext("2d");
              if (!ctx) {
                URL.revokeObjectURL(objectUrl);
                resolve("");
                return;
              }

              // Fill with white background to handle transparent PNGs
              ctx.fillStyle = "#FFFFFF";
              ctx.fillRect(0, 0, canvas.width, canvas.height);

              ctx.drawImage(img, 0, 0);
              URL.revokeObjectURL(objectUrl);
              resolve(canvas.toDataURL("image/jpeg", 0.95)); // Convert to JPEG
            } catch (err) {
              URL.revokeObjectURL(objectUrl);
              console.warn("Error processing proxied image:", err);
              resolve("");
            }
          };

          img.onerror = function() {
            URL.revokeObjectURL(objectUrl);
            console.warn("Failed to process proxied image");
            resolve("");
          };

          img.src = objectUrl;
        });
      } catch (proxyError) {
        console.warn(`Proxy failed for ${url}, skipping image:`, proxyError);
        return ""; // Return empty string to continue PDF generation without image
      }
    } else {
      // For local images, load directly
      return new Promise((resolve) => {
        const img = new Image();

        img.onload = function () {
          try {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;

            const ctx = canvas.getContext("2d");
            if (!ctx) {
              console.warn("Failed to get canvas context for local image");
              resolve("");
              return;
            }

            // Fill with white background to handle transparent PNGs
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL("image/jpeg", 0.95)); // Convert to JPEG to avoid transparency issues
          } catch (err) {
            console.warn("Error processing local image:", err);
            resolve("");
          }
        };

        img.onerror = function () {
          console.warn(`Failed to load local image: ${url}, continuing without it`);
          resolve(""); // Return empty string instead of rejecting
        };

        // Handle local paths
        if (url.startsWith("/")) {
          img.src = url;
        } else {
          img.src = `/${url}`;
        }
      });
    }
  } catch (error) {
    console.error(`Error loading image ${url}:`, error);
    return ""; // Always return empty string on error to allow PDF generation to continue
  }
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
  preparedBy?: {
    name: string;
    title: string;
  };
  endorsedBy?: {
    name: string;
    title: string;
  };
  approvedBy?: {
    name: string;
    title: string;
  };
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
    gridRef,
    preparedBy,
    endorsedBy,
    approvedBy,
  } = data;


  // Pre-load images before creating PDF with fallback support
  let leftLogoBase64 = "";
  let rightLogoBase64 = "";

  // Check if running on localhost
  const isLocalhost = typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
     window.location.hostname === '127.0.0.1' ||
     window.location.hostname.startsWith('192.168.'));

  // On localhost, always use fallback images for better performance
  if (isLocalhost) {
    leftLogoBase64 = await loadImageAsBase64("/brand/print-logo.png");
    rightLogoBase64 = await loadImageAsBase64("/brand/btech-logo.png");
  } else {
    // Load left logo with fallback
    if (leftLogo) {
      leftLogoBase64 = await loadImageAsBase64(leftLogo);
      if (!leftLogoBase64) {
        leftLogoBase64 = await loadImageAsBase64("/brand/print-logo.png");
      }
    }

    // Load right logo with fallback
    if (rightLogo) {
      rightLogoBase64 = await loadImageAsBase64(rightLogo);
      if (!rightLogoBase64) {
        rightLogoBase64 = await loadImageAsBase64("/brand/btech-logo.png");
      }
    }
  }

  // Create new PDF document
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Set up constants
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 10; // Reduced margin for more table width
  const centerX = pageWidth / 2;

  // Add logos
  const logoSize = 20;
  const logoY = 10;

  // Left logo
  if (leftLogoBase64) {
    try {
      // Detect format from data URL
      const format = leftLogoBase64.includes("image/jpeg") || leftLogoBase64.includes("image/jpg") ? "JPEG" : "PNG";
      doc.addImage(leftLogoBase64, format, margin, logoY, logoSize, logoSize);
    } catch (error) {
      console.error("Failed to add left logo to PDF:", error);
    }
  }

  // Right logo
  if (rightLogoBase64) {
    try {
      // Detect format from data URL
      const format = rightLogoBase64.includes("image/jpeg") || rightLogoBase64.includes("image/jpg") ? "JPEG" : "PNG";
      doc.addImage(
        rightLogoBase64,
        format,
        pageWidth - margin - logoSize,
        logoY,
        logoSize,
        logoSize
      );
    } catch (error) {
      console.error("Failed to add right logo to PDF:", error);
    }
  }

  // Add detailed institution header (same as section format)
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text(
    institutionName || "Dalubhasaang Politekniko ng Lungsod ng Baliwag",
    centerX,
    14,
    { align: "center" }
  );

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(departmentName || "INSTITUTE OF ARTS AND SCIENCES", centerX, 19, {
    align: "center",
  });

  // Skip program name for faculty schedules since faculty don't belong to a specific program
  if (entityType !== "FACULTY") {
    doc.setFontSize(9);
    doc.text(
      programName || entityData.curriculum?.program?.name || "PROGRAM NAME",
      centerX,
      24,
      { align: "center" }
    );
  }

  // Add semester info
  doc.setFontSize(9);
  // Format semester properly: "Second Semester A.Y. 2025-2026"
  let semester = scheduleView.semester;

  // Check if it's just a single year (e.g., "2025")
  if (/^\d{4}$/.test(semester)) {
    const year = parseInt(semester);
    semester = `A.Y. ${year}-${year + 1}`;
  }
  // Check if it's a year range (e.g., "2025-2026")
  else if (/^\d{4}-\d{4}$/.test(semester)) {
    semester = `A.Y. ${semester}`;
  }
  // Check if semester starts with "Current" (fallback value)
  else if (semester.startsWith("Current")) {
    // Extract year if present, otherwise use current year
    const yearMatch = semester.match(/(\d{4}-\d{4})/);
    if (yearMatch) {
      semester = `A.Y. ${yearMatch[1]}`;
    } else {
      const currentYear = new Date().getFullYear();
      const nextYear = currentYear + 1;
      semester = `A.Y. ${currentYear}-${nextYear}`;
    }
  } else {
    // Check if it's in the format "Second Semester 2025-2026" (with year but no A.Y.)
    const yearOnlyMatch = semester.match(/^(.*?)\s+(\d{4}-\d{4})$/);
    if (yearOnlyMatch) {
      // Add A.Y. prefix to the year: "Second Semester A.Y. 2025-2026"
      semester = `${yearOnlyMatch[1]} A.Y. ${yearOnlyMatch[2]}`;
    } else if (!semester.includes("A.Y.")) {
      // If no year at all, add current academic year
      const currentYear = new Date().getFullYear();
      const nextYear = currentYear + 1;
      semester = `${formatSemester(scheduleView.semester)} A.Y. ${currentYear}-${nextYear}`;
    }
  }
  // Adjust Y position based on whether program name was shown
  const semesterY = entityType === "FACULTY" ? 24 : 29;
  doc.text(semester, centerX, semesterY, { align: "center" });

  // Add entity name in larger font
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  // Adjust Y position based on whether program name was shown
  const entityNameY = entityType === "FACULTY" ? 31 : 36;
  doc.text(scheduleView.entityName, centerX, entityNameY, { align: "center" });

  // Add date
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  // Adjust Y position based on whether program name was shown
  const dateY = entityType === "FACULTY" ? 35 : 40;
  doc.text(
    `Date: ${new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })}`,
    pageWidth - margin,
    dateY,
    { align: "right" }
  );

  // Calculate start position for table
  const tableStartY = entityType === "FACULTY" ? 38 : 43;

  console.log(`📋 Total schedules from API: ${scheduleView.schedules.length}`);

  // Sort schedules to group by subject with parent first, then splits
  const sortedSchedules = [...scheduleView.schedules].sort((a, b) => {
    // First, group by course code
    const codeA = a.courseCode || '';
    const codeB = b.courseCode || '';
    if (codeA !== codeB) return codeA.localeCompare(codeB);

    // Within same course, parent schedules come first (isSplitSchedule: false before true)
    const isSplitA = (a as any).isSplitSchedule === true;
    const isSplitB = (b as any).isSplitSchedule === true;
    if (isSplitA !== isSplitB) return isSplitA ? 1 : -1;

    // Then sort by day and time for consistency within the same subject
    if (a.day !== b.day) return a.day.localeCompare(b.day);
    return a.startTime.localeCompare(b.startTime);
  });

  // Prepare schedule data for table (same format as section)
  // Show ALL schedules including splits, but mark splits with "-" for units/hours
  const tableData = sortedSchedules.map((schedule, index) => {
    const row = [schedule.courseCode || "N/A", schedule.courseName || "N/A"];

    // CRITICAL: Display "-" for split schedules instead of units
    // Split schedules don't contribute to faculty load, so units should not be counted
    const isSplitSchedule = (schedule as any).isSplitSchedule === true;

    // DEBUG: Log the schedule data
    const lecValue = (schedule as any).lec || 0;
    const labValue = (schedule as any).lab || 0;
    const prepValue = (schedule as any).prep || 0;
    const contactHours = lecValue + labValue + prepValue;

    console.log(`🔍 Schedule ${index + 1}:`, {
      id: schedule.id,
      courseCode: schedule.courseCode,
      day: schedule.day,
      isSplitSchedule: isSplitSchedule,
      units: schedule.units,
      lec: lecValue,
      lab: labValue,
      prep: prepValue,
      contactHours: contactHours,
      willDisplayHours: isSplitSchedule ? "-" : String(contactHours || schedule.units || 3)
    });

    const unitsDisplay = isSplitSchedule ? "-" : String(schedule.units || 0);
    const hoursDisplay = isSplitSchedule ? "-" : String(contactHours || 0);

    switch (entityType) {
      case "SECTION":
        row.push(
          schedule.faculty || "TBA",
          mapDayAbbreviation(schedule.day),
          `${format24to12Hour(schedule.startTime)} - ${format24to12Hour(
            schedule.endTime
          )}`,
          schedule.room || "TBA",
          unitsDisplay,
          hoursDisplay
        );
        break;
      case "FACULTY":
        row.push(
          schedule.section || "N/A",
          mapDayAbbreviation(schedule.day),
          `${format24to12Hour(schedule.startTime)} - ${format24to12Hour(
            schedule.endTime
          )}`,
          schedule.room || "TBA",
          unitsDisplay,
          hoursDisplay
        );
        break;
      case "ROOM":
        row.push(
          schedule.section || "N/A",
          schedule.faculty || "TBA",
          mapDayAbbreviation(schedule.day),
          `${format24to12Hour(schedule.startTime)} - ${format24to12Hour(
            schedule.endTime
          )}`,
          unitsDisplay,
          hoursDisplay
        );
        break;
    }

    return row;
  });

  // Define headers in section format
  let headers: string[] = [];
  switch (entityType) {
    case "SECTION":
      headers = [
        "CODE",
        "SUBJECT",
        "FACULTY",
        "DAY",
        "TIME",
        "ROOM",
        "UNITS",
        "HOURS",
      ];
      break;
    case "FACULTY":
      headers = [
        "CODE",
        "SUBJECT",
        "SECTION",
        "DAY",
        "TIME",
        "ROOM",
        "UNITS",
        "HOURS",
      ];
      break;
    case "ROOM":
      headers = [
        "CODE",
        "SUBJECT",
        "SECTION",
        "FACULTY",
        "DAY",
        "TIME",
        "UNITS",
        "HOURS",
      ];
      break;
  }

  // Create main schedule table (same as section format)
  autoTable(doc, {
    startY: tableStartY,
    head: [headers],
    body: tableData,
    theme: "grid",
    styles: {
      fontSize: 10, // MUCH BIGGER - increased from 8 to 10 for table body
      cellPadding: 2, // More padding for bigger text
      textColor: [0, 0, 0],
      lineColor: [0, 0, 0],
      lineWidth: 0.1,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [230, 230, 230],
      textColor: [0, 0, 0],
      fontStyle: "bold",
      halign: "center",
      fontSize: 11, // MUCH BIGGER - increased from 8 to 11 for headers
      overflow: "hidden", // Prevent line breaks in headers
      cellPadding: 1.5, // Reduce padding slightly to fit text
    },
    columnStyles:
      entityType === "ROOM"
        ? {
            0: { halign: "center", cellWidth: 20 }, // CODE
            1: { halign: "left", cellWidth: 42 }, // COURSE
            2: { halign: "left", cellWidth: 16 }, // SECTION - reduced to give space to UNITS/HOURS
            3: { halign: "left", cellWidth: 30 }, // FACULTY - reduced to give space to UNITS/HOURS
            4: { halign: "center", cellWidth: 12 }, // DAY
            5: { halign: "center", cellWidth: 28 }, // TIME
            6: { halign: "center", cellWidth: 16 }, // UNITS - increased from 12
            7: { halign: "center", cellWidth: 16 }, // HOURS - increased from 12
          }
        : {
            0: { halign: "center", cellWidth: 16 }, // CODE
            1: { halign: "left", cellWidth: 45 }, // COURSE
            2: { halign: "left", cellWidth: 24 }, // FACULTY/SECTION - reduced for section width
            3: { halign: "center", cellWidth: 12 }, // DAY
            4: { halign: "center", cellWidth: 35 }, // TIME - expanded to use full width
            5: { halign: "center", cellWidth: 18 }, // ROOM
            6: { halign: "center", cellWidth: 16 }, // UNITS - increased from 12
            7: { halign: "center", cellWidth: 16 }, // HOURS - increased from 12
          },
  });

  // Add footer with proper spacing to prevent overlap
  const finalY = (doc as any).lastAutoTable.finalY + 4; // Minimal spacing for tight placement
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");

  // Add centered boxed summary
  const boxWidth = 140; // Fixed width for the box
  const boxHeight = 10; // Compact box
  const boxX = (pageWidth - boxWidth) / 2; // Center the box horizontally

  doc.setFillColor(245, 245, 245);
  doc.rect(boxX, finalY, boxWidth, boxHeight, "FD");

  // Calculate actual totals from schedules
  // CRITICAL: Exclude split schedules from total calculation
  const totalUnitsSum = scheduleView.schedules.reduce((sum, schedule) => {
    const isSplitSchedule = (schedule as any).isSplitSchedule === true;
    return sum + (isSplitSchedule ? 0 : (schedule.units || 0));
  }, 0);

  const totalHoursSum = scheduleView.schedules.reduce((sum, schedule) => {
    const isSplitSchedule = (schedule as any).isSplitSchedule === true;
    if (isSplitSchedule) return sum;

    // Calculate contact hours from lec + lab + prep
    const contactHours = ((schedule as any).lec || 0) + ((schedule as any).lab || 0) + ((schedule as any).prep || 0);
    // Use actual contact hours from database
    const hours = contactHours || 0;
    return sum + hours;
  }, 0);

  // Center the text within the box
  const totalClasses = `Total Units: ${totalUnitsSum}`;
  const totalHours = `Total Hours: ${totalHoursSum}`;

  // Draw centered text - always show both units and hours side by side
  doc.text(totalClasses, boxX + 25, finalY + 6.5);
  doc.text(totalHours, boxX + boxWidth - 45, finalY + 6.5);

  // Add faculty signature section for faculty-level exports (2x2 layout)
  if (entityType === "FACULTY") {
    // Calculate space needed for faculty signature section (2 rows + spacing)
    const facultySignatureHeight = 60; // Compact for 2 rows
    const minBottomMargin = 10;
    const totalFacultySignatureSpace = facultySignatureHeight + minBottomMargin;

    // Calculate available space on current page
    const currentPosition = finalY + boxHeight + 6;
    const availableSpace = pageHeight - currentPosition;

    let facultySignatureY;

    // Check if faculty signature fits on current page
    if (availableSpace < totalFacultySignatureSpace) {
      // Not enough space - add new page for faculty signature
      doc.addPage();
      facultySignatureY = 40;
    } else {
      // Fits on current page
      facultySignatureY = currentPosition + 8;
    }

    // Faculty signature section styling
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(0, 0, 0);

    const columnWidth = 70;
    const rowHeight = 30;
    const rowSpacing = 5; // Additional space between rows

    // Column positions
    const col1X = margin; // Left column
    const col2X = pageWidth - margin - columnWidth; // Right column

    // Row positions
    const row1Y = facultySignatureY;
    const row2Y = facultySignatureY + rowHeight + rowSpacing; // Added spacing between rows

    // ROW 1, COLUMN 1 - Conforme (Faculty)
    doc.text("Conforme:", col1X + columnWidth / 2, row1Y, { align: "center" });

    // Signature line
    const row1LineY = row1Y + 15;
    doc.setLineWidth(0.5);
    doc.line(col1X, row1LineY, col1X + columnWidth, row1LineY);

    // Faculty name
    const row1NameY = row1LineY + 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    const facultyName = entityData.name || scheduleView.entityName;
    doc.text(facultyName, col1X + columnWidth / 2, row1NameY, {
      align: "center",
    });

    // Faculty designation
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Faculty", col1X + columnWidth / 2, row1NameY + 4, {
      align: "center",
    });

    // ROW 1, COLUMN 2 - Prepared by (from existing data)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Prepared by:", col2X + columnWidth / 2, row1Y, {
      align: "center",
    });

    // Signature line
    doc.line(col2X, row1LineY, col2X + columnWidth, row1LineY);

    // Name from preparedBy data (now includes actual creator from database)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    const preparedName = preparedBy?.name || "PROGRAM DIRECTOR";
    doc.text(preparedName, col2X + columnWidth / 2, row1NameY, {
      align: "center",
    });

    // Title from preparedBy data
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    const preparedTitle = preparedBy?.title || "Administrative Assistant";
    doc.text(preparedTitle, col2X + columnWidth / 2, row1NameY + 4, {
      align: "center",
    });

    // ROW 2, COLUMN 1 - Endorsed by (Dean based on institute matching)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Endorsed by:", col1X + columnWidth / 2, row2Y, {
      align: "center",
    });

    // Signature line
    const row2LineY = row2Y + 15;
    doc.line(col1X, row2LineY, col1X + columnWidth, row2LineY);

    // Determine Dean name - prioritize passed endorsedBy parameter
    let deanName = endorsedBy?.name || "Dean, Institute not found";
    let deanTitle = endorsedBy?.title || "Dean";

    // Only do Dean lookup if not provided via endorsedBy
    if (!endorsedBy?.name) {
      try {
        // For faculty exports, prioritize the faculty's own institute
        // The faculty's institute should have the Dean we need
        const facultyInstitute =
          entityData.institutePrimary || entityData.institute;

        if (facultyInstitute?.id) {
        // Make API call to find the Dean of this institute
        try {
          // Try multiple approaches to find the Dean
          // First try with institutePrimaryId and DEAN designation (proper uppercase)
          let response = await fetch(
            `/api/faculty?institutePrimaryId=${facultyInstitute.id}&designation=DEAN&status=ACTIVE`
          );
          let result = await response.json();

          // If no dean found with DEAN designation, try PROGRAM_ADMINISTRATOR
          if (!result.data || result.data.length === 0) {
            response = await fetch(
              `/api/faculty?institutePrimaryId=${facultyInstitute.id}&designation=PROGRAM_ADMINISTRATOR&status=ACTIVE`
            );
            result = await response.json();
          }

          // If still no result, try getting all faculty from institute and find one with Dean-like designation
          if (!result.data || result.data.length === 0) {
            response = await fetch(
              `/api/faculty?institutePrimaryId=${facultyInstitute.id}&status=ACTIVE`
            );
            result = await response.json();

            // Filter for Dean-like designations
            if (result.data && Array.isArray(result.data)) {
              const possibleDeans = result.data.filter(
                (f: any) =>
                  f.designation &&
                  (f.designation.toUpperCase().includes("DEAN") ||
                    f.designation.toUpperCase().includes("DIRECTOR") ||
                    f.designation.toUpperCase().includes("HEAD"))
              );

              if (possibleDeans.length > 0) {
                result.data = possibleDeans;
              }
            }
          }

          // Check if we found a dean
          if (result.data && result.data.length > 0) {
            const dean = result.data[0]; // Take the first dean/director found
            deanName = dean.name;
            deanTitle = dean.designation || "Dean";
          } else {
            // Try hardcoded based on institute name
            if (
              facultyInstitute.name.toLowerCase().includes("information") ||
              facultyInstitute.name.toLowerCase().includes("technology")
            ) {
              deanName = "Boss Rowell"; // Hardcode for IT institute
              deanTitle = "Dean";
            } else {
              deanName = `Dean, ${facultyInstitute.name}`;
            }
          }
        } catch (apiError) {
          console.error("❌ Error calling Dean API:", apiError);
          deanName = `Dean, ${facultyInstitute.name}`;
        }
        } else {
          // No institute found
          deanName = "Dean, Institute not found";
        }
      } catch (error) {
        console.warn("Could not determine dean from institute data:", error);
        // Use fallback
        deanName = "REINA T. PAYONGAYONG, MIT";
        deanTitle = "Dean";
      }
    }

    // Name from institute lookup or endorsedBy data
    const row2NameY = row2LineY + 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(deanName, col1X + columnWidth / 2, row2NameY, { align: "center" });

    // Title from institute lookup or endorsedBy data
    const row2TypeY = row2NameY + 4;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(deanTitle, col1X + columnWidth / 2, row2TypeY, {
      align: "center",
    });

    // ROW 2, COLUMN 2 - Approved by (VP from settings or fallback)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Approved by:", col2X + columnWidth / 2, row2Y, {
      align: "center",
    });

    // Signature line
    doc.line(col2X, row2LineY, col2X + columnWidth, row2LineY);

    // VP name (from settings or hardcoded fallback)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    const vpName = approvedBy?.name || "DR. AIDA S. RAMOS";
    doc.text(vpName, col2X + columnWidth / 2, row2NameY, {
      align: "center",
    });

    // VP title (from settings or hardcoded fallback)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    const vpTitle = approvedBy?.title || "VP for Academic Affairs and Research";
    doc.text(
      vpTitle,
      col2X + columnWidth / 2,
      row2TypeY,
      { align: "center" }
    );

    // Reset line width
    doc.setLineWidth(0.1);
  }

  // Add institutional signature section - check if it fits on current page
  // Skip this for faculty exports since signatures are already included in the 2x2 faculty grid
  if ((preparedBy || endorsedBy) && entityType !== "FACULTY") {
    // Calculate actual space needed for signature section
    const signatureBlockHeight = 60; // Total height needed for all 3 signatures
    const minBottomMargin = 10; // Minimum space from page bottom
    const totalSignatureSpace = signatureBlockHeight + minBottomMargin;

    // Calculate available space on current page
    // If faculty signature was added, account for its space (2x2 layout needs more space)
    const facultySignatureSpace = entityType === "FACULTY" ? 70 : 0; // Faculty signature + spacing (compact for 2x2)
    const currentPosition = finalY + boxHeight + 7 + facultySignatureSpace;
    const availableSpace = pageHeight - currentPosition;

    let signatureY;

    // Check if signatures fit on current page
    if (availableSpace < totalSignatureSpace) {
      // Not enough space - add new page for signatures
      doc.addPage();
      signatureY = 40; // Start signatures near top of new page
    } else {
      // Fits on current page - position at bottom with proper spacing
      signatureY = Math.min(
        currentPosition + 10, // Just below content
        pageHeight - totalSignatureSpace // Or at bottom with minimum space
      );
    }
    const columnWidth = 60; // Signature line width

    // Top row - Prepared by (left) and Endorsed by (right)
    const col1X = margin; // Far left
    const col2X = pageWidth - margin - columnWidth; // Far right

    // Bottom row - Approved by (centered)
    const col3X = pageWidth / 2 - columnWidth / 2; // Center

    // Row 1 positions
    const row1LabelY = signatureY;
    const row1LineY = signatureY + 10; // Space for signature
    const row1NameY = row1LineY + 4; // Name below the line
    const row1TitleY = row1NameY + 4; // Title below name

    // Row 2 positions (Approved by) - reduced spacing to fit better
    const row2Y = signatureY + 25; // Second row - compact spacing
    const row2LabelY = row2Y;
    const row2LineY = row2Y + 10; // Space for signature
    const row2NameY = row2LineY + 4; // Name below the line
    const row2TitleY = row2NameY + 4; // Title below name

    // Safety check - ensure row2 doesn't exceed page boundaries
    if (row2TitleY > pageHeight - 10) {
      console.warn("Signature section too close to page bottom, adjusting...");
      // If we're still too close to bottom, we should have added a new page
    }

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(0, 0, 0);

    // Row 1, Column 1 - Prepared by (left)
    doc.text("Prepared by:", col1X + columnWidth / 2, row1LabelY, {
      align: "center",
    });
    doc.setLineWidth(0.5);
    doc.line(col1X, row1LineY, col1X + columnWidth, row1LineY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    const preparedName = preparedBy?.name || "PROGRAM DIRECTOR";
    doc.text(preparedName, col1X + columnWidth / 2, row1NameY, {
      align: "center",
    });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    const preparedTitle = preparedBy?.title || "Administrative Assistant";
    doc.text(preparedTitle, col1X + columnWidth / 2, row1TitleY, {
      align: "center",
    });

    // Row 1, Column 2 - Endorsed by (right)
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Endorsed by:", col2X + columnWidth / 2, row1LabelY, {
      align: "center",
    });
    doc.line(col2X, row1LineY, col2X + columnWidth, row1LineY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    const endorsedName = endorsedBy?.name || "DEAN NAME";
    doc.text(endorsedName, col2X + columnWidth / 2, row1NameY, {
      align: "center",
    });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    // Ensure Dean title is in proper case, not uppercase
    let endorsedTitle = endorsedBy?.title || "Dean";
    if (endorsedTitle === "DEAN") {
      endorsedTitle = "Dean";
    }
    doc.text(endorsedTitle, col2X + columnWidth / 2, row1TitleY, {
      align: "center",
    });

    // Row 2 - Approved by (centered) - VP from settings or fallback
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Approved by:", col3X + columnWidth / 2, row2LabelY, {
      align: "center",
    });
    doc.line(col3X, row2LineY, col3X + columnWidth, row2LineY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    const vpName = approvedBy?.name || "DR. AIDA S. RAMOS";
    doc.text(vpName, col3X + columnWidth / 2, row2NameY, {
      align: "center",
    });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    const vpTitle = approvedBy?.title || "VP for Academic Affairs and Research";
    doc.text(
      vpTitle,
      col3X + columnWidth / 2,
      row2TitleY,
      { align: "center" }
    );

    // Reset line width
    doc.setLineWidth(0.1);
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
      const tableElement = gridRef.current.querySelector("table");
      const elementToCapture = tableElement || gridRef.current;

      // Capture the grid
      const canvas = await html2canvas(elementToCapture, {
        scale: 2,
        logging: false,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");

      // Use full page dimensions with minimal margins
      const fullPageMargin = 10; // Smaller margin for full screen effect
      const availableWidth = pageWidth - 2 * fullPageMargin;
      const availableHeight = pageHeight - 2 * fullPageMargin;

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
      doc.addImage(imgData, "PNG", xOffset, yOffset, finalWidth, finalHeight);
    } catch (error) {
      console.error("Error capturing schedule grid:", error);
      // Continue without grid if capture fails
    }
  }

  // Add weekly schedule grid on second page (like section PDF)
  doc.addPage();
  addWeeklyScheduleGrid(doc, scheduleView.schedules, 20);

  return doc;
}

// Helper function
function formatDay(day: string): string {
  const dayMap: Record<string, string> = {
    MONDAY: "Monday",
    TUESDAY: "Tuesday",
    WEDNESDAY: "Wednesday",
    THURSDAY: "Thursday",
    FRIDAY: "Friday",
    SATURDAY: "Saturday",
    SUNDAY: "Sunday",
  };
  return dayMap[day.toUpperCase()] || day;
}

function formatSemester(semester: string): string {
  if (!semester) return "Current Semester";
  return semester
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase());
}

function mapDayAbbreviation(day: string): string {
  const dayMap: Record<string, string> = {
    monday: "MO",
    tuesday: "TU",
    wednesday: "WE",
    thursday: "TH",
    friday: "FR",
    saturday: "SA",
    sunday: "SU",
  };
  return dayMap[day.toLowerCase()] || day;
}

function addWeeklyScheduleGrid(doc: jsPDF, schedules: any[], startY: number) {
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const timeSlots = generateTimeSlots();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const availableWidth = pageWidth - 2 * margin;

  // Calculate cell dimensions to fit the page
  const timeColWidth = 26; // Wider for bigger time labels
  const dayCellWidth = (availableWidth - timeColWidth) / days.length;
  const cellHeight = 8.5; // Increased from 7 to 8.5 for better readability
  const headerHeight = 10; // Slightly bigger header

  // Add title for weekly schedule
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("WEEKLY SCHEDULE GRID", pageWidth / 2, startY - 5, {
    align: "center",
  });

  // Create grid header
  doc.setFontSize(11); // BIGGER header font
  doc.setFont("helvetica", "bold");

  // Time column header with darker background
  doc.setFillColor(220, 220, 220); // Darker header background
  doc.rect(margin, startY, timeColWidth, headerHeight, "FD");
  doc.setTextColor(20, 20, 20); // Very dark text for print
  doc.text("TIME", margin + timeColWidth / 2, startY + 7, { align: "center" });

  // Day headers with darker background
  days.forEach((day, index) => {
    const x = margin + timeColWidth + index * dayCellWidth;
    doc.setFillColor(220, 220, 220); // Darker header background
    doc.rect(x, startY, dayCellWidth, headerHeight, "FD");
    doc.setTextColor(20, 20, 20); // Very dark text for print
    doc.setFontSize(10); // Slightly smaller for day names to fit
    doc.text(day.toUpperCase(), x + dayCellWidth / 2, startY + 7, {
      align: "center",
    });
  });
  doc.setTextColor(0, 0, 0); // Reset text color

  // Draw grid
  doc.setFont("helvetica", "normal");

  // Calculate grid end position
  const gridEndY = startY + headerHeight + timeSlots.length * cellHeight;

  timeSlots.forEach((slot, slotIndex) => {
    const y = startY + headerHeight + slotIndex * cellHeight;

    // Time cell with darker background
    doc.setFillColor(230, 230, 230); // Darker gray background
    doc.rect(margin, y, timeColWidth, cellHeight, "FD");
    doc.setFontSize(10); // MUCH BIGGER - increased to 10 for time labels
    doc.setFont("helvetica", "bold"); // Bold for better visibility
    doc.setTextColor(30, 30, 30); // Darker text for print
    doc.text(slot, margin + timeColWidth / 2, y + 5.5, { align: "center" }); // Adjusted for 8.5 height
    doc.setFont("helvetica", "normal"); // Reset to normal
    doc.setTextColor(0, 0, 0); // Reset to black

    // Day cells
    days.forEach((day, dayIndex) => {
      const x = margin + timeColWidth + dayIndex * dayCellWidth;
      doc.setFillColor(255, 255, 255);
      doc.rect(x, y, dayCellWidth, cellHeight, "D");
    });
  });

  // Group schedules by time slot and day to handle overlaps
  const schedulesBySlot: Map<string, any[]> = new Map();

  // First pass: group all schedules by their time slots
  schedules.forEach((schedule) => {
    const dayIndex = days.findIndex(
      (d) => d.toUpperCase() === schedule.day.toUpperCase()
    );
    if (dayIndex === -1) return;

    const scheduleStartMinutes =
      parseInt(schedule.startTime.split(":")[0]) * 60 +
      parseInt(schedule.startTime.split(":")[1]);
    const scheduleEndMinutes =
      parseInt(schedule.endTime.split(":")[0]) * 60 +
      parseInt(schedule.endTime.split(":")[1]);

    // Add this schedule to each slot it occupies
    timeSlots.forEach((slot, slotIndex) => {
      const [time, period] = slot.split(" ");
      const [hourStr, minuteStr] = time.split(":");
      let hour = parseInt(hourStr);
      const minute = parseInt(minuteStr);

      if (period === "PM" && hour !== 12) hour += 12;
      if (period === "AM" && hour === 12) hour = 0;

      const slotMinutes = hour * 60 + minute;

      // Check if this schedule occupies this slot
      // Include the end time slot (use <= instead of <)
      if (slotMinutes >= scheduleStartMinutes && slotMinutes <= scheduleEndMinutes) {
        const key = `${dayIndex}-${slotIndex}`;
        if (!schedulesBySlot.has(key)) {
          schedulesBySlot.set(key, []);
        }
        schedulesBySlot.get(key)!.push({
          ...schedule,
          dayIndex,
          slotIndex,
          isStart: slotMinutes === scheduleStartMinutes,
          isEnd: slotMinutes === scheduleEndMinutes
        });
      }
    });
  });

  // Draw schedule blocks
  const drawnSchedules = new Set<string>();

  schedules.forEach((schedule) => {
    if (drawnSchedules.has(schedule.id)) return;

    const dayIndex = days.findIndex(
      (d) => d.toUpperCase() === schedule.day.toUpperCase()
    );
    if (dayIndex === -1) return;

    // Find time slots
    let startSlotIndex = -1;
    let endSlotIndex = -1;

    const scheduleStartMinutes =
      parseInt(schedule.startTime.split(":")[0]) * 60 +
      parseInt(schedule.startTime.split(":")[1]);
    const scheduleEndMinutes =
      parseInt(schedule.endTime.split(":")[0]) * 60 +
      parseInt(schedule.endTime.split(":")[1]);

    timeSlots.forEach((slot, index) => {
      const [time, period] = slot.split(" ");
      const [hourStr, minuteStr] = time.split(":");
      let hour = parseInt(hourStr);
      const minute = parseInt(minuteStr);

      if (period === "PM" && hour !== 12) hour += 12;
      if (period === "AM" && hour === 12) hour = 0;

      const slotMinutes = hour * 60 + minute;

      if (slotMinutes === scheduleStartMinutes) {
        startSlotIndex = index;
      }

      if (slotMinutes === scheduleEndMinutes) {
        endSlotIndex = index;
      }
    });

    if (startSlotIndex === -1) return;

    // Calculate duration in 30-minute slots
    const duration = (scheduleEndMinutes - scheduleStartMinutes) / 30;

    // Use full width for all schedules - no splitting
    const effectiveWidth = dayCellWidth;
    const xOffset = 0;

    // Calculate block height and position with 15-minute visual offsets
    // Each slot is 30 minutes, so 15 minutes = 50% of a slot = cellHeight/2
    const visualStartOffset = cellHeight / 2; // Start 15 minutes into first slot
    const visualEndExtension = cellHeight / 2; // End 15 minutes into end slot

    // Height spans from 15 minutes into start slot to 15 minutes into end slot
    const blockHeight = (duration * cellHeight) - visualStartOffset + visualEndExtension;

    const x = margin + timeColWidth + dayIndex * dayCellWidth + xOffset;
    // Y position starts 15 minutes (half slot) into the start time
    const y = startY + headerHeight + startSlotIndex * cellHeight + visualStartOffset;

    // Draw colored background based on delivery mode or overload status
    // Match colors from schedule-table-grid.tsx for consistency
    let fillColor: [number, number, number] = [219, 234, 254]; // bg-blue-100 for face-to-face (default)

    // Check if schedule is overload first - override any other color
    if (schedule.isOverload) {
      fillColor = [254, 226, 226]; // bg-red-100 for overload schedules
    } else {
      // Check modality field first (contains ONLINE, FACE_TO_FACE, etc.)
      // Fall back to deliveryMode if modality is not available
      const modality = (schedule as any).modality || schedule.deliveryMode || "FACE_TO_FACE";

      if (modality.includes("ONLINE")) {
        fillColor = [220, 252, 231]; // bg-green-100 for online
      } else if (modality.includes("HYBRID")) {
        fillColor = [204, 251, 241]; // bg-teal-100 for hybrid
      } else if (modality.includes("BLENDED")) {
        fillColor = [250, 232, 255]; // bg-fuchsia-100 for blended/flexible
      } else if (modality.includes("MODULAR")) {
        fillColor = [254, 249, 195]; // bg-yellow-100 for modular
      }
    }

    doc.setFillColor(...fillColor);
    doc.rect(x + 1, y + 1, effectiveWidth - 2, blockHeight - 2, "F");

    // Draw border
    doc.setDrawColor(100, 100, 100);
    doc.setLineWidth(0.3);
    doc.rect(x + 1, y + 1, effectiveWidth - 2, blockHeight - 2, "S");

    // Add text content based on block height with MUCH BIGGER text for print
    doc.setTextColor(0, 0, 0); // Pure black for better visibility
    const centerX = x + effectiveWidth / 2;

    // Calculate total content height first to center vertically
    const contentItems = [];
    let totalContentHeight = 0;
    const baseLineSpacing = Math.min(3.5, blockHeight * 0.15);

    // Determine what content to show based on block height
    if (blockHeight >= 5) {
      contentItems.push({ type: 'code', fontSize: Math.min(10, blockHeight * 0.8) });
      totalContentHeight += 4; // Approximate text height
    }
    if (blockHeight >= 10 && schedule.room) {
      contentItems.push({ type: 'room', fontSize: Math.min(8, blockHeight * 0.5) });
      totalContentHeight += baseLineSpacing + 3;
    }
    if (blockHeight >= 14 && schedule.faculty) {
      contentItems.push({ type: 'faculty', fontSize: Math.min(7, blockHeight * 0.4) });
      totalContentHeight += baseLineSpacing + 2.5;
    }
    if (blockHeight >= 18 && schedule.section) {
      contentItems.push({ type: 'section', fontSize: Math.min(7, blockHeight * 0.35) });
      totalContentHeight += baseLineSpacing + 2.5;
    }
    if (blockHeight >= 22) {
      contentItems.push({ type: 'modality', fontSize: 6 });
      totalContentHeight += baseLineSpacing + 2;
    }

    // Calculate starting Y position with consistent top padding
    // Add generous top padding for all cards
    const topPadding = 6; // Consistent 6 units of top padding for all cards

    let currentY = y + topPadding; // Start with consistent top padding

    // Render each content item
    contentItems.forEach((item) => {
      if (item.type === 'code') {
        doc.setFontSize(item.fontSize);
        doc.setFont("helvetica", "bold");
        const courseCode = schedule.courseCode || schedule.code || "N/A";
        const displayCode = courseCode.length > 8 ? courseCode.substring(0, 7) + "." : courseCode;
        doc.text(displayCode, centerX, currentY, { align: "center" });
        currentY += baseLineSpacing;
      }
      else if (item.type === 'room') {
        doc.setFontSize(item.fontSize);
        doc.setFont("helvetica", "bold");
        const roomName = schedule.room.length > 10 ? schedule.room.substring(0, 9) + "." : schedule.room;
        doc.text(roomName, centerX, currentY, { align: "center" });
        currentY += baseLineSpacing;
      }
      else if (item.type === 'faculty') {
        doc.setFontSize(item.fontSize);
        doc.setFont("helvetica", "normal");
        const facultyName = schedule.faculty.length > 12 ? schedule.faculty.substring(0, 11) + "." : schedule.faculty;
        doc.text(facultyName, centerX, currentY, { align: "center" });
        currentY += baseLineSpacing;
      }
      else if (item.type === 'section') {
        doc.setFontSize(item.fontSize);
        doc.setFont("helvetica", "normal");
        const sectionName = schedule.section.length > 10 ? schedule.section.substring(0, 9) + "." : schedule.section;
        doc.text(sectionName, centerX, currentY, { align: "center" });
        currentY += baseLineSpacing;
      }
      else if (item.type === 'modality') {
        doc.setFontSize(item.fontSize);
        doc.setFont("helvetica", "normal");
        // Check modality field first (contains ONLINE, FACE_TO_FACE, etc.)
        // Fall back to deliveryMode if modality is not available
        const modality = (schedule as any).modality || schedule.deliveryMode || "FACE_TO_FACE";
        let modalityText = "F2F";
        if (modality.includes("ONLINE")) modalityText = "Online";
        else if (modality.includes("HYBRID")) modalityText = "Hybrid";
        else if (modality.includes("BLENDED")) modalityText = "Blended";
        else if (modality.includes("MODULAR")) modalityText = "Modular";
        doc.text(modalityText, centerX, currentY, { align: "center" });
      }
    });

    drawnSchedules.add(schedule.id);
  });

  doc.setTextColor(0, 0, 0);

  // Add legend below the grid
  let legendY = gridEndY + 10;
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("Legend:", margin, legendY);

  const legendItems = [
    {
      color: [254, 226, 226] as [number, number, number],
      label: "Overload (OL)",
    },
    {
      color: [219, 234, 254] as [number, number, number],
      label: "Face to Face",
    },
    { color: [220, 252, 231] as [number, number, number], label: "Online" },
    { color: [204, 251, 241] as [number, number, number], label: "Hybrid" },
    { color: [254, 249, 195] as [number, number, number], label: "Modular" },
    { color: [250, 232, 255] as [number, number, number], label: "Blended/Flexible" },
  ];

  let legendX = margin + 20;
  doc.setFont("helvetica", "normal");

  legendItems.forEach((item, index) => {
    // Draw colored box
    doc.setFillColor(...item.color);
    doc.setDrawColor(100, 100, 100);
    doc.setLineWidth(0.2);
    doc.rect(legendX, legendY - 2, 4, 4, "FD");

    // Draw label
    doc.setTextColor(0, 0, 0);
    doc.text(item.label, legendX + 6, legendY);

    // Move to next item position
    legendX += 35;

    // Wrap to next line if needed
    if (index === 2) {
      legendX = margin + 20;
      legendY += 6;
    }
  });
}

function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let hour = 7; hour <= 20; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const h = hour === 12 ? 12 : hour % 12 || 12;
      const period = hour < 12 ? "AM" : "PM";
      const timeStr = `${h}:${minute.toString().padStart(2, "0")} ${period}`;
      slots.push(timeStr);
    }
  }
  return slots;
}
