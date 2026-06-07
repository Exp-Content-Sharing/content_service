import type { JestConfigWithTsJest } from "ts-jest";

const jestConfig: JestConfigWithTsJest = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/test/integration/**/*.test.ts'],
  verbose: true,
  forceExit: true,
  clearMocks: true,
  resetModules: true,
  restoreMocks: true,
  globalSetup: "<rootDir>/test/integration/globalSetup.ts",
  globalTeardown: "<rootDir>/test/integration/globalTeardown.ts",
};

export default jestConfig;
