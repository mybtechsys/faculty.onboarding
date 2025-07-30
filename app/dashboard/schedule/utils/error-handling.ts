import { ScheduleAPIError, ScheduleValidationError } from './shared-types';

export interface ErrorResult {
  message: string;
  code?: string;
  field?: string;
}

/**
 * Extract error message from various error types
 */
export function extractErrorMessage(error: unknown): ErrorResult {
  // Handle ScheduleValidationError
  if (error instanceof ScheduleValidationError) {
    return {
      message: error.message,
      field: error.field,
    };
  }

  // Handle ScheduleAPIError
  if (error instanceof ScheduleAPIError) {
    return {
      message: error.message,
      code: error.code,
    };
  }

  // Handle standard Error
  if (error instanceof Error) {
    return {
      message: error.message,
    };
  }

  // Handle axios-like errors
  if (typeof error === 'object' && error !== null) {
    const err = error as any;
    
    // Check for response.data.message (API errors)
    if (err.response?.data?.message) {
      return {
        message: err.response.data.message,
        code: err.response?.status?.toString(),
      };
    }

    // Check for direct message property
    if (err.message) {
      return {
        message: err.message,
      };
    }
  }

  // Fallback
  return {
    message: 'An unexpected error occurred',
  };
}

/**
 * Format error for display in UI
 */
export function formatErrorForDisplay(error: unknown): string {
  const { message } = extractErrorMessage(error);
  return message;
}

/**
 * Check if error is a validation error
 */
export function isValidationError(error: unknown): error is ScheduleValidationError {
  return error instanceof ScheduleValidationError;
}

/**
 * Check if error is an API error
 */
export function isAPIError(error: unknown): error is ScheduleAPIError {
  return error instanceof ScheduleAPIError;
}