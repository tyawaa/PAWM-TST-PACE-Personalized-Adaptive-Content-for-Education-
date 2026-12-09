import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ConceptCard, EmptyState, Loading, Screen } from '../components/Ui';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useLearningData } from '../hooks/useLearningData';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { skillLabel } from '../utils/lessonText';

const TOPIC_LABELS = /** @type {Readonly<Partial<Record<string, string>>>} */ ({
  introductions: 'Perkenalan',
  'daily-routines': 'Kegiatan sehari-hari',
  travel: 'Wisata',
  food: 'Makanan',
});

/** @param {{ label: string, selected: boolean, onPress: () => void }} props @returns {import('react').JSX.Element} */
function FilterChip({ label, selected, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.selectedChip]}
    >
      <Text style={[styles.chipText, selected && styles.selectedText]}>{label}</Text>
    </Pressable>
  );
}

/** @returns {import('react').JSX.Element} */
export default function LearnScreen() {
  const navigation = useAppNavigation();
  const { data, loading, error, refresh } = useLearningData();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [skill, setSkill] = useState(/** @type {string | null} */ (null));
  const [grade, setGrade] = useState(/** @type {number | null} */ (null));
  const [topic, setTopic] = useState(/** @type {string | null} */ (null));
  if (!data && loading)
    return (
      <Screen>
        <Loading message="Memuat pelajaran..." />
      </Screen>
    );
  if (!data)
    return (
      <Screen>
        <EmptyState
          title="Pelajaran belum bisa dimuat"
          message={error || 'Data belum tersedia.'}
          onRetry={refresh}
        />
      </Screen>
    );
  const skills = [...new Set(data.concepts.map((entry) => entry.skill))];
  const grades = [...new Set(data.concepts.map((entry) => entry.grade))].sort(
    (first, second) => first - second,
  );
  const topics = [...new Set(data.concepts.map((entry) => entry.topic))];
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = data.concepts.filter(
    (entry) =>
      (!skill || entry.skill === skill) &&
      (grade === null || entry.grade === grade) &&
      (!topic || entry.topic === topic) &&
      entry.title.toLowerCase().includes(normalizedQuery),
  );
  return (
    <Screen>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kembali ke beranda"
          onPress={() => navigation.navigate('Main', { screen: 'Beranda' })}
          style={styles.iconButton}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.primaryDark} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          Pilihan Pelajaran
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={searchOpen ? 'Tutup pencarian' : 'Buka pencarian'}
          onPress={() => {
            setSearchOpen(!searchOpen);
            if (searchOpen) setQuery('');
          }}
          style={styles.iconButton}
        >
          <Ionicons
            name={searchOpen ? 'close' : 'search-outline'}
            size={24}
            color={COLORS.primaryDark}
          />
        </Pressable>
      </View>
      {searchOpen ? (
        <View style={styles.search}>
          <Ionicons name="search-outline" size={19} color={COLORS.muted} />
          <TextInput
            accessibilityLabel="Cari pelajaran"
            placeholder="Cari pelajaran..."
            value={query}
            onChangeText={setQuery}
            style={styles.input}
            placeholderTextColor={COLORS.muted}
            autoFocus
          />
        </View>
      ) : null}
      <View style={styles.filters}>
        {grades.length > 1 ? (
          <FilterChip
            label="Semua Kelas"
            selected={grade === null}
            onPress={() => setGrade(null)}
          />
        ) : null}
        {grades.map((item) => (
          <FilterChip
            key={item}
            label={`Kelas ${item}`}
            selected={grade === item || grades.length === 1}
            onPress={() => setGrade(grade === item ? null : item)}
          />
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: topicsOpen }}
          onPress={() => setTopicsOpen(!topicsOpen)}
          style={styles.topicButton}
        >
          <Text style={styles.chipText}>
            {topic ? (TOPIC_LABELS[topic] ?? topic) : 'Semua Topik'}
          </Text>
          <Ionicons
            name={topicsOpen ? 'chevron-up' : 'chevron-down'}
            size={15}
            color={COLORS.muted}
          />
        </Pressable>
      </View>
      {topicsOpen ? (
        <View style={styles.topicFilters}>
          <FilterChip
            label="Semua Topik"
            selected={topic === null}
            onPress={() => {
              setTopic(null);
              setTopicsOpen(false);
            }}
          />
          {topics.map((item) => (
            <FilterChip
              key={item}
              label={TOPIC_LABELS[item] ?? item}
              selected={topic === item}
              onPress={() => {
                setTopic(item);
                setTopicsOpen(false);
              }}
            />
          ))}
        </View>
      ) : null}
      <View style={styles.skills}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.skillFilters}
        >
          <FilterChip label="Semua" selected={skill === null} onPress={() => setSkill(null)} />
          {skills.map((item) => (
            <FilterChip
              key={item}
              label={skillLabel(item)}
              selected={skill === item}
              onPress={() => setSkill(item)}
            />
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={refresh}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <EmptyState
            title={data.concepts.length ? 'Pelajaran tidak ditemukan' : 'Belum ada pelajaran'}
            message={
              data.concepts.length
                ? 'Coba ubah pencarian atau filter.'
                : 'Katalog materi masih kosong.'
            }
            onRetry={data.concepts.length ? null : refresh}
          />
        }
        renderItem={({ item }) => (
          <ConceptCard
            concept={item}
            progress={data.progress.find((entry) => entry.concept_id === item.id)}
            onPress={() => navigation.navigate('Concept', { concept: item })}
          />
        )}
      />
    </Screen>
  );
}
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  title: { flex: 1, fontFamily: FONTS.heading, fontSize: 25, color: COLORS.text },
  filters: {
    marginHorizontal: 20,
    paddingVertical: 9,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 7,
  },
  topicButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 8,
  },
  topicFilters: {
    marginHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    paddingBottom: 10,
  },
  skills: { borderTopWidth: 1, borderTopColor: COLORS.border },
  skillFilters: { paddingHorizontal: 20, paddingVertical: 13, gap: 8, alignItems: 'center' },
  chip: {
    minHeight: 40,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 13,
    justifyContent: 'center',
  },
  selectedChip: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontFamily: FONTS.bodyBold, color: COLORS.primaryDark, fontSize: 14 },
  selectedText: { color: COLORS.card },
  search: {
    marginHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    marginBottom: 5,
  },
  input: { fontFamily: FONTS.body, flex: 1, height: 48, color: COLORS.text, fontSize: 14 },
  list: { paddingHorizontal: 20, paddingTop: 2, paddingBottom: 24 },
});
