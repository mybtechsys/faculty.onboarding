const fs = require('fs');
const path = require('path');

// Read package.json to get current version
const packagePath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

// Get build number from environment or generate one
const buildNumber = process.env.BUILD_NUMBER || Date.now().toString().slice(-6);
const currentDate = new Date();

// Update version with build number
const version = `${packageJson.version}.${buildNumber}`;

const versionFile = path.join(__dirname, '..', 'src', 'lib', 'version.ts');

const versionContent = `// AUTO-GENERATED FILE - DO NOT EDIT MANUALLY
// This file is automatically updated during build process
// Generated at: ${currentDate.toISOString()}

export const BUILD_VERSION = {
  version: '${version}',
  buildDate: '${currentDate.toISOString()}',
  buildTimestamp: ${Date.now()},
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
  return \`v\${BUILD_VERSION.version} - Built: \${formatBuildTime()}\`;
};
`;

fs.writeFileSync(versionFile, versionContent);
console.log(`✓ Version updated to ${version} at ${currentDate.toISOString()}`);
