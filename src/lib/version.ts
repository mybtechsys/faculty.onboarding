// AUTO-GENERATED FILE - DO NOT EDIT MANUALLY
// This file is automatically updated during build process
// Generated at: 2025-09-24T16:35:49.783Z

export const BUILD_VERSION = {
  version: '0.1.0.749783',
  buildDate: '2025-09-24T16:35:49.783Z',
  buildTimestamp: 1758731749783,
  environment: process.env.NODE_ENV || 'development',
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5050',
};

// Format build time for display
export const formatBuildTime = () => {
  const date = new Date(BUILD_VERSION.buildDate);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short'
  });
};

// Get version string for display
export const getVersionString = () => {
  return `v${BUILD_VERSION.version} - Built: ${formatBuildTime()}`;
};
