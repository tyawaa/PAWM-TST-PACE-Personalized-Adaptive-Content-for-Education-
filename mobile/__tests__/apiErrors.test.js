import { act, cleanup, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import {
  ApiError,
  getConcepts,
  getGhostingDestinations,
  login,
  onUnauthorized,
} from '../src/services/ApiService';
import { AuthProvider, useAuth } from '../src/context/AuthContext';

const originalFetch = globalThis.fetch;
const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;

/** @param {number} status @param {string} body */
function reply(status, body) {
  return { ok: status >= 200 && status < 300, status, text: async () => body };
}

const NGINX_429 =
  '<html><head><title>429 Too Many Requests</title></head><body>nginx</body></html>';
const CLOUDFLARE_502 = '<!DOCTYPE html><html><body>Bad gateway</body></html>';

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = 'https://pace.test/api';
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  globalThis.fetch = originalFetch;
  process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
  jest.restoreAllMocks();
});

test('429 berupa HTML dari gateway menghasilkan pesan yang ramah, bukan galat JSON', async () => {
  globalThis.fetch = /** @type {any} */ (jest.fn().mockResolvedValue(reply(429, NGINX_429)));

  const failure = await getConcepts('token-siswa').catch((error) => error);

  expect(failure).toBeInstanceOf(ApiError);
  expect(failure.status).toBe(429);
  expect(failure.message).toBe('Terlalu banyak permintaan. Tunggu sebentar, lalu coba lagi.');
  expect(globalThis.fetch).toHaveBeenCalledTimes(1);
});

test('502 dari tunnel diulang sekali, lalu menampilkan pesan server tidak tersedia', async () => {
  globalThis.fetch = /** @type {any} */ (jest.fn().mockResolvedValue(reply(502, CLOUDFLARE_502)));

  await expect(getConcepts('token-siswa')).rejects.toThrow(
    'Server sedang tidak tersedia. Coba lagi beberapa saat lagi.',
  );
  expect(globalThis.fetch).toHaveBeenCalledTimes(2);
});

test('detail JSON dari API PACE tetap dipakai sebagai pesan galat', async () => {
  globalThis.fetch = /** @type {any} */ (
    jest.fn().mockResolvedValue(reply(409, JSON.stringify({ detail: 'Username sudah dipakai.' })))
  );

  await expect(login({ username: 'siswa_demo', password: 'Belajar-123' })).rejects.toThrow(
    'Username sudah dipakai.',
  );
});

test('API GHOSTING mati: diulang sekali lalu gagal dengan pesan koneksi', async () => {
  globalThis.fetch = /** @type {any} */ (
    jest.fn().mockRejectedValue(new TypeError('Network request failed'))
  );

  const failure = await getGhostingDestinations().catch((error) => error);

  expect(failure).toBeInstanceOf(ApiError);
  expect(failure.status).toBe(0);
  expect(failure.message).toBe('API tidak dapat dihubungi. Periksa server dan koneksi.');
  expect(globalThis.fetch).toHaveBeenCalledTimes(2);
});

test('401 pada request bertoken memberi tahu listener; login yang salah tidak', async () => {
  const listener = jest.fn();
  const stop = onUnauthorized(listener);
  globalThis.fetch = /** @type {any} */ (
    jest.fn().mockResolvedValue(reply(401, JSON.stringify({ detail: 'Silakan masuk kembali.' })))
  );

  await expect(login({ username: 'siswa_demo', password: 'salah-123' })).rejects.toThrow(
    'Silakan masuk kembali.',
  );
  expect(listener).not.toHaveBeenCalled();

  await expect(getConcepts('token-kedaluwarsa')).rejects.toThrow(ApiError);
  expect(listener).toHaveBeenCalledWith('token-kedaluwarsa');

  stop();
});

/** @returns {import('react').JSX.Element} */
function SessionProbe() {
  const { session, notice } = useAuth();
  return <Text>{session ? 'masuk:' + session.user.name : 'keluar:' + (notice ?? '')}</Text>;
}

test('AuthProvider mengeluarkan pengguna saat API PACE membalas 401', async () => {
  const session = {
    access_token: 'token-aktif',
    token_type: 'bearer',
    expires_in: 3600,
    user: { id: 'u1', username: 'siswa_demo', name: 'Siswa Demo' },
  };
  /** @type {import('../src/types').AuthState | null} */
  let auth = null;
  function Capture() {
    auth = useAuth();
    return null;
  }
  await render(
    <AuthProvider>
      <Capture />
      <SessionProbe />
    </AuthProvider>,
  );

  globalThis.fetch = /** @type {any} */ (
    jest.fn().mockResolvedValue(reply(200, JSON.stringify(session)))
  );
  await act(async () => {
    await auth?.signIn({ username: 'siswa_demo', password: 'Belajar-123' });
  });
  expect(screen.getByText('masuk:Siswa Demo')).toBeTruthy();

  globalThis.fetch = /** @type {any} */ (
    jest.fn().mockResolvedValue(reply(401, JSON.stringify({ detail: 'Silakan masuk kembali.' })))
  );
  await act(async () => {
    await getConcepts('token-aktif').catch(() => {});
  });

  expect(screen.getByText('keluar:Sesi sudah berakhir. Silakan masuk kembali.')).toBeTruthy();
});
