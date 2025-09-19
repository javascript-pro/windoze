// C:\Users\CH\Desktop\ella\next\src\app\api\env.ts
import { readFileSync } from 'fs';
import { join } from 'path';

// Function to get environment variables
function getEnvVar(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

// Function to get version from package.json safely at runtime
function getPackageVersion(): string {
  try {
    const packageJsonPath = join(process.cwd(), 'package.json');
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
    return packageJson.version;
  } catch (err) {
    throw new Error('Unable to read package.json version', err as any);
  }
}

// Environment variables
export const ELLA_API = getEnvVar('ELLA_API');
export const ELLA_NEXT = getEnvVar('ELLA_NEXT');
export const DB_PATH_MS = getEnvVar('DB_PATH_MS');

// Config value
export const CONFIG = getPackageVersion();
