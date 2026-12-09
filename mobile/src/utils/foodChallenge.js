/** @typedef {import('../types').BatasKuFood} BatasKuFood */
/** @typedef {import('../types').ChallengeQuestion} ChallengeQuestion */
/** @typedef {import('../types').NutrientKey} NutrientKey */

/**
 * @typedef {{
 *   key: NutrientKey,
 *   english: string,
 *   indonesian: string,
 *   defaultUnit: 'g' | 'mg',
 * }} NutrientSpec
 */

/** @typedef {{ amount: number, unit: 'g' | 'mg', grams: number, formatted: string }} Measurement */

/** @type {Readonly<Record<NutrientKey, NutrientSpec>>} */
export const NUTRIENT_SPECS = {
  sugar: { key: 'sugar', english: 'sugar', indonesian: 'gula', defaultUnit: 'g' },
  salt: { key: 'salt', english: 'salt', indonesian: 'garam', defaultUnit: 'g' },
  fat: { key: 'fat', english: 'fat', indonesian: 'lemak', defaultUnit: 'g' },
  caffeine: { key: 'caffeine', english: 'caffeine', indonesian: 'kafein', defaultUnit: 'mg' },
  alcohol: { key: 'alcohol', english: 'alcohol', indonesian: 'alkohol', defaultUnit: 'g' },
};

/** @type {readonly NutrientKey[]} */
export const NUTRIENT_KEYS = ['sugar', 'salt', 'fat', 'caffeine', 'alcohol'];

/** @param {unknown} rawUnit @returns {'g' | 'mg' | null} */
export function normalizeUnit(rawUnit) {
  if (typeof rawUnit !== 'string') return null;
  const cleaned = rawUnit.trim().toLowerCase();
  if (cleaned === 'g' || cleaned === 'gram' || cleaned === 'grams') return 'g';
  if (cleaned === 'mg' || cleaned === 'milligram' || cleaned === 'milligrams') return 'mg';
  return null;
}

/** @param {number} value @returns {number} */
function roundClean(value) {
  return Math.round(value * 1000) / 1000;
}

/** @param {number} amount @param {'g' | 'mg'} unit @returns {string} */
export function formatNutrientAmount(amount, unit) {
  const clean = roundClean(amount);
  const formatted = Number.isInteger(clean) ? String(clean) : String(clean);
  return `${formatted} ${unit}`;
}

/** @param {number} amount @param {'g' | 'mg'} unit @returns {number} */
export function toGrams(amount, unit) {
  return unit === 'mg' ? amount / 1000 : amount;
}

/** @param {number} grams @param {'g' | 'mg'} unit @returns {number} */
export function fromGrams(grams, unit) {
  return roundClean(unit === 'mg' ? grams * 1000 : grams);
}

/**
 * Extract a valid numeric measurement for a nutrient without ever treating missing values as zero.
 * @param {BatasKuFood} food
 * @param {NutrientKey} key
 * @returns {Measurement | null}
 */
export function getNutrientMeasurement(food, key) {
  const raw = food[key];
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) return null;
  const rawUnit = food.units?.[key] ?? NUTRIENT_SPECS[key].defaultUnit;
  const unit = normalizeUnit(rawUnit);
  if (!unit) return null;
  const clean = roundClean(raw);
  return {
    amount: clean,
    unit,
    grams: toGrams(clean, unit),
    formatted: formatNutrientAmount(clean, unit),
  };
}

/**
 * Normalize raw food objects defensively so missing nutritional fields stay null (never coerced to 0).
 * @param {unknown} raw
 * @returns {BatasKuFood | null}
 */
export function sanitizeFood(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const record = /** @type {Record<string, unknown>} */ (raw);
  if (typeof record.id !== 'string' || !record.id.trim()) return null;
  if (typeof record.name !== 'string' || !record.name.trim()) return null;

  const portionLabel =
    typeof record.portion_label === 'string' && record.portion_label.trim()
      ? record.portion_label.trim()
      : null;

  /** @param {unknown} value @returns {number | null} */
  const cleanNumber = (value) =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;

  const rawUnits =
    record.units && typeof record.units === 'object' && !Array.isArray(record.units)
      ? /** @type {Record<string, unknown>} */ (record.units)
      : null;

  /** @type {Partial<Record<NutrientKey, string>>} */
  const units = {};
  for (const key of NUTRIENT_KEYS) {
    const candidate = rawUnits?.[key] ?? record[`${key}_unit`];
    if (typeof candidate === 'string' && candidate.trim()) {
      units[key] = candidate.trim();
    }
  }

  return {
    id: record.id.trim(),
    name: record.name.trim(),
    portion_label: portionLabel,
    sugar: cleanNumber(record.sugar),
    salt: cleanNumber(record.salt),
    fat: cleanNumber(record.fat),
    caffeine: cleanNumber(record.caffeine),
    alcohol: cleanNumber(record.alcohol),
    is_verified: typeof record.is_verified === 'boolean' ? record.is_verified : false,
    ...(Object.keys(units).length > 0 ? { units } : {}),
  };
}

/**
 * @template T
 * @param {readonly T[]} items
 * @param {() => number} rng
 * @returns {T[]}
 */
export function shuffle(items, rng = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

/**
 * @param {{
 *   id: string,
 *   type: ChallengeQuestion['type'],
 *   prompt: string,
 *   correctOption: string,
 *   distractors: string[],
 *   explanation: string,
 * }} draft
 * @param {() => number} rng
 * @returns {ChallengeQuestion | null}
 */
function buildQuestion(draft, rng) {
  const correct = draft.correctOption.trim();
  if (!correct) return null;

  const seen = new Set([correct]);
  /** @type {string[]} */
  const uniqueDistractors = [];
  for (const candidate of draft.distractors) {
    const trimmed = candidate.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    uniqueDistractors.push(trimmed);
    if (uniqueDistractors.length === 3) break;
  }
  if (uniqueDistractors.length < 3) return null;

  const options = shuffle([correct, ...uniqueDistractors], rng);
  const correctIndex = options.indexOf(correct);
  if (options.length !== 4 || new Set(options).size !== 4 || correctIndex < 0) return null;

  return {
    id: draft.id,
    type: draft.type,
    prompt: draft.prompt,
    options,
    correctIndex,
    explanation: draft.explanation,
  };
}

/**
 * Deduplicate foods by display name while preferring entries with more populated nutrients.
 * @param {readonly BatasKuFood[]} foods
 * @returns {BatasKuFood[]}
 */
function uniqueNamedFoods(foods) {
  /** @type {Map<string, BatasKuFood>} */
  const byName = new Map();
  for (const food of foods) {
    const key = food.name.toLowerCase();
    const existing = byName.get(key);
    if (!existing) {
      byName.set(key, food);
      continue;
    }
    const existingCount = NUTRIENT_KEYS.filter(
      (k) => getNutrientMeasurement(existing, k) !== null,
    ).length;
    const nextCount = NUTRIENT_KEYS.filter((k) => getNutrientMeasurement(food, k) !== null).length;
    if (nextCount > existingCount) byName.set(key, food);
  }
  return [...byName.values()];
}

/**
 * @param {readonly BatasKuFood[]} foods
 * @param {() => number} rng
 * @returns {Array<ChallengeQuestion & { _foodId: string }>}
 */
function generateAmountQuestions(foods, rng) {
  /** @type {Array<ChallengeQuestion & { _foodId: string }>} */
  const results = [];

  for (const food of shuffle(foods, rng)) {
    const availableKeys = shuffle(
      NUTRIENT_KEYS.filter((key) => {
        const m = getNutrientMeasurement(food, key);
        return m !== null;
      }),
      rng,
    );

    for (const key of availableKeys) {
      const target = getNutrientMeasurement(food, key);
      if (!target) continue;
      const spec = NUTRIENT_SPECS[key];

      // Gather real values from other foods converted into the target unit.
      const otherFormatted = shuffle(
        foods
          .filter((other) => other.id !== food.id)
          .map((other) => getNutrientMeasurement(other, key))
          .filter(/** @returns {m is Measurement} */ (m) => m !== null)
          .map((m) => formatNutrientAmount(fromGrams(m.grams, target.unit), target.unit)),
        rng,
      );

      const distractors = [...otherFormatted];
      const step =
        target.unit === 'mg'
          ? 15
          : target.amount > 0 && target.amount < 2
            ? 0.5
            : target.amount < 10
              ? 2
              : 4;
      const candidateSteps = [step, -step, step * 2, step * 3, -step * 2, step * 4];
      for (const delta of candidateSteps) {
        const candidateValue = roundClean(target.amount + delta);
        if (candidateValue < 0 || candidateValue === target.amount) continue;
        distractors.push(formatNutrientAmount(candidateValue, target.unit));
      }

      const servingNote = food.portion_label ? ` (${food.portion_label})` : '';
      const built = buildQuestion(
        {
          id: `amount-${food.id}-${key}`,
          type: 'amount',
          prompt: `How much ${spec.english} is in one serving of ${food.name}?`,
          correctOption: target.formatted,
          distractors,
          explanation: `One serving of ${food.name}${servingNote} contains ${target.formatted} of ${spec.english} (${spec.indonesian}).`,
        },
        rng,
      );
      if (built) {
        results.push({ ...built, _foodId: food.id });
        break; // At most one amount question per food candidate
      }
    }
  }
  return results;
}

/**
 * @param {readonly BatasKuFood[]} foods
 * @param {'more' | 'least'} mode
 * @param {() => number} rng
 * @returns {Array<ChallengeQuestion & { _foodId: string }>}
 */
function generateComparisonQuestions(foods, mode, rng) {
  /** @type {Array<ChallengeQuestion & { _foodId: string }>} */
  const results = [];

  for (const key of shuffle(NUTRIENT_KEYS, rng)) {
    const spec = NUTRIENT_SPECS[key];
    const entries = foods
      .map((food) => ({ food, measurement: getNutrientMeasurement(food, key) }))
      .filter(
        /** @returns {entry is { food: BatasKuFood, measurement: Measurement }} */
        (entry) => entry.measurement !== null,
      );
    if (entries.length < 4) continue;

    // Group by distinct gram value so the 4 options never create a tie for the extremum.
    const sorted = [...entries].sort((a, b) =>
      mode === 'more'
        ? b.measurement.grams - a.measurement.grams
        : a.measurement.grams - b.measurement.grams,
    );

    const winner = sorted[0];
    const distractors = [];
    for (const candidate of sorted.slice(1)) {
      const strictlyDifferent =
        mode === 'more'
          ? candidate.measurement.grams < winner.measurement.grams
          : candidate.measurement.grams > winner.measurement.grams;
      if (strictlyDifferent) {
        distractors.push(candidate);
      }
    }
    if (distractors.length < 3) continue;

    const chosenDistractors = shuffle(distractors, rng).slice(0, 3);
    const prompt =
      mode === 'more'
        ? `Which food contains more ${spec.english} per serving?`
        : `Which food contains the least ${spec.english} per serving?`;

    const explanation =
      mode === 'more'
        ? `${winner.food.name} contains ${winner.measurement.formatted} of ${spec.english} per serving, which is more than the other options. 'More' means lebih banyak.`
        : `${winner.food.name} has the least ${spec.english} (${winner.measurement.formatted} per serving). 'The least' means paling sedikit.`;

    const built = buildQuestion(
      {
        id: `${mode}-${key}-${winner.food.id}`,
        type: mode,
        prompt,
        correctOption: winner.food.name,
        distractors: chosenDistractors.map((entry) => entry.food.name),
        explanation,
      },
      rng,
    );
    if (built) results.push({ ...built, _foodId: winner.food.id });
  }
  return results;
}

/**
 * @param {readonly BatasKuFood[]} foods
 * @param {() => number} rng
 * @returns {Array<ChallengeQuestion & { _foodId: string }>}
 */
function generateServingSizeQuestions(foods, rng) {
  /** @type {Array<ChallengeQuestion & { _foodId: string }>} */
  const results = [];
  const withServing = foods.filter((food) => Boolean(food.portion_label));
  const distinctLabels = [
    ...new Set(withServing.map((food) => /** @type {string} */ (food.portion_label))),
  ];
  if (distinctLabels.length < 4) return results;

  for (const food of shuffle(withServing, rng)) {
    const label = /** @type {string} */ (food.portion_label);
    const otherLabels = shuffle(
      distinctLabels.filter((candidate) => candidate !== label),
      rng,
    );
    const built = buildQuestion(
      {
        id: `serving-${food.id}`,
        type: 'serving',
        prompt: `What is the serving size of ${food.name}?`,
        correctOption: label,
        distractors: otherLabels,
        explanation: `On the nutrition label, the serving size ('ukuran porsi') of ${food.name} is '${label}'.`,
      },
      rng,
    );
    if (built) results.push({ ...built, _foodId: food.id });
  }
  return results;
}

/**
 * @param {readonly BatasKuFood[]} foods
 * @param {() => number} rng
 * @returns {Array<ChallengeQuestion & { _foodId: string }>}
 */
function generateStatementQuestions(foods, rng) {
  /** @type {Array<ChallengeQuestion & { _foodId: string }>} */
  const results = [];

  for (const food of shuffle(foods, rng)) {
    const populated = NUTRIENT_KEYS.map((key) => ({
      key,
      spec: NUTRIENT_SPECS[key],
      measurement: getNutrientMeasurement(food, key),
    })).filter(
      /** @returns {item is { key: NutrientKey, spec: NutrientSpec, measurement: Measurement }} */
      (item) => item.measurement !== null,
    );

    if (populated.length < 2) continue;

    // Pick a primary factual statement about one non-zero nutrient (or first available)
    const primary = populated.find((item) => item.measurement.amount > 0) ?? populated[0];
    const correctOption = `One serving contains ${primary.measurement.formatted} of ${primary.spec.english}.`;

    /** @type {string[]} */
    const distractors = [];

    // 1) Wrong amount for the same nutrient using another food's value or offset
    const otherMeasurements = foods
      .filter((other) => other.id !== food.id)
      .map((other) => getNutrientMeasurement(other, primary.key))
      .filter(
        /** @returns {m is Measurement} */
        (m) => m !== null && m.grams !== primary.measurement.grams,
      );
    for (const other of shuffle(otherMeasurements, rng)) {
      const converted = formatNutrientAmount(
        fromGrams(other.grams, primary.measurement.unit),
        primary.measurement.unit,
      );
      if (converted !== primary.measurement.formatted) {
        distractors.push(`One serving contains ${converted} of ${primary.spec.english}.`);
        break;
      }
    }

    // 2) Inverted nutrient comparison using canonical grams (unit-safe across g vs mg)
    const paired = populated.find((item) => item.key !== primary.key);
    if (paired && paired.measurement.grams !== primary.measurement.grams) {
      const higher = primary.measurement.grams > paired.measurement.grams ? primary : paired;
      const lower = higher === primary ? paired : primary;
      distractors.push(
        `One serving contains more ${lower.spec.english} than ${higher.spec.english}.`,
      );
    }

    // 3) Wrong serving size taken from another food
    if (food.portion_label) {
      const otherServing = shuffle(
        foods.filter((other) => other.portion_label && other.portion_label !== food.portion_label),
        rng,
      )[0];
      if (otherServing?.portion_label) {
        distractors.push(`Its serving size is ${otherServing.portion_label}.`);
      }
    }

    // 4) False zero claim when nutrient > 0, or false non-zero claim when nutrient === 0
    if (primary.measurement.amount > 0) {
      distractors.push(`It contains no ${primary.spec.english} (0 ${primary.measurement.unit}).`);
    } else {
      const fallbackAmount = primary.measurement.unit === 'mg' ? 25 : 5;
      distractors.push(
        `One serving contains ${formatNutrientAmount(fallbackAmount, primary.measurement.unit)} of ${primary.spec.english}.`,
      );
    }

    // 5) Fallback false amount if still < 3 distractors
    if (distractors.length < 3) {
      const delta = primary.measurement.unit === 'mg' ? 20 : 6;
      const wrongAmount = formatNutrientAmount(
        roundClean(primary.measurement.amount + delta),
        primary.measurement.unit,
      );
      distractors.push(`One serving contains ${wrongAmount} of ${primary.spec.english}.`);
    }

    const summary = populated
      .slice(0, 3)
      .map((item) => `${item.measurement.formatted} of ${item.spec.english}`)
      .join(', ');

    const built = buildQuestion(
      {
        id: `statement-${food.id}`,
        type: 'statement',
        prompt: `According to the nutrition label for ${food.name}, which statement is correct?`,
        correctOption,
        distractors,
        explanation: `Read the label carefully: one serving of ${food.name} contains ${summary}.`,
      },
      rng,
    );
    if (built) results.push({ ...built, _foodId: food.id });
  }

  return results;
}

/**
 * Dynamically generate up to 5 English vocabulary and label-reading questions from BatasKu food data.
 * @param {readonly unknown[]} rawFoods
 * @param {{ maxQuestions?: number, rng?: () => number }} [options]
 * @returns {ChallengeQuestion[]}
 */
export function generateFoodChallengeQuestions(rawFoods, options = {}) {
  if (!Array.isArray(rawFoods) || rawFoods.length === 0) return [];
  const maxQuestions = Math.max(0, Math.min(5, options.maxQuestions ?? 5));
  if (maxQuestions === 0) return [];
  const rng = options.rng ?? Math.random;

  const sanitized = rawFoods
    .map(sanitizeFood)
    .filter(/** @returns {food is BatasKuFood} */ (food) => food !== null);
  const foods = uniqueNamedFoods(sanitized);
  if (foods.length === 0) return [];

  const buckets = [
    generateAmountQuestions(foods, rng),
    generateComparisonQuestions(foods, 'more', rng),
    generateServingSizeQuestions(foods, rng),
    generateComparisonQuestions(foods, 'least', rng),
    generateStatementQuestions(foods, rng),
  ];

  /** @type {Array<ChallengeQuestion & { _foodId: string }>} */
  const picked = [];
  const usedIds = new Set();
  const usedPrompts = new Set();

  // First pass: pick one question from each template family for diverse English practice.
  for (const bucket of buckets) {
    if (picked.length >= maxQuestions) break;
    const candidate = bucket.find((q) => !usedIds.has(q.id) && !usedPrompts.has(q.prompt));
    if (candidate) {
      picked.push(candidate);
      usedIds.add(candidate.id);
      usedPrompts.add(candidate.prompt);
    }
  }

  // Second pass: fill up to maxQuestions if fewer than 5 template families produced a question.
  if (picked.length < maxQuestions) {
    const remainingPool = shuffle(buckets.flat(), rng);
    for (const candidate of remainingPool) {
      if (picked.length >= maxQuestions) break;
      if (usedIds.has(candidate.id) || usedPrompts.has(candidate.prompt)) continue;
      picked.push(candidate);
      usedIds.add(candidate.id);
      usedPrompts.add(candidate.prompt);
    }
  }

  return shuffle(picked, rng).map(({ _foodId, ...question }) => question);
}
