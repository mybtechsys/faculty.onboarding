"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { mapEnumValue, EnumType } from "./enum-mappers";

interface EnumLabelProps {
  type: EnumType;
  value: string | null | undefined;
  variant?: "default" | "secondary" | "destructive" | "outline";
  className?: string;
  showBadge?: boolean;
}

export function EnumLabel({
  type,
  value,
  variant = "default",
  className,
  showBadge = false,
}: EnumLabelProps) {
  const label = mapEnumValue(type, value);

  if (showBadge) {
    return (
      <Badge variant={variant} className={className}>
        {label}
      </Badge>
    );
  }

  return <span className={cn("text-sm", className)}>{label}</span>;
}

// Specialized components for specific enum types with predefined styling

interface StatusLabelProps {
  value: string | null | undefined;
  showBadge?: boolean;
  className?: string;
}

export function StatusLabel({ value, showBadge = true, className }: StatusLabelProps) {
  const isActive = value === "ACTIVE";
  const variant = isActive ? "default" : "secondary";
  
  return (
    <EnumLabel
      type="status"
      value={value}
      variant={variant}
      showBadge={showBadge}
      className={cn(
        isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800",
        className
      )}
    />
  );
}

interface FacultyTypeLabel {
  value: string | null | undefined;
  showBadge?: boolean;
  className?: string;
}

export function FacultyTypeLabel({ value, showBadge = true, className }: FacultyTypeLabel) {
  const colorMap: Record<string, string> = {
    FULL_TIME: "bg-blue-100 text-blue-800",
    PART_TIME: "bg-purple-100 text-purple-800",
    ADJUNCT: "bg-yellow-100 text-yellow-800",
    VISITING: "bg-orange-100 text-orange-800",
    EMERITUS: "bg-green-100 text-green-800",
  };

  const colorClass = value ? colorMap[value] || "" : "";

  return (
    <EnumLabel
      type="facultyType"
      value={value}
      showBadge={showBadge}
      className={cn(colorClass, className)}
    />
  );
}

interface DesignationLabel {
  value: string | null | undefined;
  showBadge?: boolean;
  className?: string;
}

export function DesignationLabel({ value, showBadge = false, className }: DesignationLabel) {
  // For now, use the static enum mapping
  // In components that can use hooks, use useDesignationMapper instead
  return (
    <EnumLabel
      type="designation"
      value={value}
      showBadge={showBadge}
      className={className}
    />
  );
}

interface ModalityLabel {
  value: string | null | undefined;
  showBadge?: boolean;
  className?: string;
}

export function ModalityLabel({ value, showBadge = true, className }: ModalityLabel) {
  const colorMap: Record<string, string> = {
    FACE_TO_FACE: "bg-blue-100 text-blue-800",
    ONLINE: "bg-green-100 text-green-800",
    HYBRID: "bg-teal-100 text-teal-800",
    BLENDED_FLEXIBLE: "bg-fuchsia-100 text-fuchsia-800",
    MODULAR: "bg-yellow-100 text-yellow-800",
  };

  const colorClass = value ? colorMap[value] || "" : "";

  return (
    <EnumLabel
      type="modality"
      value={value}
      showBadge={showBadge}
      className={cn(colorClass, className)}
    />
  );
}

interface RoomTypeLabel {
  value: string | null | undefined;
  showBadge?: boolean;
  className?: string;
}

export function RoomTypeLabel({ value, showBadge = true, className }: RoomTypeLabel) {
  return (
    <EnumLabel
      type="roomType"
      value={value}
      variant="outline"
      showBadge={showBadge}
      className={className}
    />
  );
}

interface SemesterLabel {
  value: string | null | undefined;
  showBadge?: boolean;
  className?: string;
}

export function SemesterLabel({ value, showBadge = false, className }: SemesterLabel) {
  return (
    <EnumLabel
      type="semester"
      value={value}
      showBadge={showBadge}
      className={className}
    />
  );
}

interface YearLevelLabel {
  value: string | null | undefined;
  showBadge?: boolean;
  className?: string;
}

export function YearLevelLabel({ value, showBadge = true, className }: YearLevelLabel) {
  const colorMap: Record<string, string> = {
    FIRST_YEAR: "bg-blue-100 text-blue-800",
    SECOND_YEAR: "bg-green-100 text-green-800",
    THIRD_YEAR: "bg-yellow-100 text-yellow-800",
    FOURTH_YEAR: "bg-orange-100 text-orange-800",
    FIFTH_YEAR: "bg-purple-100 text-purple-800",
  };

  const colorClass = value ? colorMap[value] || "" : "";

  return (
    <EnumLabel
      type="yearLevel"
      value={value}
      showBadge={showBadge}
      className={cn(colorClass, className)}
    />
  );
}

interface DegreeLevelLabel {
  value: string | null | undefined;
  showBadge?: boolean;
  className?: string;
}

export function DegreeLevelLabel({ value, showBadge = true, className }: DegreeLevelLabel) {
  const colorMap: Record<string, string> = {
    DOCTORATE_DEGREE: "bg-purple-100 text-purple-800",
    JURIS_DOCTOR: "bg-indigo-100 text-indigo-800",
    MASTERS_DEGREE: "bg-blue-100 text-blue-800",
    BACHELORS_DEGREE: "bg-green-100 text-green-800",
    UNDERGRADUATE_DIPLOMA: "bg-yellow-100 text-yellow-800",
  };

  const colorClass = value ? colorMap[value] || "" : "";

  return (
    <EnumLabel
      type="degreeLevel"
      value={value}
      showBadge={showBadge}
      className={cn(colorClass, className)}
    />
  );
}