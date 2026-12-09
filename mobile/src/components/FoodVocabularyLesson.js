import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import BatasKuFoodCatalog from './BatasKuFoodCatalog';
import MaterialText from './MaterialText';
import TopicHeader from './TopicHeader';
import { BackButton, EmptyState, Loading, Screen } from './Ui';

/** @typedef {{ grade: number, materials: import('../types').Material[] | null, loading: boolean, error: string | null, onRetry: () => void, onBack: () => void, onStartChallenge: () => void, practice: import('react').ReactNode }} FoodVocabularyLessonProps */

const TABS = /** @type {const} */ ([
  { id: 'material', label: 'Materi', icon: 'book-outline' },
  { id: 'catalog', label: 'Katalog BatasKu', icon: 'basket-outline' },
]);

/** @param {FoodVocabularyLessonProps} props @returns {import('react').JSX.Element} */
export default function FoodVocabularyLesson({
  grade,
  materials,
  loading,
  error,
  onRetry,
  onBack,
  onStartChallenge,
  practice,
}) {
  const [tab, setTab] = useState(/** @type {(typeof TABS)[number]['id']} */ ('material'));
  const insets = useSafeAreaInsets();

  return (
    <Screen>
      <BackButton onPress={onBack} />
      <TopicHeader
        eyebrow={`KOSAKATA KELAS ${grade}`}
        title="Food Vocabulary"
        description="Baca porsi dan kandungan makanan dalam bahasa Inggris."
        topic="food"
      />
      <View accessibilityRole="tablist" style={styles.tabs}>
        {TABS.map(({ id, label, icon }) => {
          const selected = tab === id;
          return (
            <Pressable
              key={id}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected }}
              onPress={() => setTab(id)}
              style={[styles.tab, selected && styles.selectedTab]}
            >
              <Ionicons
                name={icon}
                size={18}
                color={selected ? COLORS.primaryDark : COLORS.muted}
              />
              <Text style={[styles.tabLabel, selected && styles.selectedLabel]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      {tab === 'catalog' ? (
        <BatasKuFoodCatalog />
      ) : (
        <ScrollView style={styles.body} contentContainerStyle={styles.materials}>
          {loading ? (
            <Loading message="Membuka materi…" />
          ) : !materials?.length ? (
            <EmptyState
              title={materials ? 'Materi masih kosong' : 'Materi belum bisa dibuka'}
              message={error || 'Belum ada bacaan untuk pelajaran ini.'}
              onRetry={onRetry}
            />
          ) : (
            materials.map((material) => (
              <View key={material.id} style={styles.material}>
                <Text accessibilityRole="header" style={styles.materialTitle}>
                  {material.title}
                </Text>
                {material.content.split(/\r?\n[ \t]*\r?\n/).map((paragraph, index) => (
                  <MaterialText
                    key={index}
                    conceptId={material.concept_id}
                    content={paragraph}
                    style={styles.paragraph}
                  />
                ))}
                {!material.reviewed && (
                  <Text style={styles.materialNote}>Materi contoh, belum ditinjau pengelola</Text>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}
      <View style={[styles.footer, { paddingBottom: Math.max(12, insets.bottom) }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Start Challenge"
          onPress={onStartChallenge}
          style={({ pressed }) => [styles.challengeButton, pressed && styles.pressed]}
        >
          <Ionicons name="flash-outline" size={18} color={COLORS.accent} accessible={false} />
          <Text style={styles.challengeButtonText}>Start Challenge</Text>
          <Text style={styles.challengeBadge}>BatasKu</Text>
        </Pressable>
        {practice}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: 4,
    marginHorizontal: 20,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  selectedTab: { borderBottomColor: COLORS.primary },
  tabLabel: { flexShrink: 1, fontFamily: FONTS.bodyBold, fontSize: 13, color: COLORS.muted },
  selectedLabel: { color: COLORS.primaryDark },
  body: { flex: 1 },
  materials: { paddingHorizontal: 20, paddingVertical: 16, gap: 14 },
  material: {
    padding: 20,
    gap: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  materialTitle: { fontFamily: FONTS.heading, fontSize: 22, lineHeight: 28, color: COLORS.text },
  paragraph: { fontFamily: FONTS.body, fontSize: 16, lineHeight: 27, color: COLORS.text },
  materialNote: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 18, color: COLORS.muted },
  footer: {
    paddingTop: 10,
    paddingHorizontal: 20,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  challengeButton: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.accentHighlight,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  challengeButtonText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.primaryDark,
  },
  challengeBadge: {
    fontFamily: FONTS.bodyBold,
    fontSize: 10.5,
    color: COLORS.accent,
    backgroundColor: COLORS.warningPill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  pressed: { opacity: 0.78 },
});
