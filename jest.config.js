module.exports = {
  preset: '@react-native/jest-preset',
  // macOS writes ._ files next to the real ones on exFAT disks.
  testPathIgnorePatterns: ['/node_modules/', '/\\._'],
};
