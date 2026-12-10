import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PaceMascot from '../components/PaceMascot';
import QuizQuestionCard from '../components/QuizQuestionCard';
import ScoreRing from '../components/ScoreRing';
import {
  BackButton,
  Button,
  EmptyState,
  ErrorText,
  Loading,
  ProgressSegments,
  Screen,
  TextButton,
} from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import {
  createAssessment,
  errorMessage,
  getBatasKuFoods,
  getProgress,
} from '../services/ApiService';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { generateFoodChallengeQuestions } from '../utils/foodChallenge';
import { loadWithCache } from '../services/partnerCache';

/** @typedef {{ status: 'loading' } | { status: 'error', message: string } | { status: 'empty' } | { status: 'ready', questions: import('../types').ChallengeQuestion[], foodCount: number }} ChallengeState */

/** @param {import('../types').FoodChallengeScreenProps} props @returns {import('react').JSX.Element} */
export default function FoodChallengeScreen({ navigation, route }) {
  const concept = route.params?.concept;
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const [state, setState] = useState(/** @type {ChallengeState} */ ({ status: 'loading' }));
  const [revision, setRevision] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(/** @type {Record<string, number>} */ ({}));
  const [finished, setFinished] = useState(false);
  const [officialStatus, setOfficialStatus] = useState(
    /** @type {import('../types').Progress | null} */ (null),
  );
  const [startingOfficial, setStartingOfficial] = useState(false);
  const [officialError, setOfficialError] = useState('');

  const reload = useCallback(() => {
    setIndex(0);
    setAnswers({});
    setFinished(false);
    setOfficialError('');
    setRevision((value) => value + 1);
  }, []);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    loadWithCache('batasku:foods', getBatasKuFoods)
      .then(({ data: foods }) => {
        if (!active) return;
        const questions = generateFoodChallengeQuestions(foods, { maxQuestions: 5 });
        if (questions.length === 0) {
          setState({ status: 'empty' });
          return;
        }
        setState({ status: 'ready', questions, foodCount: foods.length });
      })
      .catch((failure) => {
        if (!active) return;
        setState({ status: 'error', message: errorMessage(failure) });
      });
    return () => {
      active = false;
    };
  }, [revision]);

  useEffect(() => {
    let active = true;
    if (!session) return;
    getProgress(session.access_token)
      .then((items) => {
        if (!active) return;
        const match = items.find((entry) => entry.concept_id === 'food-vocabulary') ?? null;
        setOfficialStatus(match);
      })
      .catch(() => {
        // Optional PACE progress hint; ignore silently if unavailable.
      });
    return () => {
      active = false;
    };
  }, [session, revision]);

  async function startOfficialAssessment() {
    if (!session || startingOfficial) return;
    setStartingOfficial(true);
    setOfficialError('');
    try {
      const assessment = await createAssessment('food-vocabulary', session.access_token);
      navigation.replace('Assessment', { assessment, concept });
    } catch (failure) {
      setOfficialError(errorMessage(failure));
    } finally {
      setStartingOfficial(false);
    }
  }

  if (state.status === 'loading') {
    return (
      <Screen>
        <BackButton onPress={() => navigation.goBack()} />
        <Loading message="Mengambil data makanan dari BatasKu..." />
      </Screen>
    );
  }

  if (state.status === 'error') {
    return (
      <Screen>
        <BackButton onPress={() => navigation.goBack()} />
        <EmptyState
          title="BatasKu sedang tidak dapat dihubungi"
          message={state.message}
          onRetry={reload}
        />
      </Screen>
    );
  }

  if (state.status === 'empty') {
    return (
      <Screen>
        <BackButton onPress={() => navigation.goBack()} />
        <EmptyState
          title="Soal tantangan belum tersedia"
          message="Data nutrisi dari BatasKu belum cukup untuk membuat pertanyaan. Coba muat ulang nanti."
          onRetry={reload}
        />
      </Screen>
    );
  }

  const { questions, foodCount } = state;
  const total = questions.length;

  if (finished) {
    const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const score = Math.round((correctCount / total) * 100);
    const passed = score >= 80;

    return (
      <Screen>
        <ScrollView contentContainerStyle={styles.resultContent}>
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tutup tantangan"
              hitSlop={8}
              onPress={() => navigation.goBack()}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={22} color={COLORS.text} />
            </Pressable>
            <Text style={styles.eyebrow}>FOOD VOCABULARY CHALLENGE</Text>
          </View>

          <View style={[styles.heroCard, passed ? styles.heroMastered : styles.heroPractice]}>
            <View style={styles.heroHeader}>
              <View style={styles.heroTitleWrap}>
                <Text accessibilityRole="header" style={styles.resultTitle}>
                  {passed ? 'Great job!' : 'Challenge complete!'}
                </Text>
                <View
                  style={[
                    styles.statusPill,
                    passed ? styles.statusPillMastered : styles.statusPillPractice,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      { color: passed ? COLORS.primaryDark : COLORS.accent },
                    ]}
                  >
                    {passed ? 'Strong Label Comprehension' : 'Keep Practicing Vocabulary'}
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.heroMascotFrame,
                  { backgroundColor: passed ? COLORS.card : COLORS.accentHighlight },
                ]}
              >
                <PaceMascot size={60} variant="quiz" />
              </View>
            </View>

            <View style={styles.heroStats}>
              <ScoreRing score={score} mastered={passed} label="Score:" />
              <View style={styles.heroCopy}>
                <View style={styles.correctRow}>
                  <Ionicons name="checkmark-circle" size={17} color={COLORS.primary} />
                  <Text style={styles.correctText}>
                    {correctCount} of {total} answers correct
                  </Text>
                </View>
                <Text style={styles.subtitle}>
                  Generated live from {foodCount} BatasKu catalog items.
                </Text>
              </View>
            </View>

            <Button
              title="Try Again"
              icon="refresh"
              onPress={reload}
              busy={false}
              disabled={false}
            />
          </View>

          {session ? (
            <View style={styles.progressHintCard}>
              <View style={styles.progressHintHeader}>
                <Ionicons name="ribbon-outline" size={18} color={COLORS.primary} />
                <Text style={styles.progressHintTitle}>PACE Progress: Food Vocabulary</Text>
              </View>
              <Text style={styles.progressHintBody}>
                {officialStatus?.status === 'mastered'
                  ? `Official assessment already mastered (score ${officialStatus.score ?? 100}). You can still practice anytime.`
                  : 'Challenge practice is scoreless. Complete the official PACE quiz to record mastery in your Progress tab.'}
              </Text>
              <ErrorText message={officialError || null} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Mulai Asesmen Resmi PACE"
                disabled={startingOfficial}
                onPress={() => void startOfficialAssessment()}
                style={({ pressed }) => [
                  styles.officialButton,
                  startingOfficial && styles.disabled,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.officialButtonText}>
                  {startingOfficial ? 'Membuka asesmen...' : 'Mulai Asesmen Resmi PACE'}
                </Text>
                <Ionicons name="arrow-forward" size={16} color={COLORS.primaryDark} />
              </Pressable>
            </View>
          ) : null}

          <Text style={styles.reviewHeading}>Answer Review</Text>
          {questions.map((item, qIndex) => {
            const pickedIndex = answers[item.id];
            const isCorrect = pickedIndex === item.correctIndex;
            return (
              <View
                key={item.id}
                style={[
                  styles.reviewCard,
                  isCorrect ? styles.reviewCardCorrect : styles.reviewCardWrong,
                ]}
              >
                <View style={styles.reviewTop}>
                  <Ionicons
                    name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                    size={16}
                    color={isCorrect ? COLORS.primary : COLORS.danger}
                  />
                  <Text
                    style={[
                      styles.reviewStatus,
                      { color: isCorrect ? COLORS.primaryDark : COLORS.danger },
                    ]}
                  >
                    Question {qIndex + 1}: {isCorrect ? 'Correct' : 'Incorrect'}
                  </Text>
                </View>
                <Text style={styles.reviewPrompt}>{item.prompt}</Text>
                {!isCorrect && pickedIndex !== undefined ? (
                  <Text style={styles.reviewWrongAnswer}>
                    Your answer: {item.options[pickedIndex]}
                  </Text>
                ) : null}
                <Text style={styles.reviewCorrectAnswer}>
                  Answer: {item.options[item.correctIndex]}
                </Text>
                <Text style={styles.reviewExplanation}>{item.explanation}</Text>
              </View>
            );
          })}

          <TextButton title="Back to Food Vocabulary" onPress={() => navigation.goBack()} />
        </ScrollView>
      </Screen>
    );
  }

  const question = questions[index];
  const selected = answers[question.id];
  const answered = selected !== undefined;
  const isCorrectSelection = answered && selected === question.correctIndex;

  return (
    <Screen>
      <BackButton onPress={() => navigation.goBack()} />
      <View style={styles.top}>
        <View style={styles.progressLabel}>
          <Text style={styles.eyebrow}>FOOD VOCABULARY CHALLENGE</Text>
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
        <QuizQuestionCard
          instruction="READ THE LABEL & CHOOSE"
          prompt={question.prompt}
          callout="Yuk, jawab!"
        />

        <View style={styles.options}>
          {question.options.map((option, optionIndex) => {
            const isCorrectOption = optionIndex === question.correctIndex;
            const isHighlightedCorrect = answered && isCorrectOption;
            const isSelectedWrong = answered && selected === optionIndex && !isCorrectOption;
            const isMuted = answered && !isCorrectOption && !isSelectedWrong;

            return (
              <Pressable
                key={optionIndex}
                accessibilityRole="radio"
                accessibilityLabel={option}
                accessibilityState={{ checked: selected === optionIndex, disabled: answered }}
                disabled={answered}
                onPress={() =>
                  setAnswers((current) => ({ ...current, [question.id]: optionIndex }))
                }
                style={[
                  styles.option,
                  isHighlightedCorrect && styles.optionCorrect,
                  isSelectedWrong && styles.optionWrong,
                  isMuted && styles.optionMuted,
                ]}
              >
                <View
                  style={[
                    styles.optionLetter,
                    isHighlightedCorrect && styles.letterCorrect,
                    isSelectedWrong && styles.letterWrong,
                  ]}
                >
                  <Text
                    style={[
                      styles.letter,
                      isHighlightedCorrect && styles.letterCorrectText,
                      isSelectedWrong && styles.letterWrongText,
                    ]}
                  >
                    {String.fromCharCode(65 + optionIndex)}
                  </Text>
                </View>
                <Text style={styles.optionText}>{option}</Text>
                {isHighlightedCorrect ? (
                  <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} />
                ) : null}
                {isSelectedWrong ? (
                  <Ionicons name="close-circle" size={22} color={COLORS.danger} />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {answered ? (
          <View
            accessibilityLiveRegion="polite"
            style={[
              styles.feedbackBanner,
              isCorrectSelection ? styles.feedbackCorrect : styles.feedbackWrong,
            ]}
          >
            <View style={styles.feedbackHeader}>
              <Ionicons
                name={isCorrectSelection ? 'checkmark-circle' : 'close-circle'}
                size={18}
                color={isCorrectSelection ? COLORS.primary : COLORS.danger}
              />
              <Text
                style={[
                  styles.feedbackTitle,
                  { color: isCorrectSelection ? COLORS.primaryDark : COLORS.danger },
                ]}
              >
                {isCorrectSelection ? 'Correct!' : 'Not quite right.'}
              </Text>
            </View>
            <Text style={styles.feedbackBody}>{question.explanation}</Text>
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.actions, { paddingBottom: Math.max(12, insets.bottom) }]}>
        {index === total - 1 ? (
          <Button
            title="See Score"
            icon="trophy-outline"
            onPress={() => setFinished(true)}
            busy={false}
            disabled={!answered}
          />
        ) : (
          <Button
            title="Next Question"
            icon="arrow-forward"
            onPress={() => setIndex((current) => current + 1)}
            busy={false}
            disabled={!answered}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 20 },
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
  optionCorrect: {
    backgroundColor: COLORS.scarfSoft,
    borderWidth: 2,
    borderColor: COLORS.scarf,
    padding: 11,
  },
  optionWrong: {
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 2,
    borderColor: COLORS.danger,
    padding: 11,
  },
  optionMuted: { opacity: 0.65 },
  optionLetter: {
    width: 33,
    height: 33,
    borderRadius: 9,
    backgroundColor: COLORS.neutralSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterCorrect: { backgroundColor: COLORS.primarySoft },
  letterWrong: { backgroundColor: COLORS.danger },
  letter: { fontFamily: FONTS.bodyBold, color: COLORS.muted },
  letterCorrectText: { color: COLORS.primaryDark },
  letterWrongText: { color: COLORS.card },
  optionText: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 21,
    flex: 1,
  },
  feedbackBanner: {
    marginTop: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  feedbackCorrect: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.successBorder,
  },
  feedbackWrong: {
    backgroundColor: COLORS.dangerSoft,
    borderColor: COLORS.dangerBorder,
  },
  feedbackHeader: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  feedbackTitle: { fontFamily: FONTS.bodyBold, fontSize: 14 },
  feedbackBody: { fontFamily: FONTS.body, fontSize: 13.5, lineHeight: 20, color: COLORS.text },
  actions: {
    paddingTop: 8,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  resultContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 34 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 14,
    elevation: 2,
  },
  heroMastered: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.successBorder },
  heroPractice: { backgroundColor: COLORS.accentSoft, borderColor: COLORS.accentHighlight },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroTitleWrap: { flex: 1, gap: 8 },
  resultTitle: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 24,
    lineHeight: 29,
  },
  statusPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusPillMastered: { backgroundColor: COLORS.card },
  statusPillPractice: { backgroundColor: COLORS.warningPill },
  statusPillText: { fontFamily: FONTS.bodyBold, fontSize: 11.5 },
  heroMascotFrame: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  heroStats: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  heroCopy: { flex: 1, gap: 6 },
  correctRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  correctText: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.primaryDark,
    fontSize: 14,
    flexShrink: 1,
  },
  subtitle: { fontFamily: FONTS.body, color: COLORS.muted, fontSize: 12.5, lineHeight: 18 },
  progressHintCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    gap: 8,
  },
  progressHintHeader: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  progressHintTitle: { fontFamily: FONTS.bodyBold, fontSize: 14, color: COLORS.text },
  progressHintBody: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 19, color: COLORS.muted },
  officialButton: {
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.scarfSoft,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  officialButtonText: { fontFamily: FONTS.bodyBold, fontSize: 13.5, color: COLORS.primaryDark },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.78 },
  reviewHeading: {
    fontFamily: FONTS.heading,
    color: COLORS.text,
    fontSize: 20,
    marginTop: 22,
    marginBottom: 12,
  },
  reviewCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
    marginBottom: 12,
    backgroundColor: COLORS.card,
  },
  reviewCardCorrect: { borderColor: COLORS.successBorder },
  reviewCardWrong: { borderColor: COLORS.dangerBorder },
  reviewTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  reviewStatus: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  reviewPrompt: { fontFamily: FONTS.bodyBold, fontSize: 14.5, lineHeight: 20, color: COLORS.text },
  reviewWrongAnswer: { fontFamily: FONTS.bodySemiBold, fontSize: 12.5, color: COLORS.danger },
  reviewCorrectAnswer: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 12.5,
    color: COLORS.primaryDark,
  },
  reviewExplanation: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 19, color: COLORS.muted },
});
