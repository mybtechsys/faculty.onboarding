"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Initialize state from URL params
  const [scheduleConfig, setScheduleConfig] = useState<ScheduleConfig | null>(() => {
    const curriculumId = searchParams.get("curriculum");
    const academicYear = searchParams.get("year");
    const semester = searchParams.get("semester");
    
    if (curriculumId && academicYear && semester) {
      return {
        curriculumId,
        academicYear,
        semester,
      };
    }
    return null;
  });
  
  const [selectedSection, setSelectedSection] = useState<string>(() => {
    return searchParams.get("section") || "";
  });
  
  const [showSections, setShowSections] = useState(() => {
    return !!scheduleConfig;
  });

  // Function to update URL parameters
  const updateURLParams = (params: Record<string, string | null>) => {
    const url = new URL(window.location.href);
    
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        url.searchParams.set(key, value);
      } else {
        url.searchParams.delete(key);
      }
    });
    
    router.push(url.pathname + url.search);
  };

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

    // Update URL with new configuration
    updateURLParams({
      curriculum: config.curriculumId,
      year: config.academicYear,
      semester: config.semester,
      section: curriculumChanged ? null : selectedSection || null,
    });

    // Reset section when curriculum changes
    if (curriculumChanged) {
      setSelectedSection("");
    }
  };

  const handleSectionSelect = (sectionId: string) => {
    console.log("Section selected:", sectionId);
    setSelectedSection(sectionId);
    
    // Update URL with section
    if (scheduleConfig) {
      updateURLParams({
        curriculum: scheduleConfig.curriculumId,
        year: scheduleConfig.academicYear,
        semester: scheduleConfig.semester,
        section: sectionId,
      });
    }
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
                initialConfig={scheduleConfig}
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
                    initialSection={selectedSection}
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
