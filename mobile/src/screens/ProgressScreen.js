import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import ExpeditionCard from '../components/ExpeditionCard';
import LessonArtwork from '../components/LessonArtwork';
import PaceMascot from '../components/PaceMascot';
import {
  EmptyState,
  Loading,
  PageHeader,
  ProgressBar,
  ProgressSegments,
  Screen,
} from '../components/Ui';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useLearningData } from '../hooks/useLearningData';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { skillLabel } from '../utils/lessonText';

/** @returns {import('react').JSX.Element} */
export default function ProgressScreen() {
  const navigation = useAppNavigation();
  const { data, loading, error, refresh } = useLearningData();
  if (!data && loading)
    return (
      <Screen>
        <Loading message="Memuat progres..." />
      </Screen>
    );
  if (!data)
    return (
      <Screen>
        <EmptyState
          title="Progres belum bisa dimuat"
          message={error || 'Data belum tersedia.'}
          onRetry={refresh}
        />
      </Screen>
    );
  const mastered = data.progress.filter((entry) => entry.status === 'mastered').length;
  const total = data.progress.length;
  const percentage = total ? Math.round((mastered / total) * 100) : 0;
  const concepts = new Map(data.concepts.map((concept) => [concept.id, concept]));
  const next = concepts.get(data.recommendations.items[0]?.concept_id);
  return (
    <Screen>
      <ScrollView
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
        contentContainerStyle={styles.content}
      >
        <PageHeader
          eyebrow="PERJALANAN BELAJAR"
          title="Progres Belajar"
          description="Nilai terbaru dan penguasaan setiap konsep."
          action={null}
        />
        <ExpeditionCard>
          <View style={styles.summary}>
            <PaceMascot size={76} />
            <View style={styles.summaryCopy}>
              <Text style={styles.number}>
                {mastered}
                <Text style={styles.total}> / {total}</Text>
              </Text>
              <Text style={styles.caption}>konsep sudah dikuasai</Text>
            </View>
            <View style={styles.ring}>
              <Text style={styles.percent}>{percentage}%</Text>
              <Text style={styles.ringLabel}>Selesai</Text>
            </View>
          </View>
          {next ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('Concept', { concept: next })}
              style={styles.next}
            >
              <Text style={styles.nextLabel}>
                {mastered ? 'Lanjut belajar' : 'Mulai perjalananmu'}
              </Text>
              <Ionicons name="arrow-forward" size={16} color={COLORS.primaryDark} />
            </Pressable>
          ) : null}
          {total ? (
            <ProgressSegments
              current={mastered}
              total={total}
              fillColor={COLORS.onForest}
              trackColor={COLORS.forestTrack}
            />
          ) : null}
        </ExpeditionCard>
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Semua Pelajaran
          </Text>
          <Text style={styles.emptyScore}>{total} pelajaran</Text>
        </View>
        {data.progress.length === 0 ? (
          <EmptyState
            title="Progres masih kosong"
            message="Progres akan tampil setelah pelajaran tersedia."
            onRetry={refresh}
          />
        ) : (
          data.progress.map((entry) => {
            const concept = concepts.get(entry.concept_id);
            return (
              <View key={entry.concept_id} style={styles.card}>
                <View style={styles.lessonRow}>
                  {concept ? (
                    <View style={styles.art}>
                      <LessonArtwork topic={concept.topic} size={39} />
                    </View>
                  ) : null}
                  <View style={styles.lessonCopy}>
                    <Text style={styles.title}>{entry.title}</Text>
                    {concept ? (
                      <Text style={styles.label}>
                        {skillLabel(concept.skill).toUpperCase()} · KELAS {concept.grade}
                      </Text>
                    ) : null}
                  </View>
                  <Ionicons
                    name={entry.status === 'mastered' ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={entry.status === 'mastered' ? COLORS.primary : COLORS.muted}
                  />
                </View>
                <Text style={styles.status}>
                  {entry.status === 'mastered'
                    ? 'Sudah dikuasai'
                    : entry.status === 'needs_practice'
                      ? 'Perlu latihan lagi'
                      : 'Belum dinilai'}
                </Text>
                {entry.score === null ? (
                  <Text style={styles.emptyScore}>Selesaikan latihan untuk melihat nilaimu.</Text>
                ) : (
                  <>
                    <Text style={styles.score}>
                      Nilai terbaru <Text style={styles.scoreValue}>{entry.score}</Text>
                    </Text>
                    <ProgressBar value={entry.score} />
                  </>
                )}
                {entry.missing_prerequisites.length > 0 ? (
                  <Text style={styles.emptyScore}>
                    Selesaikan pelajaran sebelumnya untuk membuka latihan ini.
                  </Text>
                ) : null}
                {concept &&
                entry.status === 'not_assessed' &&
                entry.missing_prerequisites.length === 0 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Mulai ${entry.title}`}
                    style={styles.lessonAction}
                    onPress={() => navigation.navigate('Concept', { concept })}
                  >
                    <Text style={styles.nextLabel}>Mulai</Text>
                    <Ionicons name="arrow-forward" size={15} color={COLORS.primaryDark} />
                  </Pressable>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>
    </Screen>
  );
}
const styles = StyleSheet.create({
  content: { paddingBottom: 25 },
  summary: { flexDirection: 'row', gap: 9, alignItems: 'center', marginBottom: 16 },
  summaryCopy: { flex: 1 },
  number: { fontFamily: FONTS.display, color: COLORS.card, fontSize: 36 },
  total: { fontFamily: FONTS.bodyBold, color: COLORS.onForest, fontSize: 20 },
  caption: { fontFamily: FONTS.body, color: COLORS.onForest, fontSize: 13 },
  ring: {
    width: 73,
    height: 73,
    borderRadius: 37,
    borderWidth: 5,
    borderColor: COLORS.forestTrack,
    justifyContent: 'center',
    alignItems: 'center',
  },
  percent: { fontFamily: FONTS.display, fontSize: 21, color: COLORS.card },
  ringLabel: { fontFamily: FONTS.body, fontSize: 11, color: COLORS.onForest },
  next: {
    alignSelf: 'flex-start',
    minHeight: 44,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    backgroundColor: COLORS.accentSoft,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 14,
  },
  nextLabel: { fontFamily: FONTS.bodyBold, fontSize: 13, color: COLORS.primaryDark },
  section: {
    marginHorizontal: 22,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: { fontFamily: FONTS.heading, fontSize: 21, color: COLORS.text },
  card: {
    marginHorizontal: 24,
    marginBottom: 13,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 17,
    padding: 15,
    elevation: 2,
  },
  lessonRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  lessonCopy: { flex: 1, gap: 4 },
  art: { padding: 4, borderRadius: 9, backgroundColor: COLORS.neutralSoft },
  title: { fontFamily: FONTS.heading, fontSize: 18, color: COLORS.text },
  label: { fontFamily: FONTS.bodyBold, fontSize: 10, color: COLORS.muted },
  lessonAction: {
    flexDirection: 'row',
    alignSelf: 'flex-end',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 11,
  },
  status: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.primary, marginTop: 7 },
  score: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    marginTop: 18,
    marginBottom: 9,
    fontSize: 12,
  },
  scoreValue: { fontFamily: FONTS.display, color: COLORS.text, fontSize: 19 },
  emptyScore: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 7,
    lineHeight: 19,
  },
});
