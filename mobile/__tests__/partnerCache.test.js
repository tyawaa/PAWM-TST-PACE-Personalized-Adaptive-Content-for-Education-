import { cleanup, render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DestinationsScreen from '../src/screens/DestinationsScreen';
import { ApiError, getGhostingDestinations } from '../src/services/ApiService';
import { loadWithCache } from '../src/services/partnerCache';

jest.mock('../src/services/ApiService', () => {
  const actual = jest.requireActual('../src/services/ApiService');
  return { ...actual, getGhostingDestinations: jest.fn() };
});

const mockedDestinations = /** @type {jest.Mock} */ (getGhostingDestinations);
const NETWORK_DOWN = new ApiError(
  'API tidak dapat dihubungi. Periksa server dan koneksi.',
  0,
  'https://stw.stei.site',
  '',
);
const DESTINATIONS = [{ id: 'borobudur', name: 'Candi Borobudur', region: 'Magelang' }];

afterEach(() => {
  cleanup();
  jest.clearAllMocks();
});

test('data mitra yang berhasil dimuat disimpan dan ditandai segar', async () => {
  const result = await loadWithCache('uji', async () => ['data baru']);

  expect(result.stale).toBe(false);
  expect(result.data).toEqual(['data baru']);
  expect(await AsyncStorage.getItem('pace:cache:uji')).toContain('data baru');
});

test('saat API mitra gagal, data tersimpan terakhir dipakai dan ditandai tidak terbaru', async () => {
  await loadWithCache('uji', async () => ['data lama']);

  const result = await loadWithCache('uji', async () => {
    throw NETWORK_DOWN;
  });

  expect(result.stale).toBe(true);
  expect(result.data).toEqual(['data lama']);
});

test('tanpa data tersimpan, galat asli tetap diteruskan ke layar', async () => {
  await expect(
    loadWithCache('kosong', async () => {
      throw NETWORK_DOWN;
    }),
  ).rejects.toBe(NETWORK_DOWN);
});

test('layar destinasi menampilkan data tersimpan dan pemberitahuan saat GHOSTING mati', async () => {
  // Kunjungan sebelumnya berhasil memuat katalog dan menyimpannya di perangkat.
  await loadWithCache('ghosting:destinations', async () => DESTINATIONS);
  mockedDestinations.mockRejectedValueOnce(NETWORK_DOWN);
  const navigation = /** @type {any} */ ({ goBack: jest.fn(), navigate: jest.fn() });

  await render(<DestinationsScreen navigation={navigation} route={/** @type {any} */ ({})} />);

  expect(await screen.findByText('GHOSTING sedang tidak dapat dihubungi')).toBeTruthy();
  expect(screen.getByText('Candi Borobudur')).toBeTruthy();
  expect(screen.getByText('Coba lagi')).toBeTruthy();
});
