import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import ExpeditionCard from '../components/ExpeditionCard';
import LessonArtwork from '../components/LessonArtwork';
import PaceMascot from '../components/PaceMascot';
import {
  ConceptCard,
  EmptyState,
  Loading,
  PageHeader,
  ProgressSegments,
  Screen,
} from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useLearningData } from '../hooks/useLearningData';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

/** @returns {import('react').JSX.Element} */
export default function HomeScreen() {
  const { session } = useAuth();
  const navigation = useAppNavigation();
  const { data, loading, error, refresh } = useLearningData();
  if (!session) throw new Error('Beranda membutuhkan sesi pengguna.');
  if (!data && loading)
    return (
      <Screen>
        <Loading message="Memuat beranda..." />
      </Screen>
    );
  if (!data)
    return (
      <Screen>
        <EmptyState
          title="Belum bisa memuat beranda"
          message={error || 'Data belajar belum tersedia.'}
          onRetry={refresh}
        />
      </Screen>
    );
  const mastered = data.progress.filter((entry) => entry.status === 'mastered').length;
  const percentage = data.concepts.length ? Math.round((mastered / data.concepts.length) * 100) : 0;
  const next = data.recommendations.items[0];
  const concept = next ? data.concepts.find((entry) => entry.id === next.concept_id) : undefined;
  const actionLabel = next?.action === 'practice' ? 'Lanjut berlatih' : 'Mulai belajar';
  return (
    <Screen>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />
        }
        contentContainerStyle={styles.content}
      >
        <PageHeader
          eyebrow="◈ PACE"
          title={'Hai, ' + session.user.name.split(' ')[0] + '! 👋'}
          description={null}
          action={
            <View style={styles.headerActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Pengaturan akun"
                onPress={() => navigation.navigate('ProfileSettings')}
                style={styles.settings}
              >
                <Ionicons name="settings-outline" size={22} color={COLORS.muted} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Buka profil"
                onPress={() => navigation.navigate('Main', { screen: 'Profil' })}
                style={styles.avatar}
              >
                <Text style={styles.initial}>{session.user.name.charAt(0).toUpperCase()}</Text>
              </Pressable>
            </View>
          }
        />
        <ExpeditionCard>
          <View style={styles.heroTop}>
            <View style={styles.heroCopy}>
              <Text style={styles.heroTagText}>
                {concept && next
                  ? `REKOMENDASI · ${next.action === 'initial_assessment' ? 'ASESMEN AWAL' : 'LATIHAN'}`
                  : 'BELAJAR'}
              </Text>
              <Text style={styles.heroTitle}>{concept ? 'Lanjut Belajar' : 'Ayo Belajar'}</Text>
            </View>
            <View style={styles.heroArt}>
              <View style={styles.heroSun} />
              <PaceMascot size={121} />
            </View>
          </View>
          {concept ? <Text style={styles.heroLesson}>{concept.title}</Text> : null}
          <Text style={styles.heroText}>
            {next
              ? next.reason
              : data.recommendations.all_mastered
                ? 'Semua konsep sudah kamu kuasai. Kamu bisa berlatih kembali kapan saja.'
                : 'Pilih pelajaran pertamamu dan mulai dari yang sederhana.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            accessibilityState={{ disabled: data.concepts.length === 0 }}
            onPress={() =>
              concept
                ? navigation.navigate('Concept', { concept })
                : navigation.navigate('Main', { screen: 'Belajar' })
            }
            disabled={data.concepts.length === 0}
            style={({ pressed }) => [
              styles.heroButton,
              (pressed || data.concepts.length === 0) && styles.pressed,
            ]}
          >
            <Text style={styles.heroButtonText}>{actionLabel}</Text>
            <Ionicons name="arrow-forward" size={19} color={COLORS.primaryDark} />
          </Pressable>
        </ExpeditionCard>
        <View style={styles.progressCard}>
          <View style={[styles.sectionRow, styles.progressRow]}>
            <Text style={styles.sectionTitle}>Progres belajar</Text>
            <Text style={styles.percent}>{percentage}%</Text>
          </View>
          {data.concepts.length > 0 ? (
            <ProgressSegments
              current={mastered}
              total={data.concepts.length}
              fillColor={COLORS.primary}
              trackColor={COLORS.border}
            />
          ) : null}
          <Text style={styles.progressCaption}>
            {mastered} dari {data.concepts.length} konsep sudah dikuasai
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Lihat Destinasi"
          onPress={() => navigation.navigate('Destinations')}
          style={({ pressed }) => [styles.travelCard, pressed && styles.pressed]}
        >
          <View style={styles.travelIcon}>
            <LessonArtwork topic="travel" size={39} />
          </View>
          <View style={styles.travelCopy}>
            <Text style={styles.travelTitle}>Jelajah Wisata</Text>
            <Text style={styles.travelSubtitle}>Belajar bahasa lewat petualangan seru</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
        </Pressable>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Pilihan pelajaran</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Main', { screen: 'Belajar' })}
          >
            <Text style={styles.seeAll}>Lihat semua →</Text>
          </Pressable>
        </View>
        {data.concepts.length === 0 ? (
          <EmptyState
            title="Pelajaran belum tersedia"
            message="Materi akan tampil setelah katalog tersedia di server."
            onRetry={refresh}
          />
        ) : (
          <View style={styles.lessons}>
            {data.concepts.map((entry) => (
              <ConceptCard
                key={entry.id}
                concept={entry}
                progress={data.progress.find((item) => item.concept_id === entry.id)}
                onPress={() => navigation.navigate('Concept', { concept: entry })}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}
const styles = StyleSheet.create({
  content: { paddingBottom: 22 },
  lessons: { paddingHorizontal: 24 },
  progressRow: { marginHorizontal: 0 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  settings: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { fontFamily: FONTS.display, color: COLORS.primary, fontSize: 17 },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  heroCopy: { flex: 1, gap: 7 },
  heroArt: { width: 121, height: 126, justifyContent: 'flex-end', alignItems: 'center' },
  heroSun: {
    position: 'absolute',
    bottom: 6,
    right: 3,
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: COLORS.accentHighlight,
  },
  heroTagText: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.accent,
    backgroundColor: COLORS.accentSoft,
    fontSize: 9,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: 'hidden',
  },
  heroTitle: {
    fontFamily: FONTS.display,
    color: COLORS.card,
    fontSize: 29,
    lineHeight: 32,
  },
  heroLesson: { fontFamily: FONTS.bodyBold, fontSize: 17, lineHeight: 23, color: COLORS.card },
  heroText: {
    fontFamily: FONTS.body,
    color: COLORS.onForest,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 5,
    marginBottom: 13,
  },
  heroButton: {
    minHeight: 46,
    alignSelf: 'flex-start',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 11,
    backgroundColor: COLORS.accentSoft,
  },
  heroButtonText: { fontFamily: FONTS.bodyBold, color: COLORS.primaryDark, fontSize: 15 },
  pressed: { opacity: 0.65 },
  travelCard: {
    marginHorizontal: 24,
    marginBottom: 23,
    borderWidth: 1,
    borderRadius: 14,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  travelIcon: {
    width: 41,
    height: 41,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accentSoft,
  },
  travelCopy: { flex: 1 },
  travelTitle: { fontFamily: FONTS.heading, fontSize: 19, color: COLORS.text },
  travelSubtitle: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.muted, marginTop: 3 },
  progressCard: {
    marginHorizontal: 24,
    marginBottom: 18,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 13,
    marginHorizontal: 24,
  },
  sectionTitle: { fontFamily: FONTS.heading, color: COLORS.text, fontSize: 20, flexShrink: 1 },
  percent: { fontFamily: FONTS.display, color: COLORS.primary, fontSize: 17 },
  progressCaption: { fontFamily: FONTS.body, color: COLORS.muted, fontSize: 13, marginTop: 9 },
  seeAll: { fontFamily: FONTS.bodyBold, fontSize: 13, color: COLORS.primary },
});
