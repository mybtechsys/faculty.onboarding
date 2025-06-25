'use client';

import React from 'react';
import { ScheduleViewItem } from '@/lib/types/schedule';
import { transformScheduleToGrid, ScheduleGrid } from '@/lib/utils/schedule-grid-transformer';
import { cn } from '@/lib/utils';

interface ScheduleTableProps {
  schedules: ScheduleViewItem[];
  entityType: 'FACULTY' | 'ROOM' | 'SECTION';
  className?: string;
}

export function ScheduleTable({ schedules, entityType, className }: ScheduleTableProps) {
  const grid: ScheduleGrid = transformScheduleToGrid(schedules);

  const getDeliveryModeColor = (mode: string) => {
    switch (mode?.toLowerCase()) {
      case 'online':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'face to face':
      case 'f2f':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'hybrid':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getContextualInfo = (item: ScheduleViewItem) => {
    switch (entityType) {
      case 'FACULTY':
        return item.room || 'TBA';
      case 'ROOM':
        return item.faculty || 'TBA';
      case 'SECTION':
        return `${item.faculty || 'TBA'} - ${item.room || 'TBA'}`;
      default:
        return '';
    }
  };

  return (
    <div className={cn('w-full overflow-auto', className)}>
      <table className="w-full border-collapse bg-white">
        <thead>
          <tr>
            <th className="border border-gray-300 bg-gray-50 px-4 py-2 text-left font-semibold">
              TIME
            </th>
            {grid.days.map((day) => (
              <th
                key={day}
                className="border border-gray-300 bg-gray-50 px-4 py-2 text-center font-semibold"
              >
                {day.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.timeSlots.map((slot) => (
            <tr key={slot.time}>
              <td className="border border-gray-300 bg-gray-50 px-4 py-2 text-sm font-medium">
                {slot.time}
              </td>
              {grid.days.map((day) => {
                const cell = grid.grid[day][slot.time];
                
                if (cell.rowSpan === 0) {
                  return null;
                }
                
                if (cell.isEmpty) {
                  return (
                    <td
                      key={`${day}-${slot.time}`}
                      className="border border-gray-300 bg-white"
                    />
                  );
                }
                
                return (
                  <td
                    key={`${day}-${slot.time}`}
                    rowSpan={cell.rowSpan}
                    className={cn(
                      'border border-gray-300 p-2 text-xs',
                      getDeliveryModeColor(cell.deliveryMode || '')
                    )}
                  >
                    <div className="space-y-1">
                      <div className="font-semibold">{cell.courseCode}</div>
                      <div className="text-xs">{getContextualInfo(cell as any)}</div>
                      {cell.section && <div className="text-xs">{cell.section}</div>}
                      {cell.studentGroup && <div className="text-xs">{cell.studentGroup}</div>}
                      {cell.deliveryMode && (
                        <div className="text-[10px] italic">
                          {cell.deliveryMode}
                        </div>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}