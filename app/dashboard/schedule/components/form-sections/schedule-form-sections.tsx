// Reusable form sections for schedule dialogs
import { 
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SearchableSelect,
  SearchableSelectOption,
} from "@/components/ui/searchable-select";
import { Badge } from "@/components/ui/badge";
import { YearLevelLabels } from "@/lib/constants/enums";
import { MapPin, User, BookOpen } from "lucide-react";
import type { Control } from "react-hook-form";

interface AcademicInfoSectionProps {
  control: Control<any>;
  curriculumOptions: SearchableSelectOption[];
  academicYearOptions: { value: string; label: string }[];
  semesterOptions: { value: string; label: string }[];
  isLoading?: {
    curriculums?: boolean;
    academicYears?: boolean;
  };
}

export function AcademicInfoSection({
  control,
  curriculumOptions,
  academicYearOptions,
  semesterOptions,
  isLoading = {},
}: AcademicInfoSectionProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium">Academic Information</h3>

      <FormField
        control={control}
        name="curriculumId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Curriculum</FormLabel>
            <FormControl>
              <SearchableSelect
                options={curriculumOptions}
                value={field.value}
                onValueChange={field.onChange}
                placeholder={
                  isLoading.curriculums
                    ? "Loading..."
                    : "Select curriculum"
                }
                disabled={isLoading.curriculums}
              />
            </FormControl>
            <FormDescription>
              Optional: Filter courses by program
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          control={control}
          name="academicYear"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Academic Year</FormLabel>
              <Select
                onValueChange={field.onChange}
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="e.g. 2024-2025" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {academicYearOptions.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="semester"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Semester</FormLabel>
              <Select
                onValueChange={field.onChange}
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="e.g. First Semester" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {semesterOptions.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}

interface SectionSelectorProps {
  control: Control<any>;
  sections: SearchableSelectOption[];
  isLoading?: boolean;
}

export function SectionSelector({
  control,
  sections,
  isLoading = false,
}: SectionSelectorProps) {
  return (
    <FormField
      control={control}
      name="sectionId"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Section</FormLabel>
          <Select
            onValueChange={field.onChange}
            value={field.value}
            disabled={isLoading}
          >
            <FormControl>
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    isLoading
                      ? "Loading sections..."
                      : sections && sections.length === 0
                      ? "No sections available"
                      : "Select a section"
                  }
                />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {sections && sections.length > 0 ? (
                sections.map((section: any) => (
                  <SelectItem
                    key={section.value}
                    value={section.value}
                  >
                    <div className="flex flex-col gap-1 py-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            {section.label}
                          </span>
                          {section.yearLevel && (
                            <Badge
                              variant="outline"
                              className="text-xs"
                            >
                              {YearLevelLabels[section.yearLevel] || section.yearLevel}
                            </Badge>
                          )}
                        </div>
                        {section.scheduleCount !== undefined && (
                          <Badge
                            variant={
                              section.scheduleCount > 0
                                ? "default"
                                : "secondary"
                            }
                            className="text-xs ml-2"
                          >
                            {section.scheduleCount}{" "}
                            {section.scheduleCount === 1
                              ? "schedule"
                              : "schedules"}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        {section.room && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            <span>
                              {section.room.roomNumber || "No room"}
                            </span>
                          </div>
                        )}
                        {section.faculty && (
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            <span>
                              {section.faculty.name || "No faculty"}
                            </span>
                          </div>
                        )}
                        {section.course && (
                          <div className="flex items-center gap-1">
                            <BookOpen className="h-3 w-3" />
                            <span>
                              {section.course.code ||
                                section.course.name ||
                                "No course"}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </SelectItem>
                ))
              ) : (
                <SelectItem
                  key="no-sections"
                  value="no-sections"
                  disabled
                >
                  {isLoading
                    ? "Loading..."
                    : "No sections found"}
                </SelectItem>
              )}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}