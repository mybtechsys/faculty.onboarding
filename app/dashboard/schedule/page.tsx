"use client";

import { useState } from "react";
import { CalendarDays, ChevronRight, Settings } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ScheduleConfiguration,
  type ScheduleConfig,
} from "./components/schedule-configuration";
import { SectionSelector } from "./components/section-selector";
import { ScheduleDisplay } from "./components/schedule-display";

export default function SchedulePage() {
  const [scheduleConfig, setScheduleConfig] = useState<ScheduleConfig | null>(
    null
  );
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [showSections, setShowSections] = useState(false);

  const handleConfigurationComplete = (config: ScheduleConfig) => {
    // Check if curriculum changed
    const curriculumChanged =
      scheduleConfig && scheduleConfig.curriculumId !== config.curriculumId;

    console.log("Schedule Configuration Complete:", {
      previousConfig: scheduleConfig,
      newConfig: config,
      curriculumChanged,
    });

    setScheduleConfig(config);
    setShowSections(true);

    // Reset section when curriculum changes
    if (curriculumChanged) {
      setSelectedSection("");
    }
  };

  const handleSectionSelect = (sectionId: string) => {
    console.log("Section selected:", sectionId);
    setSelectedSection(sectionId);
  };

  const showSchedules = scheduleConfig && selectedSection;

  return (
    <div className="space-y-4">
      {/* Streamlined Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-primary" />
            Schedule Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {showSchedules
              ? "Viewing schedule for selected section"
              : "Select curriculum and section to view schedules"}
          </p>
        </div>
        {showSchedules && (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {scheduleConfig.academicYear}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {scheduleConfig.semester
                .replace(/_/g, " ")
                .toLowerCase()
                .replace(/\b\w/g, (l) => l.toUpperCase())}
            </Badge>
          </div>
        )}
      </div>

      {/* Unified Configuration Card with Visual Flow */}
      <Card className="overflow-hidden">
        {/* Header Bar */}
        <div className="bg-muted/30 px-4 py-2.5 border-b flex items-center gap-2">
          <Settings className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-medium">Schedule Configuration</h3>
          {showSections && (
            <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
              <span>Step 1 Complete</span>
              <ChevronRight className="h-3 w-3" />
              <span className="font-medium">Step 2: Select Section</span>
            </div>
          )}
        </div>

        {/* Configuration Content */}
        <div className="p-4">
          <div className="space-y-3">
            {/* Step 1: Configuration */}
            <div className={showSections ? "opacity-60" : ""}>
              <ScheduleConfiguration
                onConfigurationComplete={handleConfigurationComplete}
                compact={true}
              />
            </div>

            {/* Step 2: Section Selection */}
            {showSections && scheduleConfig && (
              <>
                <Separator />
                <div className="animate-in slide-in-from-top-2 duration-200">
                  <SectionSelector
                    config={scheduleConfig}
                    onSectionSelect={handleSectionSelect}
                    compact={true}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Schedule Display with Animation - Only show when section is selected */}
      {showSchedules && selectedSection && (
        <div className="animate-in slide-in-from-bottom-4 duration-300">
          <ScheduleDisplay
            config={scheduleConfig}
            sectionId={selectedSection}
          />
        </div>
      )}

      {/* Show message when configuration is complete but no section selected */}
      {scheduleConfig && showSections && !selectedSection && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <CalendarDays className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Section Selected</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Please select a section from the configuration above to view and
              manage its schedules.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
