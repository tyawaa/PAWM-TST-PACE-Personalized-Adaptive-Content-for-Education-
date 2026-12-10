import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'pace:cache:';

/**
 * @template T
 * @typedef {{ data: T, stale: boolean, savedAt: number }} CachedResult
 */

/**
 * @param {string} key
 * @returns {Promise<{ data: unknown, savedAt: number } | null>}
 */
async function readCache(key) {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.savedAt !== 'number' || !('data' in parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Ambil data dari API mitra. Jika berhasil, simpan salinannya di perangkat.
 * Jika gagal, pakai salinan terakhir yang berhasil dan tandai sebagai `stale`.
 * Jika belum pernah ada salinan, galat aslinya diteruskan ke layar.
 *
 * @template T
 * @param {string} key
 * @param {() => Promise<T>} load
 * @returns {Promise<CachedResult<T>>}
 */
export async function loadWithCache(key, load) {
  try {
    const data = await load();
    const savedAt = Date.now();
    try {
      await AsyncStorage.setItem(PREFIX + key, JSON.stringify({ savedAt, data }));
    } catch {
      // Penyimpanan penuh atau tidak tersedia: data tetap ditampilkan tanpa cache.
    }
    return { data, stale: false, savedAt };
  } catch (failure) {
    const cached = await readCache(key);
    if (!cached) throw failure;
    return {
      data: /** @type {T} */ (cached.data),
      stale: true,
      savedAt: cached.savedAt,
    };
  }
}

/** @param {number} savedAt @returns {string} */
export function formatSavedAt(savedAt) {
  const date = new Date(savedAt);
  const pad = (/** @type {number} */ value) => String(value).padStart(2, '0');
  return (
    pad(date.getDate()) +
    '/' +
    pad(date.getMonth() + 1) +
    '/' +
    date.getFullYear() +
    ' ' +
    pad(date.getHours()) +
    '.' +
    pad(date.getMinutes())
  );
}
