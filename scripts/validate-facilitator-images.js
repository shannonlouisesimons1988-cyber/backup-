#!/usr/bin/env node

/**
 * Build-time validation for facilitator images
 *
 * This script warns (does not fail) if:
 * - Image files are missing
 * - Paths are incorrect
 * - File extensions are wrong
 *
 * Run during development to ensure images are properly configured.
 */

import { existsSync, statSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

const FACILITATOR_IMAGES = [
  {
    name: 'Steph',
    path: 'public/images/facilitators/steph.png',
    fullPath: join(projectRoot, 'public/images/facilitators/steph.png')
  },
  {
    name: 'Shannon',
    path: 'public/images/facilitators/shannon.png',
    fullPath: join(projectRoot, 'public/images/facilitators/shannon.png')
  }
];

const VALID_EXTENSIONS = ['.png', '.jpg', '.jpeg'];

let warnings = 0;

console.log('🔍 Validating facilitator images...\n');

FACILITATOR_IMAGES.forEach(({ name, path, fullPath }) => {
  // Check if file exists
  if (!existsSync(fullPath)) {
    console.warn(`⚠️  WARNING: ${name} image not found at ${path}`);
    warnings++;
    return;
  }

  // Check if it's a file (not a directory)
  const stats = statSync(fullPath);
  if (!stats.isFile()) {
    console.warn(`⚠️  WARNING: ${path} exists but is not a file (might be a directory)`);
    warnings++;
    return;
  }

  // Check file extension
  const hasValidExtension = VALID_EXTENSIONS.some(ext => path.endsWith(ext));
  if (!hasValidExtension) {
    console.warn(`⚠️  WARNING: ${path} has unexpected file extension. Expected: ${VALID_EXTENSIONS.join(', ')}`);
    warnings++;
  }

  // Check file size (warn if suspiciously small or large)
  const fileSizeKB = stats.size / 1024;
  if (fileSizeKB < 10) {
    console.warn(`⚠️  WARNING: ${name} image is unusually small (${fileSizeKB.toFixed(2)} KB). File might be corrupted.`);
    warnings++;
  } else if (fileSizeKB > 5000) {
    console.warn(`ℹ️  INFO: ${name} image is large (${fileSizeKB.toFixed(2)} KB). Consider optimizing for web.`);
  } else {
    console.log(`✅ ${name} image validated (${fileSizeKB.toFixed(2)} KB)`);
  }
});

console.log('');

if (warnings === 0) {
  console.log('✨ All facilitator images are properly configured!\n');
  process.exit(0);
} else {
  console.log(`⚠️  Found ${warnings} warning(s). Please review the issues above.\n`);
  console.log('Note: This is a warning only. Build will continue.\n');
  process.exit(0); // Exit with 0 to not fail the build
}
