import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PaceMascot from '../components/PaceMascot';
import {
  BackButton,
  Button,
  EmptyState,
  ErrorText,
  ProgressBar,
  Screen,
  TextButton,
} from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import { submitAssessment, errorMessage } from '../services/ApiService';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

/** @param {import('../types').AssessmentScreenProps} props @returns {import('react').JSX.Element} */
export default function AssessmentScreen({ route, navigation }) {
  const { assessment } = route.params;
  const { session } = useAuth();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(/** @type {Record<string, number>} */ ({}));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const insets = useSafeAreaInsets();
  const question = assessment.questions[index];
  const total = assessment.questions.length;
  if (!question)
    return (
      <Screen>
        <BackButton onPress={() => navigation.goBack()} />
        <EmptyState
          title="Soal tidak tersedia"
          message="Kembali ke materi dan buat sesi latihan baru."
          onRetry={null}
        />
      </Screen>
    );
  const selected = answers[question.id];
  const complete = Object.keys(answers).length === total;

  /** @returns {Promise<void>} */
  async function submit() {
    if (!session) throw new Error('Pengiriman jawaban membutuhkan sesi pengguna.');
    setBusy(true);
    setError(null);
    try {
      const payload = assessment.questions.map((entry) => ({
        question_id: entry.id,
        selected_index: answers[entry.id],
      }));
      const result = await submitAssessment(assessment.id, payload, session.access_token);
      navigation.replace('Result', { result, questions: assessment.questions });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen>
      <BackButton onPress={() => navigation.goBack()} />
      <View style={styles.top}>
        <View style={styles.progress}>
          <Text style={styles.eyebrow}>LATIHAN BAHASA INGGRIS</Text>
          <Text style={styles.step}>
            Soal {index + 1} dari {total}
          </Text>
          <ProgressBar value={((index + 1) / total) * 100} />
        </View>
        <PaceMascot size={64} />
      </View>
      <ScrollView key={question.id} style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.questionCard}>
          <Text accessibilityRole="header" style={styles.prompt}>
            {question.prompt}
          </Text>
          <Text style={styles.instruction}>Pilih satu jawaban.</Text>
        </View>
        <View style={styles.options}>
          {question.options.map((option, optionIndex) => (
            <Pressable
              key={optionIndex}
              accessibilityRole="radio"
              accessibilityLabel={option}
              accessibilityState={{ checked: selected === optionIndex, disabled: busy }}
              disabled={busy}
              onPress={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
              style={[styles.option, selected === optionIndex && styles.selected]}
            >
              <View
                style={[styles.optionLetter, selected === optionIndex && styles.selectedLetter]}
              >
                <Text
                  style={[styles.letter, selected === optionIndex && styles.selectedLetterText]}
                >
                  {String.fromCharCode(65 + optionIndex)}
                </Text>
              </View>
              <Text style={styles.optionText}>{option}</Text>
              {selected === optionIndex ? (
                <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} />
              ) : null}
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.actions, { paddingBottom: Math.max(12, insets.bottom) }]}>
        <ErrorText message={error} />
        {index === total - 1 ? (
          <Button
            title="Kirim jawaban"
            onPress={() => {
              void submit();
            }}
            busy={busy}
            disabled={!complete}
          />
        ) : (
          <Button
            title="Lanjut"
            onPress={() => setIndex((current) => current + 1)}
            busy={false}
            disabled={selected === undefined}
          />
        )}
        {index > 0 && !busy ? (
          <TextButton title="Soal sebelumnya" onPress={() => setIndex((current) => current - 1)} />
        ) : null}
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 18 },
  top: { margin: 20, marginTop: 7, flexDirection: 'row', alignItems: 'center', gap: 10 },
  progress: { flex: 1 },
  eyebrow: {
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: COLORS.primary,
    marginBottom: 5,
  },
  step: { fontFamily: FONTS.heading, fontSize: 22, color: COLORS.text, marginBottom: 8 },
  questionCard: {
    backgroundColor: COLORS.sky,
    padding: 19,
    borderRadius: 23,
    marginBottom: 15,
  },
  prompt: { fontFamily: FONTS.heading, fontSize: 25, lineHeight: 31, color: COLORS.text },
  instruction: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 7,
  },
  options: { gap: 9 },
  option: {
    borderWidth: 1,
    borderBottomWidth: 3,
    borderColor: COLORS.border,
    borderRadius: 17,
    backgroundColor: COLORS.card,
    minHeight: 56,
    padding: 10,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  selected: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  optionLetter: {
    width: 33,
    height: 33,
    borderRadius: 12,
    backgroundColor: COLORS.lilac,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedLetter: { backgroundColor: COLORS.primary },
  letter: { fontFamily: FONTS.bodyBold, color: COLORS.muted },
  selectedLetterText: { color: COLORS.card },
  optionText: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 21,
    flex: 1,
  },
  actions: {
    paddingTop: 8,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
});
