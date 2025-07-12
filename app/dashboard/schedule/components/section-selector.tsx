"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users } from "lucide-react";
import { useSectionOptions } from "../hooks/use-dropdown-options";
import type { ScheduleConfig } from "./schedule-configuration";

interface SectionSelectorProps {
  config: ScheduleConfig;
  onSectionSelect: (sectionId: string) => void;
  compact?: boolean;
}

export function SectionSelector({ config, onSectionSelect, compact = false }: SectionSelectorProps) {
  const [selectedSection, setSelectedSection] = useState<string>("");
  
  const { data: sections = [], isLoading } = useSectionOptions(
    config.academicYear,
    config.semester
  );

  const handleSectionChange = (sectionId: string) => {
    setSelectedSection(sectionId);
    onSectionSelect(sectionId);
  };

  // Get semester display name
  const getSemesterLabel = () => {
    const semesterMap: Record<string, string> = {
      'FIRST_SEMESTER': 'First Semester',
      'SECOND_SEMESTER': 'Second Semester',
      'SUMMER': 'Summer',
      'INTERSESSION': 'Intersession'
    };
    return semesterMap[config.semester] || config.semester;
  };

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm font-medium flex-shrink-0">
          <Users className="h-4 w-4" />
          <span>Section:</span>
        </div>
        
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading sections...</span>
          </div>
        ) : sections.length === 0 ? (
          <div className="text-sm text-muted-foreground">
            No sections found
          </div>
        ) : (
          <div className="flex-1 flex items-center gap-3">
            <Select
              value={selectedSection}
              onValueChange={handleSectionChange}
            >
              <SelectTrigger className="h-9 flex-1">
                <SelectValue placeholder="Select a section" />
              </SelectTrigger>
              <SelectContent>
                {sections.map((section) => (
                  <SelectItem key={section.value} value={section.value}>
                    <div className="flex items-center gap-2">
                      <span>{section.label}</span>
                      {section.yearLevel && (
                        <Badge variant="outline" className="text-xs">
                          Y{section.yearLevel}
                        </Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-1 flex-shrink-0">
              <Badge variant="secondary" className="text-xs">{config.academicYear}</Badge>
              <Badge variant="secondary" className="text-xs">{getSemesterLabel()}</Badge>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Select Section
            </CardTitle>
            <CardDescription>
              Choose a section to view its schedule
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary">{config.academicYear}</Badge>
            <Badge variant="secondary">{getSemesterLabel()}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <Label htmlFor="section">Section</Label>
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : sections.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">
              No sections found for the selected criteria
            </div>
          ) : (
            <Select
              value={selectedSection}
              onValueChange={handleSectionChange}
            >
              <SelectTrigger id="section">
                <SelectValue placeholder="Select a section" />
              </SelectTrigger>
              <SelectContent>
                {sections.map((section) => (
                  <SelectItem key={section.value} value={section.value}>
                    <div className="flex items-center gap-2">
                      <span>{section.label}</span>
                      {section.yearLevel && (
                        <Badge variant="outline" className="text-xs">
                          Year {section.yearLevel}
                        </Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </CardContent>
    </Card>
  );
}