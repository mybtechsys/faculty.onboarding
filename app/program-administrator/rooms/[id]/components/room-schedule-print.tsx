"use client";

import { forwardRef } from "react";
import { ScheduleTableGrid } from "@/app/dashboard/schedule/components/schedule-table-grid";

interface RoomSchedulePrintProps {
  roomNumber: string;
  location?: string;
  capacity?: number;
  schedules: any[];
}

export const RoomSchedulePrint = forwardRef<HTMLDivElement, RoomSchedulePrintProps>(
  ({ roomNumber, location, capacity, schedules }, ref) => {
    return (
      <div ref={ref} className="print-container">
        {/* Print-specific styles */}
        <style jsx>{`
          @media print {
            .print-container {
              width: 100% !important;
              height: 100% !important;
              margin: 0 !important;
              padding: 15px !important;
              font-size: 11px !important;
            }

            @page {
              size: landscape;
              margin: 0.3in;
            }

            body {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }

            .room-header {
              text-align: center;
              margin-bottom: 15px;
              border-bottom: 2px solid #000;
              padding-bottom: 8px;
            }

            .room-title {
              font-size: 20px !important;
              font-weight: bold;
              margin-bottom: 4px;
            }

            .room-details {
              font-size: 12px !important;
              color: #666;
            }

            .schedule-grid {
              width: 100% !important;
              font-size: 9px !important;
            }

            .schedule-grid th {
              background-color: #f8f9fa !important;
              color: #000 !important;
              border: 1px solid #000 !important;
              padding: 3px !important;
              font-weight: bold !important;
              height: 25px !important;
            }

            .schedule-grid td {
              border: 1px solid #000 !important;
              padding: 2px !important;
              vertical-align: top !important;
              height: 35px !important;
              font-size: 8px !important;
            }

            .schedule-grid .time-column {
              width: 60px !important;
              font-weight: bold !important;
              background-color: #f8f9fa !important;
            }

            /* Compact schedule items */
            .schedule-item {
              font-size: 7px !important;
              line-height: 1.1 !important;
              padding: 1px 2px !important;
              margin: 0 !important;
            }

            /* Preserve modality colors in print */
            /* HYBRID - Teal */
            .bg-teal-100 {
              background-color: #ccfbf1 !important;
            }
            .border-teal-400 {
              border-color: #2dd4bf !important;
            }
            .text-teal-900 {
              color: #134e4a !important;
            }

            /* MODULAR - Yellow */
            .bg-yellow-100 {
              background-color: #fef9c3 !important;
            }
            .border-yellow-400 {
              border-color: #facc15 !important;
            }
            .text-yellow-900 {
              color: #713f12 !important;
            }

            /* ONLINE - Green */
            .bg-green-100 {
              background-color: #dcfce7 !important;
            }
            .border-green-400 {
              border-color: #4ade80 !important;
            }
            .text-green-900 {
              color: #14532d !important;
            }

            /* FACE_TO_FACE - Blue */
            .bg-blue-100 {
              background-color: #dbeafe !important;
            }
            .border-blue-400 {
              border-color: #60a5fa !important;
            }
            .text-blue-900 {
              color: #1e3a8a !important;
            }

            /* BLENDED_FLEXIBLE - Fuchsia */
            .bg-fuchsia-100 {
              background-color: #fae8ff !important;
            }
            .border-fuchsia-400 {
              border-color: #e879f9 !important;
            }
            .text-fuchsia-900 {
              color: #701a75 !important;
            }

            /* FORWARDED - Purple */
            .bg-purple-100 {
              background-color: #f3e8ff !important;
            }
            .border-purple-400 {
              border-color: #c084fc !important;
            }
            .text-purple-900 {
              color: #581c87 !important;
            }

            /* FORWARDED (alternate) - Amber */
            .bg-amber-100 {
              background-color: #fef3c7 !important;
            }
            .border-amber-400 {
              border-color: #fbbf24 !important;
            }
            .text-amber-900 {
              color: #78350f !important;
            }

            /* Hide non-essential elements when printing */
            .no-print {
              display: none !important;
            }
          }
        `}</style>

        {/* Header Section */}
        <div className="room-header">
          <h1 className="room-title">
            Room Schedule - {roomNumber}
          </h1>
          <div className="room-details">
            {location && <span>Location: {location}</span>}
            {capacity && (
              <>
                {location && " • "}
                <span>Capacity: {capacity}</span>
              </>
            )}
            {schedules.length > 0 && (
              <>
                {(location || capacity) && " • "}
                <span>{schedules.length} Classes Scheduled</span>
              </>
            )}
          </div>
        </div>

        {/* Schedule Grid Section */}
        <div className="schedule-grid">
          {schedules.length > 0 ? (
            <ScheduleTableGrid
              schedules={schedules}
              viewOnlyMode={true}
              onScheduleClick={() => {}} // No action needed for print
              printMode={true} // Pass print mode if supported
              timeRange={{ start: "07:00", end: "21:00" }} // 7AM to 9PM only
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-lg font-medium">No schedules found</p>
              <p className="text-sm mt-2">
                {roomNumber} has no scheduled classes
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-xs text-gray-500">
          Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
        </div>
      </div>
    );
  }
);

RoomSchedulePrint.displayName = "RoomSchedulePrint";