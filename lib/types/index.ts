// Central export point for all types

// Export all entity types
export * from './entities';

// Export all API types and aliases
export * from './api';

// Export schedule-specific types
export * from './schedule';

// Export pagination types
export * from './pagination';

// Common utility types
export interface FormProps<T> {
  data?: T;
  onSubmit: (data: T) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export interface TableColumn<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface TableFilters {
  search?: string;
  status?: string;
  [key: string]: any;
}