import { ApiError, getBatasKuFoods } from '../src/services/ApiService';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  jest.restoreAllMocks();
});

test('getBatasKuFoods mempertahankan nilai nutrisi yang hilang sebagai null tanpa mengubah ke nol', async () => {
  globalThis.fetch = /** @type {any} */ (
    jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          page: 1,
          totalPages: 1,
          items: [
            {
              id: 'food-1',
              name: 'Es Teh Manis',
              portion_label: '1 gelas',
              sugar: 22,
              salt: null,
              fat: 0,
              caffeine: 30,
              is_verified: true,
            },
          ],
        }),
    })
  );

  const foods = await getBatasKuFoods();
  expect(foods).toHaveLength(1);
  expect(foods[0].sugar).toBe(22);
  expect(foods[0].salt).toBeNull();
  expect(foods[0].alcohol).toBeNull();
  expect(foods[0].fat).toBe(0);
});

test('getBatasKuFoods melempar ApiError saat respons kosong/tidak valid atau timeout', async () => {
  globalThis.fetch = /** @type {any} */ (
    jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ page: 1, totalPages: 1, items: [{ id: '' }] }),
    })
  );

  await expect(getBatasKuFoods()).rejects.toThrow(ApiError);

  const abortError = new Error('The operation was aborted');
  abortError.name = 'AbortError';
  globalThis.fetch = /** @type {any} */ (jest.fn().mockRejectedValue(abortError));

  await expect(getBatasKuFoods()).rejects.toThrow('Server terlalu lama merespons. Coba lagi.');
});
