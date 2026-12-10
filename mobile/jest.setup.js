/* global jest, afterEach */
const mockAsyncStorage = require('@react-native-async-storage/async-storage/jest/async-storage-mock');

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

// Setiap tes mulai dengan penyimpanan perangkat yang kosong.
afterEach(() => mockAsyncStorage.clear());
