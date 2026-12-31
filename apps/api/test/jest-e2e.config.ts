import type { Config } from 'jest';

const config: Config = {
  globalSetup: '<rootDir>/test/support/global-setup.ts',
  // All suites share one database
  maxWorkers: 1,
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '..',
  setupFiles: ['<rootDir>/test/support/env.ts'],
  testEnvironment: 'node',
  testRegex: String.raw`.*\.e2e-spec\.ts$`,
  transform: {
    [String.raw`^.+\.ts$`]: 'ts-jest',
  },
};

export default config;
