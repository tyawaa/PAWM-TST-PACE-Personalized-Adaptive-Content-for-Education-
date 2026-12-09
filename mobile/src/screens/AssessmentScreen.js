import { lessonText } from '../utils/lessonText';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import questionCardBg from '../../assets/quiz-question-card-bg.png';
import PaceMascot from '../components/PaceMascot';
import {
  BackButton,
  Button,
  EmptyState,
  ErrorText,
  ProgressSegments,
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
      navigation.replace('Result', {
        result,
        questions: assessment.questions,
        answers,
        concept: route.params.concept,
      });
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
        <View style={styles.progressLabel}>
          <Text style={styles.eyebrow}>LATIHAN BAHASA INGGRIS</Text>
          <Text style={styles.step}>
            Soal {index + 1} dari {total}
          </Text>
        </View>
        <ProgressSegments
          current={index + 1}
          total={total}
          fillColor={COLORS.primary}
          trackColor={COLORS.border}
        />
      </View>
      <ScrollView key={question.id} style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.questionCard}>
          <Image
            accessible={false}
            pointerEvents="none"
            resizeMode="cover"
            source={questionCardBg}
            style={styles.questionCardBg}
          />
          <View style={styles.questionCopy}>
            <Text style={styles.instruction}>PILIH SATU JAWABAN</Text>
            <Text accessibilityRole="header" style={styles.prompt}>
              {lessonText(assessment.concept_id, question.prompt)}
            </Text>
          </View>
          <View style={styles.questionArt}>
            <View accessible={false} style={styles.callout}>
              <Text style={styles.calloutText}>Yuk, jawab!</Text>
              <View style={styles.calloutTail} />
            </View>
            <PaceMascot size={88} variant="quiz" />
          </View>
        </View>
        <View style={styles.options}>
          {question.options.map((option, optionIndex) => (
            <Pressable
              key={optionIndex}
              accessibilityRole="radio"
              accessibilityLabel={lessonText(assessment.concept_id, option)}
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
              <Text style={styles.optionText}>{lessonText(assessment.concept_id, option)}</Text>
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
            icon="checkmark"
            onPress={() => {
              void submit();
            }}
            busy={busy}
            disabled={!complete}
          />
        ) : (
          <Button
            title="Lanjut"
            icon="arrow-forward"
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
  top: { margin: 20, marginTop: 12, gap: 8 },
  progressLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  eyebrow: {
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: COLORS.primary,
  },
  step: { fontFamily: FONTS.bodyBold, fontSize: 13, color: COLORS.muted },
  questionCard: {
    backgroundColor: COLORS.accentSoft,
    paddingLeft: 18,
    paddingRight: 10,
    minHeight: 118,
    borderWidth: 1,
    borderColor: COLORS.accentHighlight,
    borderRadius: 18,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  questionCardBg: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  questionCopy: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 9,
  },
  questionArt: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: 10,
    flexShrink: 0,
  },
  callout: {
    alignItems: 'center',
    marginRight: 12,
    marginBottom: -2,
    transform: [{ rotate: '-6deg' }],
  },
  calloutText: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 11.5,
    color: COLORS.muted,
    fontStyle: 'italic',
  },
  calloutTail: {
    width: 9,
    height: 8,
    borderLeftWidth: 1.5,
    borderBottomLeftRadius: 8,
    borderColor: COLORS.accent,
    opacity: 0.55,
    marginTop: 1,
    marginLeft: 6,
  },
  prompt: { fontFamily: FONTS.heading, fontSize: 21, lineHeight: 27, color: COLORS.primaryDark },
  instruction: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.accent,
    fontSize: 10,
    letterSpacing: 0.5,
    backgroundColor: COLORS.warningPill,
    alignSelf: 'flex-start',
    borderRadius: 8,
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  options: { gap: 10 },
  option: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    minHeight: 60,
    padding: 12,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  selected: {
    backgroundColor: COLORS.scarfSoft,
    borderWidth: 2,
    borderColor: COLORS.scarf,
    padding: 11,
  },
  optionLetter: {
    width: 33,
    height: 33,
    borderRadius: 9,
    backgroundColor: COLORS.neutralSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedLetter: { backgroundColor: COLORS.primarySoft },
  letter: { fontFamily: FONTS.bodyBold, color: COLORS.muted },
  selectedLetterText: { color: COLORS.primaryDark },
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
