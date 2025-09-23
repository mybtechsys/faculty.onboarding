"use client";

import { useState } from "react";
import { Printer, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface RoomExportMenuProps {
  roomNumber: string;
  location?: string;
  capacity?: number;
  schedules: any[];
  roomId: string;
}

export function RoomExportMenu({
  roomNumber,
  location,
  capacity,
  schedules,
  roomId,
}: RoomExportMenuProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePrint = async () => {
    if (schedules.length === 0) {
      toast.error("No schedules to export");
      return;
    }

    setIsProcessing(true);

    try {
      // Create PDF in landscape orientation
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      // Get page dimensions for centering
      const pageWidth = pdf.internal.pageSize.width; // 297mm for A4 landscape
      const pageHeight = pdf.internal.pageSize.height; // 210mm for A4 landscape

      // Just room name as title - centered with reduced top margin
      pdf.setFontSize(18);
      pdf.text(roomNumber, pageWidth / 2, 10, { // Reduced from 15 to 10
        align: "center",
      });

      // Prepare schedule data for the grid - ONLY 7AM to 9PM with 30-minute intervals
      const days = [
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
        "SUNDAY",
      ];
      const timeSlots = [];

      // Generate time slots from 7:00 AM to 9:00 PM with 30-minute intervals (29 slots total)
      for (let hour = 7; hour <= 21; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          // Stop at 9:00 PM (don't add 9:30 PM)
          if (hour === 21 && minute > 0) break;

          const displayHour = hour > 12 ? hour - 12 : hour;
          const period = hour >= 12 ? "PM" : "AM";
          const timeLabel = `${displayHour}:${minute
            .toString()
            .padStart(2, "0")} ${period}`;

          timeSlots.push({
            label: timeLabel,
            start: `${hour.toString().padStart(2, "0")}:${minute
              .toString()
              .padStart(2, "0")}`,
            end:
              minute === 30
                ? `${(hour + 1).toString().padStart(2, "0")}:00`
                : `${hour.toString().padStart(2, "0")}:30`,
          });
        }
      }

      // Debug: Log first few schedules to see the data structure
      console.log("Sample schedules:", schedules.slice(0, 3));

      // Log detailed structure of first schedule if exists
      if (schedules.length > 0) {
        console.log("First schedule detailed structure:", {
          schedule: schedules[0],
          fields: Object.keys(schedules[0]),
          modality: schedules[0].modality,
          code: schedules[0].code,
          subjectName: schedules[0].subjectName,
          facultyName: schedules[0].facultyName,
          roomName: schedules[0].roomName,
          sectionName: schedules[0].sectionName,
          day: schedules[0].day,
          timeFrom: schedules[0].timeFrom,
          timeTo: schedules[0].timeTo
        });
      }

      // Create a map to track which schedules have been rendered
      const renderedSchedules = new Set();

      // Create grid data with actual schedule cards
      const tableData = timeSlots.map((slot, slotIndex) => {
        const row = [slot.label]; // Time column

        days.forEach((day) => {
          // First, check if this slot is occupied by a schedule that started earlier
          const occupyingSchedule = schedules.find((s) => {
            // Check day match - use 'day' field from Schedule interface
            const schedDay = s.day.toUpperCase();
            if (schedDay !== day.toUpperCase()) return false;

            // Get schedule times - use timeFrom and timeTo from Schedule interface
            const schedStartTime = s.timeFrom;
            const schedEndTime = s.timeTo;
            if (!schedStartTime || !schedEndTime) return false;

            // Convert times to minutes
            const toMinutes = (time) => {
              const [hours, minutes] = time.split(":").map(Number);
              return hours * 60 + (minutes || 0);
            };

            const schedStart = toMinutes(schedStartTime);
            const schedEnd = toMinutes(schedEndTime);
            const slotStart = toMinutes(slot.start);
            const slotEnd = toMinutes(slot.end);

            // Check if schedule spans across this time slot
            return schedStart < slotEnd && schedEnd > slotStart;
          });

          // Find schedules that START in this time slot
          const startingSchedule = schedules.find((s) => {
            const schedDay = s.day.toUpperCase();
            if (schedDay !== day.toUpperCase()) return false;

            const schedStartTime = s.timeFrom;
            if (!schedStartTime) return false;

            const toMinutes = (time) => {
              const [hours, minutes] = time.split(":").map(Number);
              return hours * 60 + (minutes || 0);
            };

            const schedStart = toMinutes(schedStartTime);
            const slotStart = toMinutes(slot.start);

            // Check if schedule starts in this exact time slot
            return schedStart === slotStart;
          });

          if (startingSchedule) {
            // This is where the schedule starts - render the full content
            const schedule = startingSchedule;
            console.log(`Schedule starts at ${day} ${slot.label}:`, schedule);

            // Format modality display text - abbreviated like web display
            const modalityDisplay =
              schedule.modality === "FACE_TO_FACE"
                ? "F2F"
                : schedule.modality === "ONLINE"
                ? "Online"
                : schedule.modality === "HYBRID"
                ? "Hybrid"
                : schedule.modality === "MODULAR"
                ? "Modular"
                : schedule.modality === "BLENDED_FLEXIBLE"
                ? "Blended"
                : "F2F";

            // Get the right color based on modality (matching original legend)
            const getModalityColor = () => {
              const modality = schedule.modality?.toUpperCase() || "FACE_TO_FACE";
              switch (modality) {
                case "FACE_TO_FACE":
                  return [219, 234, 254]; // bg-blue-100
                case "ONLINE":
                  return [220, 252, 231]; // bg-green-100
                case "HYBRID":
                  return [243, 232, 255]; // bg-purple-100
                case "BLENDED_FLEXIBLE":
                  return [254, 235, 200]; // bg-orange-100
                case "MODULAR":
                  return [254, 249, 195]; // bg-yellow-100
                default:
                  return [243, 244, 246]; // bg-gray-100
              }
            };

            // Use exact fields from Schedule interface matching the web display
            const courseCode = schedule.code || "N/A"; // e.g., "FE 2" or "VR IBA 1"
            const facultyName = schedule.facultyName || ""; // e.g., "Mendoza, Catalino"
            const sectionName = schedule.sectionName || ""; // e.g., "BSMATH 4A"

            // Calculate how many 30-minute slots this schedule spans
            const toMinutes = (time) => {
              const [hours, minutes] = time.split(":").map(Number);
              return hours * 60 + (minutes || 0);
            };

            const schedStart = toMinutes(schedule.timeFrom);
            const schedEnd = toMinutes(schedule.timeTo);
            const durationMinutes = schedEnd - schedStart;
            const rowSpan = Math.ceil(durationMinutes / 30); // Number of 30-minute slots

            // Format EXACTLY as displayed on web cards:
            // Line 1: Course Code (e.g., "FE 2" or "VR IBA 1")
            // Line 2: Faculty Name (e.g., "Mendoza, Catalino")
            // Line 3: Section Name (e.g., "BSMATH 4A")
            // Line 4: Modality (e.g., "F2F")
            let cellContent = courseCode;
            if (facultyName) cellContent += `\n${facultyName}`;
            if (sectionName) cellContent += `\n${sectionName}`;
            cellContent += `\n${modalityDisplay}`;

            // Mark this schedule as rendered for this day
            const scheduleKey = `${day}-${schedule.id}`;
            renderedSchedules.add(scheduleKey);

            row.push({
              content: cellContent,
              rowSpan: rowSpan,
              isStartCell: true,
              schedule: schedule,
              fillColor: getModalityColor()
            });
          } else if (occupyingSchedule) {
            // This slot is occupied by a schedule that started earlier
            const scheduleKey = `${day}-${occupyingSchedule.id}`;

            // Check if we've already rendered this schedule
            if (renderedSchedules.has(scheduleKey)) {
              // This is a continuation cell - it will be handled by rowSpan
              row.push({
                isContinuation: true,
                schedule: occupyingSchedule
              });
            } else {
              // This shouldn't happen, but just in case
              row.push("");
            }
          } else {
            // Empty slot
            row.push("");
          }
        });

        return row;
      });

      // Process table data to handle rowSpan and objects properly
      const processedTableData = [];
      const spannedCells = {}; // Track which cells are spanned

      tableData.forEach((row, rowIndex) => {
        const processedRow = [];

        row.forEach((cell, colIndex) => {
          if (colIndex === 0) {
            // Time column - always add
            processedRow.push(cell);
          } else {
            // Check if this cell is spanned from above
            const cellKey = `${colIndex}`;
            if (spannedCells[cellKey] && spannedCells[cellKey] > rowIndex) {
              // This cell is covered by a rowSpan from above - skip it
              return;
            }

            if (typeof cell === "object") {
              if (cell.isStartCell && cell.content) {
                // This is the start of a schedule - add with rowSpan
                processedRow.push({
                  content: cell.content,
                  rowSpan: cell.rowSpan || 1,
                  styles: {
                    valign: 'middle',
                    halign: 'center',
                    fillColor: cell.fillColor || [243, 244, 246] // Use the fillColor from cell or default gray
                  }
                });

                // Mark cells below as spanned
                if (cell.rowSpan && cell.rowSpan > 1) {
                  spannedCells[cellKey] = rowIndex + cell.rowSpan;
                }
              } else if (cell.isContinuation) {
                // Skip continuation cells - they're handled by rowSpan
                return;
              } else {
                processedRow.push("");
              }
            } else {
              // Simple string cell
              processedRow.push(cell);
            }
          }
        });

        // Only add row if it has content (handles continuation rows)
        if (processedRow.length > 1) {
          processedTableData.push(processedRow);
        }
      });

      // Calculate table dimensions for centering
      const tableWidth = 28 + 33 * 7; // Time column + 7 day columns = 259mm
      const leftMargin = (pageWidth - tableWidth) / 2; // Center horizontally

      // Add the schedule grid - CENTERED ON PAGE
      autoTable(pdf, {
        head: [["TIME", ...days]],
        body: processedTableData,
        startY: 13, // Further reduced to move table up
        theme: "grid",
        margin: {
          top: 2, // Minimal top margin
          bottom: 2, // Minimal bottom margin
          left: leftMargin, // Calculated to center table
          right: leftMargin, // Equal margins for centering
        },
        tableWidth: tableWidth, // Fixed width
        styles: {
          fontSize: 6,
          cellPadding: 0.2, // Very minimal padding
          lineWidth: 0.1,
          lineColor: [180, 180, 180],
          textColor: [0, 0, 0],
          overflow: "hidden", // Don't wrap text
        },
        headStyles: {
          fillColor: [235, 235, 235],
          textColor: [0, 0, 0],
          fontStyle: "bold",
          fontSize: 13, // Font size 13 for header
          halign: "center",
          cellPadding: 0.5,
          minCellHeight: 6, // Slightly larger header height
        },
        columnStyles: {
          0: {
            cellWidth: 28, // Slightly smaller
            fontStyle: "bold",
            fillColor: [250, 250, 250],
            fontSize: 11, // Smaller but still readable
            halign: "center",
            cellPadding: 0.2,
          },
          1: { cellWidth: 33 }, // Monday
          2: { cellWidth: 33 }, // Tuesday
          3: { cellWidth: 33 }, // Wednesday
          4: { cellWidth: 33 }, // Thursday
          5: { cellWidth: 33 }, // Friday
          6: { cellWidth: 33 }, // Saturday
          7: { cellWidth: 33 }, // Sunday
        },
        bodyStyles: {
          valign: "middle",
          halign: "center",
          fontSize: 13, // Font size 13 as requested
          minCellHeight: 5.2, // Adjusted for 29 rows × 5.2mm = 150.8mm
          cellPadding: 0.5, // Reduced padding to fit
          lineColor: [200, 200, 200],
          overflow: "linebreak", // Allow text to wrap within cells
          textColor: [0, 0, 0],
        },
        didParseCell: function (data) {
          if (data.section === "body") {
            // Keep time column styling consistent
            if (data.column.index === 0) {
              data.cell.styles.fontSize = 13; // Font size 13 for time labels
              data.cell.styles.fontStyle = "bold";
              data.cell.styles.minCellHeight = 5.2; // Adjusted for 29 rows
            } else {
              // Check if this cell has custom styles from our processing
              const cellData = data.cell.raw;
              if (typeof cellData === "object" && cellData.rowSpan) {
                // This is a schedule cell with rowSpan
                data.cell.rowSpan = cellData.rowSpan;
                data.cell.styles.fontSize = 13; // Font size 13 as requested
                data.cell.styles.minCellHeight = 5.2; // Adjusted for 29 rows
                // Split content into array of lines for proper display
                const lines = cellData.content.split('\n');
                data.cell.text = lines;
                data.cell.styles.cellPadding = 0.5;
                data.cell.styles.lineHeight = 1.2; // Add line height for better spacing
                data.cell.styles.valign = 'middle';
                data.cell.styles.halign = 'center';

                // Apply the fillColor from our processing
                if (cellData.styles && cellData.styles.fillColor) {
                  data.cell.styles.fillColor = cellData.styles.fillColor;
                }
              } else if (data.cell.text.length > 0) {
                // Regular schedule cell without explicit rowSpan
                data.cell.styles.minCellHeight = 5.2; // Adjusted for 29 rows
                data.cell.styles.fontSize = 13; // Font size 13 as requested
                data.cell.styles.cellPadding = 0.5;
                data.cell.styles.lineHeight = 1.2;
                data.cell.styles.valign = 'middle';
                data.cell.styles.halign = 'center';
                const text = data.cell.raw as string;
                // Split text into lines for proper display
                if (typeof text === 'string' && text.includes('\n')) {
                  data.cell.text = text.split('\n');
                }

                // Use the original color scheme matching the legend
                if (text.includes("F2F")) {
                  data.cell.styles.fillColor = [219, 234, 254]; // bg-blue-100
                } else if (text.includes("Online")) {
                  data.cell.styles.fillColor = [220, 252, 231]; // bg-green-100
                } else if (text.includes("Hybrid")) {
                  data.cell.styles.fillColor = [243, 232, 255]; // bg-purple-100
                } else if (text.includes("Modular")) {
                  data.cell.styles.fillColor = [254, 249, 195]; // bg-yellow-100
                } else if (text.includes("Blended")) {
                  data.cell.styles.fillColor = [254, 235, 200]; // bg-orange-100
                } else if (text) {
                  data.cell.styles.fillColor = [243, 244, 246]; // bg-gray-100 for unknown
                }
              } else {
                // Empty cell
                data.cell.styles.minCellHeight = 5.2; // Adjusted for 29 rows
              }
            }
          }
        },
        showHead: "firstPage", // Only show header on first page
        pageBreak: "avoid", // Prevent page breaks
      });

      // Open PDF in new window for printing
      const pdfBlob = pdf.output("blob");
      const pdfUrl = URL.createObjectURL(pdfBlob);
      const printWindow = window.open(pdfUrl, "_blank");

      if (printWindow) {
        printWindow.addEventListener("load", () => {
          setTimeout(() => {
            printWindow.print();
          }, 100);
        });
        toast.success("Print preview opened");
      } else {
        // Fallback: download the PDF
        const link = document.createElement("a");
        link.href = pdfUrl;
        link.download = `${roomNumber.replace(/\s+/g, "_")}_schedule.pdf`;
        link.click();
        toast.info("Popup was blocked. Downloading PDF instead.");
      }
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      toast.error("Failed to generate schedule PDF");
    } finally {
      setIsProcessing(false);
    }
  };

  if (schedules.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={isProcessing}>
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Printing...
            </>
          ) : (
            <>
              <Printer className="mr-2 h-4 w-4" />
              Print Schedule
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handlePrint} disabled={isProcessing}>
          <Printer className="mr-2 h-4 w-4" />
          Print Room Schedule
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
