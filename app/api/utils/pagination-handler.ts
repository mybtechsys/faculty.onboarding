import { NextRequest } from "next/server";

export function extractPaginationParams(req: NextRequest): string {
  const { searchParams } = new URL(req.url);
  
  // Extract pagination parameters
  const params = new URLSearchParams();
  
  // Add pagination params if they exist
  const page = searchParams.get('page');
  const size = searchParams.get('size');
  const sortBy = searchParams.get('sortBy');
  const sortDirection = searchParams.get('sortDirection');
  
  if (page) params.append('page', page);
  if (size) params.append('size', size);
  if (sortBy) params.append('sortBy', sortBy);
  if (sortDirection) params.append('sortDirection', sortDirection);
  
  // Debug logging
  console.log('API Route - Pagination params:', { page, size, sortBy, sortDirection });
  // Add all other parameters (filters, search, etc.)
  // Skip pagination params that were already handled
  searchParams.forEach((value, key) => {
    if (!['page', 'size', 'sortBy', 'sortDirection'].includes(key)) {
      params.append(key, value);
    }
  });
  
  return params.toString();
}

export function buildPaginatedEndpoint(baseEndpoint: string, req: NextRequest): string {
  const queryString = extractPaginationParams(req);
  return queryString ? `${baseEndpoint}?${queryString}` : baseEndpoint;
}