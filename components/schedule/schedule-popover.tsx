'use client';

import React from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Clock, 
  MapPin, 
  User, 
  Users, 
  BookOpen,
  X,
  Edit,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatTimeRange } from '@/lib/utils/time-format';

export interface ScheduleDetails {
  id: string;
  courseCode: string;
  courseName: string;
  section?: string;
  room?: string;
  faculty?: string;
  startTime: string;
  endTime: string;
  day: string;
  enrolledStudents?: number;
  capacity?: number;
  deliveryMode?: string;
  color?: string;
}

interface SchedulePopoverProps {
  schedule: ScheduleDetails;
  children: React.ReactNode;
  onEdit?: (schedule: ScheduleDetails) => void;
  onDelete?: (scheduleId: string) => void;
}

export function SchedulePopover({ 
  schedule, 
  children,
  onEdit,
  onDelete 
}: SchedulePopoverProps) {
  const [open, setOpen] = React.useState(false);

  const getBorderColor = (color?: string) => {
    if (!color) return 'border-blue-500';
    const match = color.match(/border-(\w+)-500/);
    return match ? `border-${match[1]}-500` : 'border-blue-500';
  };

  const getBackgroundColor = (color?: string) => {
    if (!color) return 'bg-blue-500';
    const match = color.match(/bg-(\w+)-50/);
    return match ? `bg-${match[1]}-500` : 'bg-blue-500';
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {children}
      </PopoverTrigger>
      <PopoverContent 
        className="w-80 p-0" 
        align="start"
        sideOffset={5}
      >
        <div className={cn("h-2", getBackgroundColor(schedule.color))} />
        
        <div className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{schedule.courseCode}</h3>
              <p className="text-sm text-gray-600">{schedule.courseName}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 -mr-2 -mt-2"
              onClick={() => setOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Clock className="h-4 w-4 text-gray-400" />
              <div>
                <div className="font-medium">{schedule.day}</div>
                <div className="text-gray-600">
                  {formatTimeRange(schedule.startTime, schedule.endTime)}
                </div>
              </div>
            </div>

            {schedule.room && (
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="h-4 w-4 text-gray-400" />
                <div>
                  <div className="font-medium">{schedule.room}</div>
                  {schedule.deliveryMode && (
                    <div className="text-gray-600">{schedule.deliveryMode}</div>
                  )}
                </div>
              </div>
            )}

            {schedule.faculty && (
              <div className="flex items-center gap-3 text-sm">
                <User className="h-4 w-4 text-gray-400" />
                <div className="font-medium">{schedule.faculty}</div>
              </div>
            )}

            {schedule.section && (
              <div className="flex items-center gap-3 text-sm">
                <BookOpen className="h-4 w-4 text-gray-400" />
                <div className="font-medium">{schedule.section}</div>
              </div>
            )}

            {(schedule.enrolledStudents !== undefined || schedule.capacity !== undefined) && (
              <div className="flex items-center gap-3 text-sm">
                <Users className="h-4 w-4 text-gray-400" />
                <div>
                  <div className="font-medium">
                    {schedule.enrolledStudents ?? 0} / {schedule.capacity ?? 0} students
                  </div>
                  {schedule.enrolledStudents && schedule.capacity && (
                    <div className="mt-1">
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full transition-all",
                            getBackgroundColor(schedule.color)
                          )}
                          style={{ 
                            width: `${(schedule.enrolledStudents / schedule.capacity) * 100}%` 
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {(onEdit || onDelete) && (
            <>
              <Separator className="my-4" />
              <div className="flex gap-2">
                {onEdit && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      onEdit(schedule);
                      setOpen(false);
                    }}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                )}
                {onDelete && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => {
                      onDelete(schedule.id);
                      setOpen(false);
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}