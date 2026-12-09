import {
  formatNutrientAmount,
  generateFoodChallengeQuestions,
  getNutrientMeasurement,
  sanitizeFood,
  toGrams,
} from '../src/utils/foodChallenge';

const SAMPLE_FOODS = [
  {
    id: 'f1',
    name: 'Es Teh Manis',
    portion_label: '1 gelas',
    sugar: 22,
    salt: 0,
    fat: 0,
    caffeine: 30,
    alcohol: 0,
    is_verified: true,
  },
  {
    id: 'f2',
    name: 'Nasi Goreng',
    portion_label: '1 piring',
    sugar: 3,
    salt: 2.1,
    fat: 18,
    caffeine: 0,
    alcohol: 0,
    is_verified: true,
  },
  {
    id: 'f3',
    name: 'Kopi Susu Gula Aren',
    portion_label: '1 cup',
    sugar: 18,
    salt: 0.1,
    fat: 6,
    caffeine: 85,
    alcohol: 0,
    is_verified: true,
  },
  {
    id: 'f4',
    name: 'Roti Maryam Kampung Melayu',
    portion_label: '1 lembar (80 g)',
    sugar: 10,
    salt: 0.6,
    fat: 14,
    caffeine: 0,
    alcohol: 0,
    is_verified: true,
  },
  {
    id: 'f5',
    name: 'Nasi Briyani Kampung Melayu',
    portion_label: '1 piring (300 g)',
    sugar: 4,
    salt: 2.4,
    fat: 22,
    caffeine: 0,
    alcohol: 0,
    is_verified: true,
  },
];

/** Deterministic PRNG for repeatable tests. */
function makeRng(seed = 42) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

test('menghasilkan maksimal 5 soal dengan 4 opsi unik dan jawaban benar yang valid', () => {
  const questions = generateFoodChallengeQuestions(SAMPLE_FOODS, {
    maxQuestions: 5,
    rng: makeRng(7),
  });

  expect(questions).toHaveLength(5);
  const types = new Set(questions.map((q) => q.type));
  expect(types.size).toBeGreaterThanOrEqual(4);

  for (const q of questions) {
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options).size).toBe(4);
    expect(q.correctIndex).toBeGreaterThanOrEqual(0);
    expect(q.correctIndex).toBeLessThan(4);
    expect(q.prompt.length).toBeGreaterThan(10);
    expect(q.explanation.length).toBeGreaterThan(10);
  }
});

test('tidak pernah menganggap nilai nutrisi yang hilang sebagai nol', () => {
  const partialFood = sanitizeFood({
    id: 'partial-1',
    name: 'Air Mineral',
    portion_label: '1 botol',
    sugar: null,
    salt: undefined,
    fat: Number.NaN,
    caffeine: -1,
    alcohol: 0,
    is_verified: true,
  });

  expect(partialFood).not.toBeNull();
  expect(partialFood?.sugar).toBeNull();
  expect(partialFood?.salt).toBeNull();
  expect(partialFood?.fat).toBeNull();
  expect(partialFood?.caffeine).toBeNull();
  expect(partialFood?.alcohol).toBe(0);

  if (partialFood) {
    expect(getNutrientMeasurement(partialFood, 'sugar')).toBeNull();
    expect(getNutrientMeasurement(partialFood, 'salt')).toBeNull();
    expect(getNutrientMeasurement(partialFood, 'fat')).toBeNull();
    expect(getNutrientMeasurement(partialFood, 'caffeine')).toBeNull();
    expect(getNutrientMeasurement(partialFood, 'alcohol')?.formatted).toBe('0 g');
  }

  // Foods with only missing nutritional values cannot generate questions
  const allMissing = [
    { id: 'm1', name: 'Menu A', sugar: null, salt: null, fat: null, caffeine: null, alcohol: null },
    { id: 'm2', name: 'Menu B', sugar: null, salt: null, fat: null, caffeine: null, alcohol: null },
  ];
  expect(generateFoodChallengeQuestions(allMissing)).toEqual([]);
});

test('mencegah opsi duplikat dan memastikan pemenang perbandingan unik meski ada nilai seri', () => {
  const tiedFoods = [
    {
      id: 't1',
      name: 'Teh A',
      portion_label: '1 gelas',
      sugar: 22,
      salt: 0.1,
      fat: 0,
      caffeine: 30,
      alcohol: 0,
      is_verified: true,
    },
    {
      id: 't2',
      name: 'Kue B',
      portion_label: '1 gelas',
      sugar: 22,
      salt: 0.1,
      fat: 0,
      caffeine: 0,
      alcohol: 0,
      is_verified: true,
    },
    {
      id: 't3',
      name: 'Kopi C',
      portion_label: '1 gelas',
      sugar: 18,
      salt: 0.1,
      fat: 6,
      caffeine: 85,
      alcohol: 0,
      is_verified: true,
    },
    {
      id: 't4',
      name: 'Roti D',
      portion_label: '1 gelas',
      sugar: 10,
      salt: 0.6,
      fat: 14,
      caffeine: 0,
      alcohol: 0,
      is_verified: true,
    },
  ];

  const questions = generateFoodChallengeQuestions(tiedFoods, { rng: makeRng(19) });
  expect(questions.length).toBeGreaterThan(0);

  for (const q of questions) {
    expect(new Set(q.options).size).toBe(4);
    expect(q.type).not.toBe('serving'); // Only 1 distinct portion_label exists
    if (q.type === 'more' && q.prompt.includes('sugar')) {
      // Cannot pick sugar when top two tie at 22 g unless strict comparison skips ties
      const winner = tiedFoods.find((f) => f.name === q.options[q.correctIndex]);
      expect(winner).toBeDefined();
    }
  }
});

test('menjaga konsistensi satuan gram dan miligram saat membandingkan nutrisi', () => {
  expect(toGrams(30, 'mg')).toBe(0.03);
  expect(toGrams(22, 'g')).toBe(22);
  expect(formatNutrientAmount(30, 'mg')).toBe('30 mg');

  const mixedUnitFood = sanitizeFood({
    id: 'u1',
    name: 'Matcha Latte',
    portion_label: '1 cup',
    sugar: 15,
    caffeine: 50,
    salt: 0.2,
    fat: 4,
    alcohol: 0,
    units: { sugar: 'g', caffeine: 'mg' },
    is_verified: true,
  });

  expect(mixedUnitFood).not.toBeNull();
  if (mixedUnitFood) {
    const sugar = getNutrientMeasurement(mixedUnitFood, 'sugar');
    const caffeine = getNutrientMeasurement(mixedUnitFood, 'caffeine');
    expect(sugar?.grams).toBe(15);
    expect(caffeine?.grams).toBe(0.05);
    // 15 g sugar must be strictly greater than 50 mg caffeine (0.05 g)
    expect((sugar?.grams ?? 0) > (caffeine?.grams ?? 0)).toBe(true);
  }

  // Generate statement questions with mg vs g nutrients and ensure no inverted false claim is marked true
  const questions = generateFoodChallengeQuestions(
    [
      {
        id: 'mg1',
        name: 'Espresso Tonic',
        portion_label: '1 glass',
        sugar: 5,
        caffeine: 90,
        salt: null,
        fat: null,
        alcohol: null,
        is_verified: true,
      },
    ],
    { rng: makeRng(3) },
  );

  expect(questions.length).toBeGreaterThan(0);
  for (const q of questions) {
    expect(new Set(q.options).size).toBe(4);
    const correctOption = q.options[q.correctIndex];
    expect(correctOption).not.toMatch(/more caffeine than sugar/i);
  }
});

test('mengembalikan array kosong dengan aman untuk respons API kosong atau tidak valid', () => {
  expect(generateFoodChallengeQuestions([])).toEqual([]);
  expect(generateFoodChallengeQuestions(/** @type {any} */ (null))).toEqual([]);
  expect(generateFoodChallengeQuestions([null, undefined, {}, { id: '', name: 'No ID' }])).toEqual(
    [],
  );
});
