import { lessonText } from '../utils/lessonText';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import StudyHelp from '../components/StudyHelp';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Screen, TextButton } from '../components/Ui';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

/** @param {import('../types').ResultScreenProps} props @returns {import('react').JSX.Element} */
export default function ResultScreen({ route, navigation }) {
  const { result, questions } = route.params;
  const mastered = result.status === 'mastered';
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.scoreBox, !mastered && styles.practiceScore]}>
          <Text style={styles.eyebrow}>HASIL LATIHAN</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {mastered ? 'Materi sudah dikuasai!' : 'Latihan selesai!'}
          </Text>
          <View style={styles.scoreRow}>
            <View style={styles.scoreBadge}>
              <Text style={styles.score}>{result.score}</Text>
              <Text style={styles.scale}>/ 100</Text>
            </View>
            <View style={styles.scoreDetails}>
              <Text style={styles.correct}>
                {result.correct} dari {result.total} jawaban benar
              </Text>
              <Text style={styles.subtitle}>
                {mastered
                  ? 'Kamu siap lanjut ke pelajaran berikutnya.'
                  : 'Lihat pembahasan sebelum mencoba lagi.'}
              </Text>
            </View>
          </View>
        </View>
        <Text style={styles.reviewTitle}>Pembahasan jawaban</Text>
        {result.feedback.map((feedback, index) => (
          <View key={feedback.question_id} style={styles.feedback}>
            <View style={styles.feedbackTop}>
              <Ionicons
                name={feedback.correct ? 'checkmark-circle' : 'close-circle-outline'}
                size={21}
                color={feedback.correct ? COLORS.primary : COLORS.danger}
              />
              <Text style={styles.feedbackLabel}>
                Soal {index + 1} · {feedback.correct ? 'Benar' : 'Belum tepat'}
              </Text>
            </View>
            <Text style={styles.question}>{lessonText(result.concept_id, questions[index].prompt)}</Text>
            <Text style={styles.explanation}>{lessonText(result.concept_id, feedback.explanation)}</Text>
            <StudyHelp assessmentId={result.assessment_id} questionId={feedback.question_id} />
          </View>
        ))}
        <View style={styles.actions}>
          <Button
            title="Lihat progres"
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
  content: { padding: 20, paddingTop: 18, paddingBottom: 34 },
  eyebrow: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.primary,
    fontSize: 12,
    letterSpacing: 1,
  },
  title: {
    fontFamily: FONTS.display,
    color: COLORS.text,
    fontSize: 29,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 22,
  },
  scoreBox: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 15,
    padding: 19,
    marginBottom: 24,
    gap: 8,
  },
  practiceScore: { backgroundColor: COLORS.accentSoft },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 7 },
  scoreBadge: {
    width: 92,
    minHeight: 86,
    borderRadius: 11,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreDetails: { flex: 1, gap: 3 },
  score: { fontFamily: FONTS.display, color: COLORS.primaryDark, fontSize: 38, lineHeight: 43 },
  scale: { fontFamily: FONTS.body, color: COLORS.muted, fontSize: 13 },
  correct: { fontFamily: FONTS.bodyBold, color: COLORS.primaryDark, fontSize: 16 },
  reviewTitle: { fontFamily: FONTS.heading, color: COLORS.text, fontSize: 23, marginBottom: 14 },
  feedback: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 17,
    marginBottom: 12,
  },
  feedbackTop: { flexDirection: 'row', gap: 9, alignItems: 'center', marginBottom: 12 },
  feedbackLabel: { fontFamily: FONTS.bodyBold, color: COLORS.primary, fontSize: 12 },
  question: { fontFamily: FONTS.bodyBold, color: COLORS.text, fontSize: 14, lineHeight: 21 },
  explanation: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
  },
  actions: { marginTop: 13, gap: 8 },
});
