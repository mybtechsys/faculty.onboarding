"use client";

import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { useFacultyOptions, useRoomOptions, useSectionOptions } from "../hooks/use-dropdown-options";
import { useAcademicYears } from "../hooks/use-academic-years";

export interface ScheduleViewerFilter {
  type: 'faculty' | 'room' | 'section';
  id: string;
  semester?: string;
  academicYear?: string;
}

interface ScheduleViewerFiltersProps {
  onFilterChange: (filter: ScheduleViewerFilter | null) => void;
  defaultFilter?: ScheduleViewerFilter;
}

export function ScheduleViewerFilters({ onFilterChange, defaultFilter }: ScheduleViewerFiltersProps) {
  const [filterType, setFilterType] = useState<'faculty' | 'room' | 'section'>(
    defaultFilter?.type || 'faculty'
  );
  const [selectedId, setSelectedId] = useState<string>(defaultFilter?.id || '');
  const [semester, setSemester] = useState<string>(defaultFilter?.semester || 'all');
  const [academicYear, setAcademicYear] = useState<string>(defaultFilter?.academicYear || 'all');

  // Fetch dropdown options
  const { data: faculties = [], isLoading: facultiesLoading } = useFacultyOptions();
  const { data: rooms = [], isLoading: roomsLoading } = useRoomOptions();
  const { data: sections = [], isLoading: sectionsLoading } = useSectionOptions(
    academicYear !== 'all' ? academicYear : undefined,
    semester !== 'all' ? semester : undefined
  );
  
  // Define semester options
  const semesters = [
    { value: 'FIRST_SEMESTER', label: 'First Semester' },
    { value: 'SECOND_SEMESTER', label: 'Second Semester' },
    { value: 'SUMMER', label: 'Summer' },
    { value: 'INTERSESSION', label: 'Intersession' }
  ];
  
  const { 
    data: academicYears, 
    isLoading: yearsLoading 
  } = useAcademicYears();

  // Get options based on filter type
  const getOptions = () => {
    switch (filterType) {
      case 'faculty':
        return faculties || [];
      case 'room':
        return rooms || [];
      case 'section':
        return sections || [];
      default:
        return [];
    }
  };

  // Get label for select placeholder
  const getSelectLabel = () => {
    switch (filterType) {
      case 'faculty':
        return 'Select Faculty';
      case 'room':
        return 'Select Room';
      case 'section':
        return 'Select Section';
    }
  };

  // Handle filter application
  const handleApplyFilter = () => {
    if (!selectedId) {
      onFilterChange(null);
      return;
    }

    const filter: ScheduleViewerFilter = {
      type: filterType,
      id: selectedId,
      semester: semester === 'all' ? undefined : semester,
      academicYear: academicYear === 'all' ? undefined : academicYear,
    };

    onFilterChange(filter);
  };

  // Handle clear filter
  const handleClearFilter = () => {
    setSelectedId('');
    setSemester('all');
    setAcademicYear('all');
    onFilterChange(null);
  };

  // Reset selected ID when filter type changes
  useEffect(() => {
    setSelectedId('');
  }, [filterType]);

  const options = getOptions();
  const isLoading = facultiesLoading || roomsLoading || sectionsLoading || yearsLoading;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Schedule Viewer Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filter Type Selection */}
        <div className="space-y-2">
          <Label>View Schedule By</Label>
          <RadioGroup
            value={filterType}
            onValueChange={(value) => setFilterType(value as 'faculty' | 'room' | 'section')}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="faculty" id="faculty" />
              <Label htmlFor="faculty" className="font-normal cursor-pointer">
                Faculty Member
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="room" id="room" />
              <Label htmlFor="room" className="font-normal cursor-pointer">
                Room
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="section" id="section" />
              <Label htmlFor="section" className="font-normal cursor-pointer">
                Section
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Selection Dropdown */}
        <div className="space-y-2">
          <Label>{getSelectLabel()}</Label>
          <Select
            value={selectedId}
            onValueChange={setSelectedId}
            disabled={isLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder={isLoading ? "Loading..." : getSelectLabel()} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Additional Filters */}
        <div className="grid grid-cols-2 gap-4">
          {/* Semester Filter */}
          <div className="space-y-2">
            <Label>Semester (Optional)</Label>
            <Select
              value={semester}
              onValueChange={setSemester}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Semesters" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Semesters</SelectItem>
                {semesters?.map((sem) => (
                  <SelectItem key={sem.value} value={sem.value}>
                    {sem.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Academic Year Filter */}
          <div className="space-y-2">
            <Label>Academic Year (Optional)</Label>
            <Select
              value={academicYear}
              onValueChange={setAcademicYear}
              disabled={yearsLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Years" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {academicYears?.map((year) => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button 
            onClick={handleApplyFilter}
            disabled={!selectedId}
            className="flex-1"
          >
            Apply Filter
          </Button>
          <Button
            variant="outline"
            onClick={handleClearFilter}
            disabled={!selectedId && semester === 'all' && academicYear === 'all'}
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}