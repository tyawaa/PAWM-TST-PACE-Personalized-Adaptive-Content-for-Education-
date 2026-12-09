import { render, screen, fireEvent, cleanup } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AssessmentScreen from '../src/screens/AssessmentScreen';

jest.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({
    session: { access_token: 'test-token', user: { id: 'u1', name: 'Siswa', username: 'siswa' } },
  }),
}));

afterEach(cleanup);

const INITIAL_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 24, left: 0, right: 0, bottom: 16 },
};

/** @param {string} conceptId @param {string} prompt @param {string[]} options */
function renderAssessment(conceptId, prompt, options) {
  const assessment = {
    id: 'a-1',
    concept_id: conceptId,
    questions: [
      { id: 'q-1', prompt, options },
      { id: 'q-2', prompt: 'Soal kedua', options: ['Satu', 'Dua'] },
    ],
    result: null,
  };
  const navigation = /** @type {any} */ ({ goBack: jest.fn(), replace: jest.fn() });
  const route = /** @type {any} */ ({ params: { assessment } });
  return render(
    <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
      <AssessmentScreen route={route} navigation={navigation} />
    </SafeAreaProvider>,
  );
}

test('semua latihan menampilkan kartu soal dengan ajakan dan maskot kuis', async () => {
  await renderAssessment('travel-vocabulary', "Apa arti 'entrance'?", [
    'Pintu masuk',
    'Pintu keluar',
  ]);
  expect(screen.getByText('PILIH SATU JAWABAN')).toBeTruthy();
  expect(screen.getByText('Yuk, jawab!')).toBeTruthy();
  expect(screen.getByText("Apa arti 'entrance'?")).toBeTruthy();

  await fireEvent.press(screen.getByRole('radio', { name: 'Pintu masuk' }));
  expect(screen.getByRole('button', { name: 'Lanjut' }).props.accessibilityState.disabled).toBe(
    false,
  );
});
