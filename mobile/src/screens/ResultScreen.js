import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import PaceMascot from '../components/PaceMascot';
import StudyHelp from '../components/StudyHelp';
import { Button, ErrorText, Screen, TextButton } from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import { createAssessment, errorMessage } from '../services/ApiService';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { lessonText, skillLabel } from '../utils/lessonText';

const RING_SIZE = 94;
const RING_HALF = RING_SIZE / 2;
const RING_WIDTH = 7;

/**
 * @param {{ score: number, mastered: boolean }} props
 * @returns {import('react').JSX.Element}
 */
function ScoreRing({ score, mastered }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const rightAngle = `${-135 + (Math.min(50, clamped) / 50) * 180}deg`;
  const leftAngle = `${-135 + (Math.max(0, clamped - 50) / 50) * 180}deg`;
  const arcColor = mastered || clamped >= 60 ? COLORS.primary : COLORS.accent;
  const trackColor = mastered ? COLORS.successBorder : COLORS.accentHighlight;

  return (
    <View style={styles.ringWrap}>
      <View style={styles.ring}>
        <View style={[styles.ringInner, { backgroundColor: COLORS.card }]} />
        <View style={[styles.ringTrack, { borderColor: trackColor }]} />
        {clamped > 0 ? (
          <View style={styles.ringHalfRight}>
            <View
              style={[
                styles.ringArcRight,
                { borderTopColor: arcColor, borderRightColor: arcColor },
                { transform: [{ rotate: rightAngle }] },
              ]}
            />
          </View>
        ) : null}
        {clamped > 50 ? (
          <View style={styles.ringHalfLeft}>
            <View
              style={[
                styles.ringArcLeft,
                { borderBottomColor: arcColor, borderLeftColor: arcColor },
                { transform: [{ rotate: leftAngle }] },
              ]}
            />
          </View>
        ) : null}
        <Text style={styles.scoreLabel}>Skor Kamu:</Text>
        <Text style={styles.score}>{score}</Text>
        <Text style={styles.scale}>/ 100</Text>
      </View>
      <View
        style={[
          styles.medalBadge,
          { backgroundColor: mastered ? COLORS.primarySoft : COLORS.accentHighlight },
        ]}
      >
        <Ionicons
          name="ribbon"
          size={14}
          color={mastered ? COLORS.primaryDark : COLORS.accent}
          accessible={false}
        />
      </View>
    </View>
  );
}

/**
 * @param {string} conceptId
 * @param {import('../types').Concept | undefined} concept
 * @returns {string}
 */
function resolveSkillTag(conceptId, concept) {
  if (concept?.skill) return skillLabel(concept.skill);
  if (conceptId.includes('reading')) return 'Membaca';
  return 'Kosakata';
}

/** @param {import('../types').ResultScreenProps} props @returns {import('react').JSX.Element} */
export default function ResultScreen({ route, navigation }) {
  const { result, questions, answers, concept } = route.params;
  const { session } = useAuth();
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState('');

  const mastered = result.status === 'mastered';
  const skillTag = resolveSkillTag(result.concept_id, concept);
  const statusSummary = mastered
    ? 'Sangat Baik • Materi dikuasai'
    : result.score >= 60
      ? 'Cukup Baik • Butuh sedikit latihan lagi'
      : 'Perlu Latihan • Coba pelajari lagi';

  function handleClose() {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }
    navigation.navigate('Main', { screen: 'Belajar' });
  }

  /** @returns {Promise<void>} */
  async function handleRetry() {
    if (!session || retrying) return;
    setRetrying(true);
    setRetryError('');
    try {
      const assessment = await createAssessment(result.concept_id, session.access_token);
      navigation.replace('Assessment', { assessment, concept });
    } catch (failure) {
      setRetryError(errorMessage(failure));
    } finally {
      setRetrying(false);
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tutup hasil latihan"
            hitSlop={8}
            onPress={handleClose}
            style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
          >
            <Ionicons name="close" size={22} color={COLORS.text} />
          </Pressable>
          <Text style={styles.eyebrow}>HASIL LATIHAN</Text>
        </View>

        <View style={[styles.heroCard, mastered ? styles.heroMastered : styles.heroPractice]}>
          <View style={styles.heroHeader}>
            <View style={styles.heroTitleWrap}>
              <Text accessibilityRole="header" style={styles.title}>
                {mastered ? 'Materi sudah dikuasai!' : 'Latihan selesai!'}
              </Text>
              <View
                style={[
                  styles.statusPill,
                  mastered ? styles.statusPillMastered : styles.statusPillPractice,
                ]}
              >
                <Text
                  style={[
                    styles.statusPillText,
                    { color: mastered ? COLORS.primaryDark : COLORS.accent },
                  ]}
                >
                  {statusSummary}
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.heroMascotFrame,
                { backgroundColor: mastered ? COLORS.card : COLORS.accentHighlight },
              ]}
            >
              <PaceMascot size={62} />
            </View>
          </View>

          <View style={styles.heroStats}>
            <ScoreRing score={result.score} mastered={mastered} />
            <View style={styles.heroCopy}>
              <View style={styles.correctRow}>
                <Ionicons name="checkmark-circle" size={17} color={COLORS.primary} />
                <Text style={styles.correctText}>
                  {result.correct} dari {result.total} jawaban benar
                </Text>
              </View>
              <Text style={styles.subtitle}>
                {mastered
                  ? 'Kamu siap lanjut ke pelajaran berikutnya.'
                  : 'Lihat pembahasan sebelum mencoba lagi.'}
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Coba lagi"
            accessibilityState={{ disabled: retrying || !session, busy: retrying }}
            disabled={retrying || !session}
            onPress={() => void handleRetry()}
            style={({ pressed }) => [
              styles.retryButton,
              { borderColor: mastered ? COLORS.successBorder : COLORS.accentHighlight },
              (retrying || !session) && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            {retrying ? (
              <ActivityIndicator size="small" color={COLORS.primaryDark} />
            ) : (
              <>
                <Ionicons name="refresh" size={16} color={COLORS.primaryDark} accessible={false} />
                <Text style={styles.retryButtonText}>Coba Lagi</Text>
              </>
            )}
          </Pressable>
          <ErrorText message={retryError} />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.reviewTitle}>Pembahasan jawaban</Text>
          <Text style={styles.questionCount}>({result.total} Soal)</Text>
        </View>

        {result.feedback.map((feedback, index) => {
          const question = questions[index];
          const prompt = question ? lessonText(result.concept_id, question.prompt) : '';
          const selectedIndex = answers?.[feedback.question_id];
          const selectedOption =
            question && selectedIndex !== undefined ? question.options[selectedIndex] : undefined;

          return (
            <View
              key={feedback.question_id}
              style={[
                styles.feedbackCard,
                feedback.correct ? styles.feedbackCardCorrect : styles.feedbackCardWrong,
              ]}
            >
              <View
                style={[
                  styles.feedbackAccent,
                  { backgroundColor: feedback.correct ? COLORS.primary : COLORS.danger },
                ]}
              />
              <View style={styles.feedbackBody}>
                <View style={styles.feedbackTop}>
                  <View
                    style={[
                      styles.feedbackStatusPill,
                      {
                        backgroundColor: feedback.correct ? COLORS.primarySoft : COLORS.dangerSoft,
                      },
                    ]}
                  >
                    <Ionicons
                      name={feedback.correct ? 'checkmark-circle' : 'close-circle'}
                      size={15}
                      color={feedback.correct ? COLORS.primary : COLORS.danger}
                    />
                    <Text
                      style={[
                        styles.feedbackLabel,
                        { color: feedback.correct ? COLORS.primaryDark : COLORS.danger },
                      ]}
                    >
                      Soal {index + 1}: {feedback.correct ? 'Benar' : 'Belum tepat'}
                    </Text>
                  </View>
                  <View style={styles.skillBadge}>
                    <Text style={styles.skillBadgeText}>{skillTag}</Text>
                  </View>
                </View>

                {prompt ? <Text style={styles.question}>{prompt}</Text> : null}

                {!feedback.correct && selectedOption ? (
                  <View style={styles.userAnswerBox}>
                    <Text style={styles.userAnswerText}>
                      Jawabanmu:{' '}
                      <Text style={styles.userAnswerValue}>
                        {lessonText(result.concept_id, selectedOption)}
                      </Text>
                    </Text>
                  </View>
                ) : null}

                <View
                  style={[
                    styles.explanationBox,
                    feedback.correct ? styles.explanationBoxCorrect : styles.explanationBoxWrong,
                  ]}
                >
                  <Text style={styles.explanation}>
                    {lessonText(result.concept_id, feedback.explanation)}
                  </Text>
                </View>

                <StudyHelp assessmentId={result.assessment_id} questionId={feedback.question_id} />
              </View>
            </View>
          );
        })}

        <View style={styles.actions}>
          <Button
            title="Lihat progres"
            icon="stats-chart-outline"
            onPress={() => {
              navigation.popToTop();
              navigation.navigate('Main', { screen: 'Progres' });
            }}
            busy={false}
            disabled={false}
          />
          <TextButton
            title="Kembali belajar"
            onPress={() => {
              navigation.popToTop();
              navigation.navigate('Main', { screen: 'Belajar' });
            }}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 34 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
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
  eyebrow: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.primaryDark,
    fontSize: 12,
    letterSpacing: 1.1,
  },
  heroCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 14,
    elevation: 2,
  },
  heroMastered: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.successBorder,
  },
  heroPractice: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accentHighlight,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroTitleWrap: { flex: 1, gap: 8 },
  heroMascotFrame: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  heroStats: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  ring: {
    width: RING_SIZE,
    height: RING_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringInner: {
    position: 'absolute',
    width: RING_SIZE - RING_WIDTH * 2,
    height: RING_SIZE - RING_WIDTH * 2,
    borderRadius: (RING_SIZE - RING_WIDTH * 2) / 2,
  },
  ringTrack: {
    ...StyleSheet.absoluteFill,
    borderRadius: RING_HALF,
    borderWidth: RING_WIDTH,
  },
  ringHalfRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: RING_HALF,
    height: RING_SIZE,
    overflow: 'hidden',
  },
  ringArcRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_HALF,
    borderWidth: RING_WIDTH,
    borderColor: 'transparent',
  },
  ringHalfLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: RING_HALF,
    height: RING_SIZE,
    overflow: 'hidden',
  },
  ringArcLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_HALF,
    borderWidth: RING_WIDTH,
    borderColor: 'transparent',
  },
  scoreLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 10, color: COLORS.muted },
  score: { fontFamily: FONTS.display, color: COLORS.primaryDark, fontSize: 31, lineHeight: 35 },
  scale: { fontFamily: FONTS.bodySemiBold, color: COLORS.muted, fontSize: 11 },
  medalBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: { flex: 1, gap: 6 },
  title: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  correctRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  correctText: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.primaryDark,
    fontSize: 13.5,
    flexShrink: 1,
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
  subtitle: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    fontSize: 12.5,
    lineHeight: 18,
  },
  retryButton: {
    width: '100%',
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  retryButtonText: { fontFamily: FONTS.bodyBold, color: COLORS.text, fontSize: 14 },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.78 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 14,
  },
  reviewTitle: { fontFamily: FONTS.heading, color: COLORS.text, fontSize: 21 },
  questionCount: { fontFamily: FONTS.bodySemiBold, color: COLORS.muted, fontSize: 13 },
  feedbackCard: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 1,
  },
  feedbackCardCorrect: {
    backgroundColor: COLORS.successSurface,
    borderColor: COLORS.successBorder,
  },
  feedbackCardWrong: {
    backgroundColor: COLORS.dangerSurface,
    borderColor: COLORS.dangerBorder,
  },
  feedbackAccent: { width: 4 },
  feedbackBody: { flex: 1, padding: 16, gap: 10 },
  feedbackTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  feedbackStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  feedbackLabel: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  skillBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: COLORS.neutralSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  skillBadgeText: { fontFamily: FONTS.bodySemiBold, color: COLORS.muted, fontSize: 11 },
  question: { fontFamily: FONTS.bodyBold, color: COLORS.text, fontSize: 15.5, lineHeight: 22 },
  userAnswerBox: {
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  userAnswerText: { fontFamily: FONTS.bodySemiBold, color: COLORS.danger, fontSize: 12.5 },
  userAnswerValue: { fontFamily: FONTS.bodyBold },
  explanationBox: {
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  explanationBoxCorrect: {
    backgroundColor: COLORS.neutralSoft,
    borderColor: COLORS.border,
  },
  explanationBoxWrong: {
    backgroundColor: COLORS.scarfSoft,
    borderColor: COLORS.successBorder,
  },
  explanation: {
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.primaryDark,
    fontSize: 13.5,
    lineHeight: 20,
  },
  actions: { marginTop: 8, gap: 8 },
});
