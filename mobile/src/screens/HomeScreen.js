import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import PaceMascot from '../components/PaceMascot';
import {
  ConceptCard,
  EmptyState,
  Loading,
  PageHeader,
  ProgressBar,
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
          eyebrow="PACE"
          title={'Hai, ' + session.user.name.split(' ')[0] + '!'}
          description={null}
          action={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Buka profil"
              onPress={() => navigation.navigate('Main', { screen: 'Profil' })}
              style={styles.avatar}
            >
              <Text style={styles.initial}>{session.user.name.charAt(0).toUpperCase()}</Text>
            </Pressable>
          }
        />
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={styles.heroCopy}>
              <Text style={styles.heroTagText}>{concept ? 'REKOMENDASI' : 'BELAJAR'}</Text>
              <Text style={styles.heroTitle}>{concept ? 'Lanjut belajar' : 'Ayo belajar'}</Text>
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
            <Ionicons name="arrow-forward" size={17} color={COLORS.primaryDark} />
          </Pressable>
        </View>
        <View style={styles.progressCard}>
          <View style={[styles.sectionRow, styles.progressRow]}>
            <Text style={styles.sectionTitle}>Progres belajar</Text>
            <Text style={styles.percent}>{percentage}%</Text>
          </View>
          <ProgressBar value={percentage} />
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
            <Ionicons name="compass-outline" size={24} color={COLORS.primaryDark} />
          </View>
          <Text style={styles.travelTitle}>Jelajah Wisata</Text>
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
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.peach,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { fontFamily: FONTS.display, color: COLORS.primary, fontSize: 17 },
  hero: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: 19,
    padding: 17,
    marginHorizontal: 20,
    marginBottom: 20,
  },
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
    backgroundColor: COLORS.accent,
  },
  heroTagText: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.accentSoft,
    fontSize: 11,
    letterSpacing: 1,
  },
  heroTitle: {
    fontFamily: FONTS.display,
    color: COLORS.card,
    fontSize: 29,
    lineHeight: 32,
  },
  heroLesson: { fontFamily: FONTS.bodyBold, fontSize: 15, lineHeight: 21, color: COLORS.card },
  heroText: {
    fontFamily: FONTS.body,
    color: COLORS.coverText,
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
  heroButtonText: { fontFamily: FONTS.bodyBold, color: COLORS.primaryDark, fontSize: 14 },
  pressed: { opacity: 0.65 },
  travelCard: {
    marginHorizontal: 24,
    marginBottom: 23,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 11,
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
  travelTitle: { flex: 1, fontFamily: FONTS.heading, fontSize: 19, color: COLORS.text },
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
