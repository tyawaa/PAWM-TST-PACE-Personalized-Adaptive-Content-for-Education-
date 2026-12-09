import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import FoodVocabularyLesson from '../src/components/FoodVocabularyLesson';
import FoodChallengeScreen from '../src/screens/FoodChallengeScreen';
import { getBatasKuFoods, getProgress } from '../src/services/ApiService';

jest.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({
    session: { access_token: 'test-token', user: { id: 'u1', name: 'Siswa', username: 'siswa' } },
  }),
}));

jest.mock('../src/services/ApiService', () => {
  const actual = jest.requireActual('../src/services/ApiService');
  return {
    ...actual,
    getBatasKuFoods: jest.fn(),
    getProgress: jest.fn(),
    createAssessment: jest.fn(),
  };
});

afterEach(() => {
  cleanup();
  jest.clearAllMocks();
});

const INITIAL_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 24, left: 0, right: 0, bottom: 16 },
};

const MOCK_FOODS = [
  {
    id: '1',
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
    id: '2',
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
    id: '3',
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
    id: '4',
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

function renderChallenge() {
  const navigation = /** @type {any} */ ({ goBack: jest.fn(), replace: jest.fn() });
  const route = /** @type {any} */ ({ params: undefined });
  return render(
    <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
      <FoodChallengeScreen navigation={navigation} route={route} />
    </SafeAreaProvider>,
  );
}

test('FoodVocabularyLesson menampilkan tombol Start Challenge', async () => {
  const onStartChallenge = jest.fn();
  await render(
    <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
      <FoodVocabularyLesson
        grade={4}
        materials={[]}
        loading={false}
        error={null}
        onRetry={jest.fn()}
        onBack={jest.fn()}
        onStartChallenge={onStartChallenge}
        practice={null}
      />
    </SafeAreaProvider>,
  );

  await fireEvent.press(screen.getByRole('button', { name: 'Start Challenge' }));
  expect(onStartChallenge).toHaveBeenCalledTimes(1);
});

test('FoodChallengeScreen memuat soal dari BatasKu, memberi umpan balik langsung, dan menghitung skor', async () => {
  /** @type {jest.Mock} */ (getBatasKuFoods).mockResolvedValue(MOCK_FOODS);
  /** @type {jest.Mock} */ (getProgress).mockResolvedValue([
    {
      concept_id: 'food-vocabulary',
      title: 'Food vocabulary',
      status: 'not_assessed',
      score: null,
      assessment_id: null,
      updated_at: null,
      missing_prerequisites: [],
    },
  ]);

  renderChallenge();

  await waitFor(() => {
    expect(screen.getByText('FOOD VOCABULARY CHALLENGE')).toBeTruthy();
  });
  expect(screen.getByText('Soal 1 dari 5')).toBeTruthy();
  expect(screen.getByText('Yuk, jawab!')).toBeTruthy();

  for (let step = 0; step < 5; step += 1) {
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(4);
    await fireEvent.press(radios[0]);
    expect(screen.getByText(/Correct!|Not quite right\./)).toBeTruthy();

    const nextButton =
      step < 4
        ? screen.getByRole('button', { name: 'Next Question' })
        : screen.getByRole('button', { name: 'See Score' });
    await fireEvent.press(nextButton);
  }

  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Try Again' })).toBeTruthy();
  });
  expect(screen.getByText(/of 5 answers correct/)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Mulai Asesmen Resmi PACE' })).toBeTruthy();
});

test('FoodChallengeScreen menampilkan error ramah dan tombol coba lagi saat API gagal', async () => {
  /** @type {jest.Mock} */ (getBatasKuFoods)
    .mockRejectedValueOnce(new Error('API tidak dapat dihubungi. Periksa server dan koneksi.'))
    .mockResolvedValueOnce(MOCK_FOODS);
  /** @type {jest.Mock} */ (getProgress).mockResolvedValue([]);

  renderChallenge();

  await waitFor(() => {
    expect(screen.getByText('BatasKu sedang tidak dapat dihubungi')).toBeTruthy();
  });
  expect(screen.getByText('API tidak dapat dihubungi. Periksa server dan koneksi.')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', { name: 'Coba lagi' }));
  await waitFor(() => {
    expect(screen.getByText('FOOD VOCABULARY CHALLENGE')).toBeTruthy();
  });
});

test('FoodChallengeScreen menampilkan status kosong saat API mengembalikan array kosong', async () => {
  /** @type {jest.Mock} */ (getBatasKuFoods).mockResolvedValue([]);
  /** @type {jest.Mock} */ (getProgress).mockResolvedValue([]);

  renderChallenge();

  await waitFor(() => {
    expect(screen.getByText('Soal tantangan belum tersedia')).toBeTruthy();
  });
  expect(screen.getByRole('button', { name: 'Coba lagi' })).toBeTruthy();
});
