"use client";

import { useState } from "react";
import { useScheduleContext } from "./schedule-context";
import { ScheduleHeader } from "./components/schedule-header";
import { ScheduleFilters } from "./components/schedule-filters";
import { ScheduleViewToggle } from "./components/schedule-view-toggle";
import { ScheduleCalendarView } from "./views/schedule-calendar-view";
import { ScheduleTableView } from "./views/schedule-table-view";
import { ScheduleStats } from "./components/schedule-stats";
import { Skeleton } from "@/components/ui/skeleton";

export function ScheduleContainer() {
  const { config, schedules, viewData, isLoading, error } = useScheduleContext();
  const [viewMode, setViewMode] = useState<'calendar' | 'table'>(config.ui.defaultView);

  if (error) {
    // Check if it's a 404 or backend not implemented error
    const is404 = error.message?.includes('404') || error.response?.status === 404;
    const is500 = error.message?.includes('500') || error.response?.status === 500;
    
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-muted-foreground mb-2">
            {is404 ? 'No schedules found' : is500 ? 'Schedule view not available' : 'Failed to load schedules'}
          </p>
          <p className="text-sm text-muted-foreground">
            {is404 
              ? 'There are no schedules assigned yet.' 
              : is500 
              ? 'The schedule view feature may not be implemented yet.'
              : error.message || 'Please try again later.'}
          </p>
        </div>
      </div>
    );
  }

  // Extract schedules from viewData if available (for entity views)
  const displaySchedules = viewData?.schedules || schedules || [];

  return (
    <div className="space-y-6">
      {/* Header with title and actions */}
      <ScheduleHeader />

      {/* Stats (if enabled) */}
      {config.ui.showStats && viewData?.metadata && (
        <ScheduleStats metadata={viewData.metadata} />
      )}

      {/* Filters (if enabled) */}
      {config.ui.showFilters && <ScheduleFilters />}

      {/* View Toggle (if enabled) */}
      {config.features.allowViewToggle && (
        <div className="flex justify-between items-center">
          <div className="text-sm text-muted-foreground">
            {isLoading ? (
              <Skeleton className="h-4 w-32" />
            ) : (
              `${displaySchedules.length} schedule${displaySchedules.length !== 1 ? 's' : ''} found`
            )}
          </div>
          <ScheduleViewToggle value={viewMode} onChange={setViewMode} />
        </div>
      )}

      {/* Schedule Display */}
      {isLoading ? (
        <div className="space-y-4">
          {viewMode === 'calendar' ? (
            <div className="grid grid-cols-8 gap-2">
              {Array.from({ length: 48 }).map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : (
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16" />
            ))
          )}
        </div>
      ) : (
        <>
          {viewMode === 'calendar' ? (
            <ScheduleCalendarView schedules={displaySchedules} />
          ) : (
            <ScheduleTableView schedules={displaySchedules} />
          )}
        </>
      )}
    </div>
  );
}