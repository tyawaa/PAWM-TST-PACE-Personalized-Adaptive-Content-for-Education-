import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import ExpeditionCard from '../components/ExpeditionCard';
import LessonArtwork from '../components/LessonArtwork';
import PaceMascot from '../components/PaceMascot';
import { EmptyState, Loading, PageHeader, ProgressBar, Screen } from '../components/Ui';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useLearningData } from '../hooks/useLearningData';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { skillLabel } from '../utils/lessonText';

const LESSON_TINTS = /** @type {Readonly<Partial<Record<string, string>>>} */ ({
  introductions: COLORS.accentSoft,
  'daily-routines': COLORS.accentSoft,
  food: COLORS.accentSoft,
  travel: COLORS.scarfSoft,
});

/** @param {import('../types').Concept} concept @returns {string} */
function lessonTint(concept) {
  if (concept.skill === 'reading') return COLORS.lilac;
  return LESSON_TINTS[concept.topic] ?? COLORS.neutralSoft;
}

/** @param {{ percentage: number }} props @returns {import('react').JSX.Element} */
function ProgressRing({ percentage }) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const rightAngle = `${-135 + (Math.min(50, clamped) / 50) * 180}deg`;
  const leftAngle = `${-135 + (Math.max(0, clamped - 50) / 50) * 180}deg`;
  return (
    <View style={styles.ring}>
      <View style={styles.ringTrack} />
      {clamped > 0 ? (
        <View style={styles.ringHalfRight}>
          <View style={[styles.ringArcRight, { transform: [{ rotate: rightAngle }] }]} />
        </View>
      ) : null}
      {clamped > 50 ? (
        <View style={styles.ringHalfLeft}>
          <View style={[styles.ringArcLeft, { transform: [{ rotate: leftAngle }] }]} />
        </View>
      ) : null}
      <Text style={styles.percent}>{percentage}%</Text>
      <Text style={styles.ringLabel}>Selesai</Text>
    </View>
  );
}

/**
 * @param {{
 *   entry: import('../types').Progress,
 *   concept: import('../types').Concept | undefined,
 *   onOpenConcept: (concept: import('../types').Concept) => void,
 * }} props
 * @returns {import('react').JSX.Element}
 */
function LessonProgressCard({ entry, concept, onOpenConcept }) {
  const mastered = entry.status === 'mastered';
  const locked = entry.missing_prerequisites.length > 0;
  const needsPractice = entry.score !== null && !mastered;
  const statusIcon = mastered
    ? { name: /** @type {const} */ ('checkmark-circle'), color: COLORS.primary }
    : needsPractice
      ? { name: /** @type {const} */ ('alert-circle'), color: COLORS.accent }
      : locked
        ? { name: /** @type {const} */ ('lock-closed-outline'), color: COLORS.muted }
        : { name: /** @type {const} */ ('ellipse-outline'), color: COLORS.border };

  return (
    <View style={[styles.card, locked && styles.lockedCard]}>
      <View style={styles.lessonRow}>
        {concept ? (
          <View
            style={[
              styles.art,
              { backgroundColor: locked ? COLORS.border : lessonTint(concept) },
              locked && styles.lockedArtwork,
            ]}
          >
            <LessonArtwork topic={concept.topic} size={34} />
          </View>
        ) : null}
        <View style={styles.lessonCopy}>
          <Text style={styles.title}>{entry.title}</Text>
          {concept ? (
            <View style={[styles.categoryBadge, locked && styles.lockedCategoryBadge]}>
              <Text style={[styles.categoryText, locked && styles.lockedCategoryText]}>
                {skillLabel(concept.skill).toUpperCase()} KELAS {concept.grade}
              </Text>
            </View>
          ) : null}
        </View>
        <Ionicons name={statusIcon.name} size={24} color={statusIcon.color} />
      </View>

      <View style={styles.cardBody}>
        {entry.score !== null ? (
          <>
            <View
              style={[
                styles.statusBadge,
                mastered ? styles.masteredBadge : styles.practiceBadge,
              ]}
            >
              {!mastered ? <View style={[styles.statusDot, styles.practiceDot]} /> : null}
              <Text style={mastered ? styles.masteredBadgeText : styles.practiceBadgeText}>
                {mastered ? 'Sudah dikuasai' : 'Perlu latihan lagi'}
              </Text>
            </View>
            <View style={styles.scoreActionRow}>
              <View style={styles.scoreRow}>
                <Ionicons
                  name={mastered ? 'ribbon' : 'ribbon-outline'}
                  size={16}
                  color={mastered ? COLORS.scarf : COLORS.accent}
                />
                <Text style={styles.score}>
                  Nilai terbaru: <Text style={styles.scoreValue}>{entry.score}</Text>
                </Text>
              </View>
              {needsPractice && concept ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Latihan ${entry.title}`}
                  hitSlop={6}
                  style={({ pressed }) => [styles.lessonAction, pressed && styles.pressed]}
                  onPress={() => onOpenConcept(concept)}
                >
                  <Text style={styles.nextLabel}>Latihan</Text>
                  <Ionicons name="arrow-forward" size={15} color={COLORS.primaryDark} />
                </Pressable>
              ) : null}
            </View>
            <ProgressBar
              value={entry.score}
              fillColor={mastered ? COLORS.scarf : COLORS.accent}
            />
          </>
        ) : locked ? (
          <>
            <View style={[styles.statusBadge, styles.lockedBadge]}>
              <Ionicons name="lock-closed" size={11} color={COLORS.muted} />
              <Text style={styles.lockedBadgeText}>Terkunci</Text>
            </View>
            <Text style={styles.noteText}>
              Selesaikan pelajaran sebelumnya untuk membuka latihan ini.
            </Text>
          </>
        ) : (
          <>
            <View style={[styles.statusBadge, styles.unassessedBadge]}>
              <View style={[styles.statusDot, styles.unassessedDot]} />
              <Text style={styles.unassessedBadgeText}>Belum dinilai</Text>
            </View>
            <View style={styles.unassessedRow}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
                style={[styles.noteText, styles.unassessedNote]}
              >
                Selesaikan latihan untuk melihat nilaimu.
              </Text>
              {concept ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Mulai ${entry.title}`}
                  hitSlop={6}
                  style={({ pressed }) => [styles.lessonAction, pressed && styles.pressed]}
                  onPress={() => onOpenConcept(concept)}
                >
                  <Text style={styles.nextLabel}>Mulai</Text>
                  <Ionicons name="arrow-forward" size={15} color={COLORS.primaryDark} />
                </Pressable>
              ) : null}
            </View>
          </>
        )}
      </View>
    </View>
  );
}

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
  const openConcept = (/** @type {import('../types').Concept} */ concept) =>
    navigation.navigate('Concept', { concept });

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
            <ProgressRing percentage={percentage} />
          </View>
          {next ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => openConcept(next)}
              style={({ pressed }) => [styles.next, pressed && styles.pressed]}
            >
              <Text style={styles.nextButtonLabel}>
                {mastered ? 'Lanjut belajar' : 'Mulai perjalananmu'}
              </Text>
              <Ionicons name="arrow-forward" size={18} color={COLORS.primaryDark} />
            </Pressable>
          ) : null}
        </ExpeditionCard>
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Semua Pelajaran
          </Text>
          <Text style={styles.sectionCount}>{total} pelajaran</Text>
        </View>
        {data.progress.length === 0 ? (
          <EmptyState
            title="Progres masih kosong"
            message="Progres akan tampil setelah pelajaran tersedia."
            onRetry={refresh}
          />
        ) : (
          data.progress.map((entry) => (
            <LessonProgressCard
              key={entry.concept_id}
              entry={entry}
              concept={concepts.get(entry.concept_id)}
              onOpenConcept={openConcept}
            />
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const RING_SIZE = 74;
const RING_HALF = RING_SIZE / 2;
const RING_WIDTH = 5;

const styles = StyleSheet.create({
  content: { paddingBottom: 25 },
  summary: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  summaryCopy: { flex: 1 },
  number: { fontFamily: FONTS.display, color: COLORS.card, fontSize: 36, lineHeight: 40 },
  total: { fontFamily: FONTS.bodyBold, color: COLORS.onForest, fontSize: 20 },
  caption: { fontFamily: FONTS.body, color: COLORS.onForest, fontSize: 13, marginTop: 2 },
  ring: {
    width: RING_SIZE,
    height: RING_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringTrack: {
    ...StyleSheet.absoluteFill,
    borderRadius: RING_HALF,
    borderWidth: RING_WIDTH,
    borderColor: COLORS.forestTrack,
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
    borderTopColor: COLORS.onForest,
    borderRightColor: COLORS.onForest,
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
    borderBottomColor: COLORS.onForest,
    borderLeftColor: COLORS.onForest,
  },
  percent: { fontFamily: FONTS.display, fontSize: 20, color: COLORS.card },
  ringLabel: { fontFamily: FONTS.body, fontSize: 11, color: COLORS.onForest },
  next: {
    width: '100%',
    minHeight: 48,
    marginTop: 16,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accentSoft,
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  nextButtonLabel: { fontFamily: FONTS.bodyBold, fontSize: 15, color: COLORS.primaryDark },
  nextLabel: { fontFamily: FONTS.bodyBold, fontSize: 13, color: COLORS.primaryDark },
  pressed: { opacity: 0.7 },
  section: {
    marginHorizontal: 24,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: { fontFamily: FONTS.heading, fontSize: 21, color: COLORS.text },
  sectionCount: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted },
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
  lockedCard: { backgroundColor: COLORS.neutralSoft, elevation: 0 },
  lessonRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  lessonCopy: { flex: 1, gap: 5 },
  art: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedArtwork: { opacity: 0.7 },
  title: { fontFamily: FONTS.heading, fontSize: 17, lineHeight: 22, color: COLORS.text },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  lockedCategoryBadge: { backgroundColor: COLORS.border },
  categoryText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 10,
    color: COLORS.primaryDark,
    letterSpacing: 0.3,
  },
  lockedCategoryText: { color: COLORS.muted },
  cardBody: { marginTop: 10, gap: 7 },
  statusBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  masteredBadge: { backgroundColor: COLORS.primarySoft },
  masteredBadgeText: { fontFamily: FONTS.bodyBold, fontSize: 12, color: COLORS.primaryDark },
  practiceBadge: { backgroundColor: COLORS.accentSoft },
  practiceBadgeText: { fontFamily: FONTS.bodyBold, fontSize: 12, color: COLORS.accent },
  unassessedBadge: { backgroundColor: COLORS.neutralSoft },
  unassessedBadgeText: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.muted },
  lockedBadge: { backgroundColor: COLORS.border },
  lockedBadgeText: { fontFamily: FONTS.bodyBold, fontSize: 12, color: COLORS.muted },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  practiceDot: { backgroundColor: COLORS.accent },
  unassessedDot: { backgroundColor: COLORS.muted, opacity: 0.55 },
  scoreActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  score: { fontFamily: FONTS.body, color: COLORS.muted, fontSize: 13 },
  scoreValue: { fontFamily: FONTS.display, color: COLORS.text, fontSize: 17 },
  unassessedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  noteText: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 17, color: COLORS.muted },
  unassessedNote: { flex: 1 },
  lessonAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 34,
    paddingLeft: 8,
    flexShrink: 0,
  },
});
