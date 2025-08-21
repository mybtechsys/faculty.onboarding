export interface PaginationParams {
  page: number;
  size: number;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
  filters?: Record<string, string | string[]>;
  search?: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // current page
  size: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface ApiPaginatedResponse<T> {
  success: boolean;
  data: PaginatedResponse<T>;
  metadata?: {
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    isFirst: boolean;
    isLast: boolean;
  };
  message?: string;
}

export const defaultPaginationParams: PaginationParams = {
  page: 0,
  size: 10,
  sortBy: 'id',
  sortDirection: 'ASC'
};