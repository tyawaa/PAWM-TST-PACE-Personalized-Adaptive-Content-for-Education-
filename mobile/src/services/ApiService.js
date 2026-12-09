/** @typedef {import('../types').Session} Session */
/** @typedef {import('../types').Credentials} Credentials */
/** @typedef {import('../types').Registration} Registration */
/** @typedef {import('../types').Concept} Concept */
/** @typedef {import('../types').Progress} Progress */
/** @typedef {import('../types').Recommendations} Recommendations */
/** @typedef {import('../types').MaterialsResponse} MaterialsResponse */
/** @typedef {import('../types').Assessment} Assessment */
/** @typedef {import('../types').AssessmentResult} AssessmentResult */
/** @typedef {import('../types').Answer} Answer */
/** @typedef {import('../types').BatasKuFood} BatasKuFood */
/** @typedef {import('../types').GhostingDestination} GhostingDestination */
/** @typedef {import('../types').GhostingDestinationSummary} GhostingDestinationSummary */

const GHOSTING_DESTINATIONS_URL = 'https://stw.stei.site/api/ghosting/destinations';
const BATASKU_FOODS_URL = 'https://apaaja.stei.fun/api/foods';

export class ApiError extends Error {
  /** @param {string} message @param {number} status @param {string} url @param {string} responseBody */
  constructor(message, status, url, responseBody) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.url = url;
    this.responseBody = responseBody;
  }
}

/** @returns {string} */
export function getBaseUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (!configured || !configured.trim()) {
    throw new Error('Isi EXPO_PUBLIC_API_URL pada file .env aplikasi.');
  }
  const url = new URL(configured.trim());
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Alamat API harus menggunakan http atau https.');
  }
  return configured.trim().replace(/\/+$/, '');
}

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** @param {unknown} payload @param {number} status @returns {string} */
function responseMessage(payload, status) {
  if (isRecord(payload) && typeof payload.detail === 'string') return payload.detail;
  if (isRecord(payload) && isRecord(payload.detail) && typeof payload.detail.message === 'string') {
    return payload.detail.message;
  }
  if (isRecord(payload) && Array.isArray(payload.detail)) {
    const messages = payload.detail
      .filter(isRecord)
      .map((entry) => (typeof entry.msg === 'string' ? entry.msg : ''))
      .filter(Boolean);
    if (messages.length) return messages.join('. ');
  }
  return statusMessage(status);
}

/**
 * Pesan untuk status HTTP yang tidak membawa detail JSON, misalnya halaman HTML
 * dari gateway Nginx atau Cloudflare (429, 502, 504).
 * @param {number} status @returns {string}
 */
export function statusMessage(status) {
  if (status === 401) return 'Sesi berakhir atau akses ditolak. Silakan masuk kembali.';
  if (status === 403) return 'Akses ke layanan ini ditolak.';
  if (status === 404) return 'Data tidak ditemukan.';
  if (status === 429) return 'Terlalu banyak permintaan. Tunggu sebentar, lalu coba lagi.';
  if ([502, 503, 504].includes(status)) {
    return 'Server sedang tidak tersedia. Coba lagi beberapa saat lagi.';
  }
  if (status >= 500) return 'Terjadi kesalahan di server. Coba lagi nanti.';
  return 'Permintaan gagal (HTTP ' + status + '). Coba lagi.';
}

/** @type {Set<(token: string) => void>} */
const unauthorizedListeners = new Set();

/**
 * Daftarkan fungsi yang dipanggil saat API PACE menolak token pengguna (HTTP 401).
 * Fungsi menerima token yang ditolak agar sesi yang lebih baru tidak ikut dihapus.
 * @param {(token: string) => void} listener @returns {() => void} fungsi untuk berhenti mendengarkan
 */
export function onUnauthorized(listener) {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

/** @param {string} url @param {RequestInit} options @param {string | null} token @returns {Promise<unknown>} */
async function requestOnce(url, options, token, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  /** @type {Response} */
  let response;
  let raw = '';
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      signal: controller.signal,
    });
    raw = await response.text();
  } catch (error) {
    const timedOut = error instanceof Error && error.name === 'AbortError';
    throw new ApiError(
      timedOut
        ? 'Server terlalu lama merespons. Coba lagi.'
        : 'API tidak dapat dihubungi. Periksa server dan koneksi.',
      0,
      url,
      error instanceof Error ? error.message : String(error),
    );
  } finally {
    clearTimeout(timer);
  }
  if (response.status === 401 && token) {
    for (const listener of unauthorizedListeners) listener(token);
  }
  /** @type {unknown} */
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // Gateway dan tunnel dapat membalas dengan HTML, jadi status dibaca sebelum isi.
    throw new ApiError(
      response.ok
        ? 'Server mengirim respons yang bukan JSON (HTTP ' + response.status + ').'
        : statusMessage(response.status),
      response.status,
      url,
      raw,
    );
  }
  if (!response.ok)
    throw new ApiError(responseMessage(payload, response.status), response.status, url, raw);
  return payload;
}

/** @param {string} url @param {RequestInit} options @param {string | null} token @returns {Promise<unknown>} */
async function requestWithRetry(url, options, token) {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      return await requestOnce(url, options, token);
    } catch (error) {
      if (
        !(error instanceof ApiError) ||
        ![0, 502, 503, 504].includes(error.status) ||
        attempt === 2
      )
        throw error;
      console.warn('api_retry', { url, status: error.status, attempt });
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
  }
  throw new Error('Permintaan API berakhir tanpa respons.');
}

/** @param {unknown} error @returns {string} */
export function errorMessage(error) {
  if (error instanceof Error) return error.message;
  return 'Terjadi kesalahan yang tidak dikenal.';
}

/** @type {readonly import('../types').NutrientKey[]} */
const NUTRIENT_KEYS = ['sugar', 'salt', 'fat', 'caffeine', 'alcohol'];

/** @param {unknown} value @returns {number | null} */
function parseNutrientAmount(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

/** @param {Record<string, unknown>} record @returns {Partial<Record<import('../types').NutrientKey, string>> | undefined} */
function parseNutrientUnits(record) {
  /** @type {Partial<Record<import('../types').NutrientKey, string>>} */
  const units = {};
  const rawUnits = isRecord(record.units) ? record.units : null;
  for (const key of NUTRIENT_KEYS) {
    const nested = rawUnits?.[key];
    const suffixed = record[`${key}_unit`];
    const candidate =
      typeof nested === 'string' ? nested : typeof suffixed === 'string' ? suffixed : null;
    if (candidate && candidate.trim()) {
      units[key] = candidate.trim();
    }
  }
  return Object.keys(units).length > 0 ? units : undefined;
}

/** @param {unknown} value @returns {BatasKuFood | null} */
function normalizeBatasKuFood(value) {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    !value.id.trim() ||
    typeof value.name !== 'string' ||
    !value.name.trim()
  ) {
    return null;
  }
  const portionLabel =
    typeof value.portion_label === 'string' && value.portion_label.trim()
      ? value.portion_label.trim()
      : null;
  const units = parseNutrientUnits(value);
  return {
    id: value.id.trim(),
    name: value.name.trim(),
    portion_label: portionLabel,
    sugar: parseNutrientAmount(value.sugar),
    salt: parseNutrientAmount(value.salt),
    fat: parseNutrientAmount(value.fat),
    caffeine: parseNutrientAmount(value.caffeine),
    alcohol: parseNutrientAmount(value.alcohol),
    is_verified: typeof value.is_verified === 'boolean' ? value.is_verified : false,
    ...(units ? { units } : {}),
  };
}

/** @returns {Promise<BatasKuFood[]>} */
export async function getBatasKuFoods() {
  /** @type {Map<string, BatasKuFood>} */
  const foods = new Map();
  let totalPages = 1;
  for (let page = 1; page <= totalPages; page += 1) {
    const url = BATASKU_FOODS_URL + '?perPage=100&sort=name,id&page=' + page;
    const payload = await requestWithRetry(url, { method: 'GET' }, null);
    if (
      !isRecord(payload) ||
      payload.page !== page ||
      typeof payload.totalPages !== 'number' ||
      !Number.isSafeInteger(payload.totalPages) ||
      payload.totalPages < 0 ||
      !Array.isArray(payload.items)
    ) {
      throw new ApiError(
        'Katalog makanan BatasKu tidak lengkap.',
        200,
        url,
        JSON.stringify(payload),
      );
    }
    const normalizedItems = payload.items.map(normalizeBatasKuFood);
    if (normalizedItems.some((item) => item === null)) {
      throw new ApiError(
        'Katalog makanan BatasKu tidak lengkap.',
        200,
        url,
        JSON.stringify(payload),
      );
    }
    totalPages = payload.totalPages;
    for (const food of normalizedItems) {
      if (food) foods.set(food.id, food);
    }
  }
  return [...foods.values()];
}

/** @param {unknown} value @returns {value is GhostingDestinationSummary & Record<string, unknown>} */
function isGhostingDestinationSummary(value) {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.region === 'string' &&
    value.region.trim().length > 0
  );
}

/** @returns {Promise<GhostingDestinationSummary[]>} */
export async function getGhostingDestinations() {
  /** @type {GhostingDestinationSummary[]} */
  const destinations = [];
  let totalPages = 1;
  for (let page = 1; page <= totalPages; page += 1) {
    const url = GHOSTING_DESTINATIONS_URL + '?dataset=real&perPage=100&page=' + page;
    const payload = await requestWithRetry(url, { method: 'GET' }, null);
    if (
      !isRecord(payload) ||
      payload.page !== page ||
      typeof payload.totalPages !== 'number' ||
      !Number.isSafeInteger(payload.totalPages) ||
      payload.totalPages < 0 ||
      !Array.isArray(payload.items) ||
      !payload.items.every(isGhostingDestinationSummary)
    ) {
      throw new ApiError(
        'Katalog destinasi GHOSTING tidak lengkap.',
        200,
        url,
        JSON.stringify(payload),
      );
    }
    totalPages = payload.totalPages;
    destinations.push(...payload.items.map(({ id, name, region }) => ({ id, name, region })));
  }
  return destinations;
}

/** @param {string} destinationId @returns {Promise<GhostingDestination>} */
export async function getGhostingDestination(destinationId) {
  const url = GHOSTING_DESTINATIONS_URL + '/' + encodeURIComponent(destinationId);
  const payload = await requestWithRetry(url, { method: 'GET' }, null);
  if (
    !isGhostingDestinationSummary(payload) ||
    payload.id !== destinationId ||
    !Array.isArray(payload.categories) ||
    !payload.categories.every((category) => typeof category === 'string') ||
    typeof payload.description !== 'string' ||
    typeof payload.story !== 'string' ||
    typeof payload.source !== 'string'
  ) {
    throw new ApiError(
      'Detail destinasi GHOSTING tidak lengkap.',
      200,
      url,
      JSON.stringify(payload),
    );
  }
  return {
    id: payload.id,
    name: payload.name,
    region: payload.region,
    categories: payload.categories,
    description: payload.description,
    story: payload.story,
    source: payload.source.trim(),
  };
}

/** @param {Credentials} values @returns {Promise<Session>} */
export async function login(values) {
  return /** @type {Session} */ (
    await requestOnce(
      getBaseUrl() + '/auth/login',
      { method: 'POST', body: JSON.stringify(values) },
      null,
    )
  );
}

/** @param {Registration} values @returns {Promise<Session>} */
export async function register(values) {
  return /** @type {Session} */ (
    await requestOnce(
      getBaseUrl() + '/auth/register',
      { method: 'POST', body: JSON.stringify(values) },
      null,
    )
  );
}

/** @param {string} name @param {string} token @returns {Promise<import('../types').User>} */
export async function updateProfile(name, token) {
  return /** @type {import('../types').User} */ (
    await requestWithRetry(
      getBaseUrl() + '/me',
      { method: 'PATCH', body: JSON.stringify({ name }) },
      token,
    )
  );
}

/** @param {string} token @returns {Promise<Concept[]>} */
export async function getConcepts(token) {
  const data = /** @type {{ items: Concept[] }} */ (
    await requestWithRetry(getBaseUrl() + '/concepts', { method: 'GET' }, token)
  );
  return data.items;
}

/** @param {string} token @returns {Promise<Progress[]>} */
export async function getProgress(token) {
  const data = /** @type {{ items: Progress[] }} */ (
    await requestWithRetry(getBaseUrl() + '/progress', { method: 'GET' }, token)
  );
  return data.items;
}

/** @param {string} token @returns {Promise<Recommendations>} */
export async function getRecommendations(token) {
  return /** @type {Recommendations} */ (
    await requestWithRetry(getBaseUrl() + '/recommendations', { method: 'GET' }, token)
  );
}

/** @param {string} conceptId @param {string} token @returns {Promise<MaterialsResponse>} */
export async function getMaterials(conceptId, token) {
  return /** @type {MaterialsResponse} */ (
    await requestWithRetry(
      getBaseUrl() + '/concepts/' + encodeURIComponent(conceptId) + '/materials',
      { method: 'GET' },
      token,
    )
  );
}

/** @param {string} conceptId @param {string} token @returns {Promise<Assessment>} */
export async function createAssessment(conceptId, token) {
  const body = JSON.stringify({ concept_id: conceptId });
  return /** @type {Assessment} */ (
    await requestOnce(getBaseUrl() + '/assessments', { method: 'POST', body }, token)
  );
}

/** @param {string} assessmentId @param {Answer[]} answers @param {string} token @returns {Promise<AssessmentResult>} */
export async function submitAssessment(assessmentId, answers, token) {
  const body = JSON.stringify({ answers });
  return /** @type {AssessmentResult} */ (
    await requestWithRetry(
      getBaseUrl() + '/assessments/' + encodeURIComponent(assessmentId) + '/submit',
      { method: 'POST', body },
      token,
    )
  );
}

/** @param {string} assessmentId @param {string} questionId @param {'explanation'|'practice'} action @param {string} token */
export async function requestStudyHelp(assessmentId, questionId, action, token) {
  const url =
    getBaseUrl() +
    '/assessments/' +
    encodeURIComponent(assessmentId) +
    '/questions/' +
    encodeURIComponent(questionId) +
    '/ai/' +
    action;
  return requestOnce(url, { method: 'POST' }, token, 45000);
}
