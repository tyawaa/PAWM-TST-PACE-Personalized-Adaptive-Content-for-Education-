const fs = require('fs');
const path = require('path');

const nestedExpoModulesCore = path.join(
  __dirname,
  'node_modules',
  'expo',
  'node_modules',
  'expo-modules-core',
);
const topLevelExpoModulesCore = path.join(__dirname, 'node_modules', 'expo-modules-core');

module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.js'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  ...(fs.existsSync(nestedExpoModulesCore) && !fs.existsSync(topLevelExpoModulesCore)
    ? {
        moduleNameMapper: {
          '^expo-modules-core$': nestedExpoModulesCore,
          '^expo-modules-core/(.*)$': path.join(nestedExpoModulesCore, '$1'),
        },
      }
    : {}),
};
