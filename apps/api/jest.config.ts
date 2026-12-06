import type { Config } from 'jest';

const config: Config = {
  collectCoverageFrom: ['src/**/*.ts'],
  coverageDirectory: './coverage',
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testEnvironment: 'node',
  testRegex: String.raw`.*\.spec\.ts$`,
  transform: {
    [String.raw`^.+\.ts$`]: 'ts-jest',
  },
};

export default config;
