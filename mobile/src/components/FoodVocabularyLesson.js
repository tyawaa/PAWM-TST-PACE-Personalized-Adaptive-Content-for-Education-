import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import BatasKuFoodCatalog from './BatasKuFoodCatalog';
import { BackButton, EmptyState, Loading, Screen } from './Ui';

/** @typedef {{ grade: number, materials: import('../types').Material[] | null, loading: boolean, error: string | null, onRetry: () => void, onBack: () => void, practice: import('react').ReactNode }} FoodVocabularyLessonProps */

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
  practice,
}) {
  const [tab, setTab] = useState(/** @type {(typeof TABS)[number]['id']} */ ('material'));
  const insets = useSafeAreaInsets();

  return (
    <Screen>
      <BackButton onPress={onBack} />
      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <Text style={styles.eyebrow}>KOSAKATA · KELAS {grade}</Text>
          <Text accessibilityRole="header" style={styles.title}>
            Food Vocabulary
          </Text>
          <Text style={styles.description}>
            Baca porsi dan kandungan makanan dalam bahasa Inggris.
          </Text>
        </View>
        <View style={styles.heroIcon}>
          <Ionicons name="restaurant-outline" size={29} color={COLORS.text} />
        </View>
      </View>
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
                  <Text key={index} style={styles.paragraph}>
                    {paragraph}
                  </Text>
                ))}
                {!material.reviewed && (
                  <Text style={styles.materialNote}>Materi contoh · belum ditinjau pengelola</Text>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}
      <View style={[styles.footer, { paddingBottom: Math.max(12, insets.bottom) }]}>
        {practice}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 14,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
    backgroundColor: COLORS.card,
  },
  heroCopy: { flex: 1, gap: 4 },
  eyebrow: { fontFamily: FONTS.bodyBold, fontSize: 11, color: COLORS.primary, letterSpacing: 0.7 },
  title: { fontFamily: FONTS.display, fontSize: 29, lineHeight: 35, color: COLORS.text },
  description: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 20, color: COLORS.muted },
  heroIcon: {
    width: 51,
    height: 51,
    borderRadius: 12,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  body: { flex: 1, backgroundColor: COLORS.background },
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
    paddingTop: 8,
    paddingHorizontal: 20,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
});
