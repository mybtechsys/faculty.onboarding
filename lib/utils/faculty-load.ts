/**
 * Get the maximum regular load units for a faculty based on their type
 */
export function getMaxRegularUnits(facultyType: string): number {
  switch (facultyType) {
    case 'PART_TIME':
      return 12;
    case 'FULL_TIME':
    case 'PERMANENT':
    case 'GUEST_LECTURER':
    case 'CASUAL':
    default:
      return 24;
  }
}

/**
 * Calculate if a faculty member is overloaded
 */
export function isOverloaded(currentUnits: number, facultyType: string): boolean {
  const maxUnits = getMaxRegularUnits(facultyType);
  return currentUnits > maxUnits;
}

/**
 * Calculate overload units
 */
export function getOverloadUnits(currentUnits: number, facultyType: string): number {
  const maxUnits = getMaxRegularUnits(facultyType);
  return Math.max(0, currentUnits - maxUnits);
}

/**
 * Get faculty type display label
 */
export function getFacultyTypeLabel(facultyType: string): string {
  return facultyType.replace(/_/g, ' ').toLowerCase()
    .replace(/\b\w/g, l => l.toUpperCase());
}

/**
 * Get load status message
 */
export function getLoadStatusMessage(currentUnits: number, facultyType: string): string {
  const maxUnits = getMaxRegularUnits(facultyType);
  const overload = getOverloadUnits(currentUnits, facultyType);
  
  if (overload > 0) {
    return `Overloaded by ${overload} units`;
  } else if (currentUnits === maxUnits) {
    return 'At full capacity';
  } else {
    const remaining = maxUnits - currentUnits;
    return `${remaining} units available`;
  }
}