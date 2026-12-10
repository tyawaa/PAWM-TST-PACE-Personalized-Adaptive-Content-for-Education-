import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { BackButton, EmptyState, Field, Loading, Screen } from '../components/Ui';
import StaleNotice from '../components/StaleNotice';
import TopicHeader from '../components/TopicHeader';
import { errorMessage, getGhostingDestinations } from '../services/ApiService';
import { loadWithCache } from '../services/partnerCache';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

/** @param {import('../types').DestinationsScreenProps} props @returns {import('react').JSX.Element} */
export default function DestinationsScreen({ navigation }) {
  const [destinations, setDestinations] = useState(
    /** @type {import('../types').GhostingDestinationSummary[] | null} */ (null),
  );
  const [loadError, setLoadError] = useState(/** @type {string | null} */ (null));
  const [staleSince, setStaleSince] = useState(/** @type {number | null} */ (null));
  const [revision, setRevision] = useState(0);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    loadWithCache('ghosting:destinations', getGhostingDestinations)
      .then(({ data, stale, savedAt }) => {
        if (!active) return;
        setDestinations(data);
        setStaleSince(stale ? savedAt : null);
      })
      .catch((failure) => {
        if (active) setLoadError(errorMessage(failure));
      });
    return () => {
      active = false;
    };
  }, [revision]);

  const searchTerm = query.trim().toLowerCase();
  const visibleDestinations = destinations?.filter(
    ({ name, region }) =>
      name.toLowerCase().includes(searchTerm) || region.toLowerCase().includes(searchTerm),
  );

  return (
    <Screen>
      <BackButton onPress={() => navigation.goBack()} />
      <TopicHeader
        eyebrow="KATALOG GHOSTING"
        title="Destinasi Wisata"
        description={destinations ? destinations.length + ' destinasi nyata' : null}
        topic="travel"
      />
      {visibleDestinations ? (
        <>
          <View style={styles.search}>
            {staleSince !== null ? (
              <StaleNotice
                source="GHOSTING"
                savedAt={staleSince}
                onRetry={() => setRevision((value) => value + 1)}
              />
            ) : null}
            <Field
              label="Cari nama destinasi atau kota"
              value={query}
              onChangeText={setQuery}
              error={null}
              secure={false}
              capitalize="none"
            />
          </View>
          <FlatList
            data={visibleDestinations}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <EmptyState
                title={searchTerm ? 'Destinasi tidak ditemukan' : 'Belum ada destinasi'}
                message={
                  searchTerm ? 'Coba nama tempat atau kota lain.' : 'Katalog GHOSTING kosong.'
                }
                onRetry={null}
              />
            }
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.name + ', ' + item.region}
                onPress={() => navigation.navigate('Destination', { destinationId: item.id })}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              >
                <View style={styles.icon}>
                  <Ionicons name="location-outline" size={23} color={COLORS.primary} />
                </View>
                <View style={styles.label}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.region}>{item.region}</Text>
                </View>
                <Ionicons name="chevron-forward" size={19} color={COLORS.muted} />
              </Pressable>
            )}
          />
        </>
      ) : loadError ? (
        <EmptyState
          title="Katalog belum bisa dimuat"
          message={loadError}
          onRetry={() => {
            setLoadError(null);
            setRevision((value) => value + 1);
          }}
        />
      ) : (
        <Loading message="Mengambil destinasi dari GHOSTING..." />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { marginHorizontal: 24, gap: 12 },
  list: { paddingHorizontal: 24, paddingBottom: 30 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
    padding: 14,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  pressed: { backgroundColor: COLORS.primarySoft },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.scarfSoft,
  },
  label: { flex: 1, gap: 3 },
  name: { fontFamily: FONTS.heading, color: COLORS.text, fontSize: 16 },
  region: { fontFamily: FONTS.body, color: COLORS.muted, fontSize: 13 },
});
