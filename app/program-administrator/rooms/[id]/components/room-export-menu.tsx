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
  academicYear?: string;
}

export function RoomExportMenu({
  roomNumber,
  location,
  capacity,
  schedules,
  roomId,
  academicYear,
}: RoomExportMenuProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePrint = async () => {
    if (schedules.length === 0) {
      toast.error("No schedules to export");
      return;
    }

    setIsProcessing(true);

    try {
      // Create PDF in landscape orientation (matching entity-schedule-pdf.ts approach)
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.width;
      const pageHeight = pdf.internal.pageSize.height;
      const margin = 15;
      const availableWidth = pageWidth - 2 * margin;

      // Add room title at the top
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.text(roomNumber, pageWidth / 2, 12, { align: "center" });

      // Add academic year if provided
      let startY = 18;
      if (academicYear) {
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        pdf.text(`Academic Year: ${academicYear}`, pageWidth / 2, 18, { align: "center" });
        startY = 24;
      }

      // Generate weekly schedule grid using the same approach as entity-schedule-pdf.ts
      addWeeklyScheduleGrid(pdf, schedules, startY);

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

// Copy the exact grid generation logic from entity-schedule-pdf.ts
function addWeeklyScheduleGrid(doc: jsPDF, schedules: any[], startY: number) {
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const timeSlots = generateTimeSlots();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const availableWidth = pageWidth - 2 * margin;

  // Calculate cell dimensions to fit the landscape page
  const timeColWidth = 26; // Wider for time labels
  const dayCellWidth = (availableWidth - timeColWidth) / days.length;

  // Calculate cell height to fit all slots on one page
  // Available height = pageHeight - startY - margin (no legend now)
  const availableHeight = pageHeight - startY - margin; // More space without legend
  const numberOfSlots = timeSlots.length; // 28 slots from 7:00 AM to 8:30 PM
  const headerHeight = 8; // Reduced header height
  const cellHeight = (availableHeight - headerHeight) / numberOfSlots; // Auto-calculate to fit

  // Create grid header
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");

  // Time column header
  doc.setFillColor(220, 220, 220);
  doc.rect(margin, startY, timeColWidth, headerHeight, "FD");
  doc.setTextColor(20, 20, 20);
  doc.text("TIME", margin + timeColWidth / 2, startY + 5.5, { align: "center" });

  // Day headers
  days.forEach((day, index) => {
    const x = margin + timeColWidth + index * dayCellWidth;
    doc.setFillColor(220, 220, 220);
    doc.rect(x, startY, dayCellWidth, headerHeight, "FD");
    doc.setTextColor(20, 20, 20);
    doc.setFontSize(10);
    doc.text(day.toUpperCase(), x + dayCellWidth / 2, startY + 5.5, {
      align: "center",
    });
  });
  doc.setTextColor(0, 0, 0);

  // Draw grid
  doc.setFont("helvetica", "normal");

  // Calculate grid end position
  const gridEndY = startY + headerHeight + timeSlots.length * cellHeight;

  timeSlots.forEach((slot, slotIndex) => {
    const y = startY + headerHeight + slotIndex * cellHeight;

    // Time cell
    doc.setFillColor(230, 230, 230);
    doc.rect(margin, y, timeColWidth, cellHeight, "FD");
    doc.setFontSize(8); // Smaller font for smaller cells
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 30, 30);
    doc.text(slot, margin + timeColWidth / 2, y + cellHeight * 0.65, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setTextColor(0, 0, 0);

    // Day cells
    days.forEach((day, dayIndex) => {
      const x = margin + timeColWidth + dayIndex * dayCellWidth;
      doc.setFillColor(255, 255, 255);
      doc.rect(x, y, dayCellWidth, cellHeight, "D");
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

    // Parse times
    const scheduleStartMinutes = parseTime(schedule.timeFrom);
    const scheduleEndMinutes = parseTime(schedule.timeTo);

    // Find starting slot index
    let startSlotIndex = -1;
    timeSlots.forEach((slot, index) => {
      const slotMinutes = parseTimeSlot(slot);
      if (slotMinutes === scheduleStartMinutes) {
        startSlotIndex = index;
      }
    });

    if (startSlotIndex === -1) return;

    // Calculate duration in 30-minute slots
    const duration = (scheduleEndMinutes - scheduleStartMinutes) / 30;

    // Calculate block position with visual offsets (like entity-schedule-pdf.ts)
    const visualStartOffset = cellHeight / 2; // Start 15 minutes into first slot
    const visualEndExtension = cellHeight / 2; // End 15 minutes into end slot

    // Height spans from 15 minutes into start slot to 15 minutes into end slot
    const blockHeight = (duration * cellHeight) - visualStartOffset + visualEndExtension;

    const x = margin + timeColWidth + dayIndex * dayCellWidth;
    const y = startY + headerHeight + startSlotIndex * cellHeight + visualStartOffset;

    // Draw colored background based on modality (matching screen colors)
    let fillColor: [number, number, number] = [219, 234, 254]; // Default FACE_TO_FACE - Blue (bg-blue-100)

    const modality = schedule.modality || "FACE_TO_FACE";
    if (modality === "ONLINE") {
      fillColor = [220, 252, 231]; // Green (bg-green-100)
    } else if (modality === "HYBRID") {
      fillColor = [204, 251, 241]; // Teal (bg-teal-100) - NOT PURPLE!
    } else if (modality === "BLENDED_FLEXIBLE") {
      fillColor = [250, 232, 255]; // Fuchsia (bg-fuchsia-100)
    } else if (modality === "MODULAR") {
      fillColor = [254, 249, 195]; // Yellow (bg-yellow-100)
    }

    doc.setFillColor(...fillColor);
    doc.rect(x + 1, y + 1, dayCellWidth - 2, blockHeight - 2, "F");

    // Draw border
    doc.setDrawColor(100, 100, 100);
    doc.setLineWidth(0.3);
    doc.rect(x + 1, y + 1, dayCellWidth - 2, blockHeight - 2, "S");

    // Add text content - BIGGER and CENTERED
    doc.setTextColor(0, 0, 0);
    const centerX = x + dayCellWidth / 2;

    // Calculate vertical centering
    const contentItems = [];

    // Determine what content to show and calculate total height
    if (blockHeight >= 3) contentItems.push('code');
    if (blockHeight >= 8 && schedule.facultyName) contentItems.push('faculty');
    if (blockHeight >= 12 && schedule.sectionName) contentItems.push('section');
    if (blockHeight >= 16) contentItems.push('modality');

    // Calculate spacing between items
    const lineSpacing = Math.min(4, blockHeight / (contentItems.length + 1));

    // Start position for vertically centered content
    const totalContentHeight = contentItems.length * lineSpacing;
    let currentY = y + (blockHeight - totalContentHeight) / 2 + lineSpacing;

    // Course code - BIGGER FONT
    if (contentItems.includes('code')) {
      const fontSize = Math.min(12, blockHeight * 0.5); // Much bigger
      doc.setFontSize(fontSize);
      doc.setFont("helvetica", "bold");
      const code = schedule.code || "N/A";
      const displayCode = code.length > 10 ? code.substring(0, 9) + "." : code;
      doc.text(displayCode, centerX, currentY, { align: "center" });
      currentY += lineSpacing;
    }

    // Faculty name - BIGGER FONT
    if (contentItems.includes('faculty')) {
      const fontSize = Math.min(10, blockHeight * 0.4); // Much bigger
      doc.setFontSize(fontSize);
      doc.setFont("helvetica", "normal");
      const facultyName = schedule.facultyName.length > 15
        ? schedule.facultyName.substring(0, 14) + "."
        : schedule.facultyName;
      doc.text(facultyName, centerX, currentY, { align: "center" });
      currentY += lineSpacing;
    }

    // Section name - BIGGER FONT
    if (contentItems.includes('section')) {
      const fontSize = Math.min(9, blockHeight * 0.35); // Much bigger
      doc.setFontSize(fontSize);
      doc.setFont("helvetica", "normal");
      const sectionName = schedule.sectionName.length > 12
        ? schedule.sectionName.substring(0, 11) + "."
        : schedule.sectionName;
      doc.text(sectionName, centerX, currentY, { align: "center" });
      currentY += lineSpacing;
    }

    // Modality - BIGGER FONT
    if (contentItems.includes('modality')) {
      doc.setFontSize(8); // Much bigger
      doc.setFont("helvetica", "normal");
      let modalityText = "F2F";
      if (modality === "ONLINE") modalityText = "Online";
      else if (modality === "HYBRID") modalityText = "Hybrid";
      else if (modality === "BLENDED_FLEXIBLE") modalityText = "Blended";
      else if (modality === "MODULAR") modalityText = "Modular";
      doc.text(modalityText, centerX, currentY, { align: "center" });
    }

    drawnSchedules.add(schedule.id);
  });

  doc.setTextColor(0, 0, 0);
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

function parseTime(timeStr: string): number {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + (minutes || 0);
}

function parseTimeSlot(slot: string): number {
  const [time, period] = slot.split(" ");
  const [hourStr, minuteStr] = time.split(":");
  let hour = parseInt(hourStr);
  const minute = parseInt(minuteStr);

  if (period === "PM" && hour !== 12) hour += 12;
  if (period === "AM" && hour === 12) hour = 0;

  return hour * 60 + minute;
}