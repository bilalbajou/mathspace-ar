// AsyncStorage has no native module under Jest; its own mock keeps the store importable.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
