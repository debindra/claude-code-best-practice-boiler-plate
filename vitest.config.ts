import { existsSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// Integration tests need DATABASE_URL. Load it from .env when that file exists.
if (existsSync('.env')) process.loadEnvFile('.env');
process.env.NODE_ENV = 'test';

export default defineConfig({
  test: { include: ['src/**/*.test.ts', 'tests/**/*.test.ts'] },
});
