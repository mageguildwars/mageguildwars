import type { Config } from 'jest';

const config: Config = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '..',
  testEnvironment: 'node',
  testRegex: String.raw`.*\.e2e-spec\.ts$`,
  transform: {
    [String.raw`^.+\.ts$`]: 'ts-jest',
  },
};

export default config;
