import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ApiError, errorMessage, getBatasKuFoods } from '../services/ApiService';
import { loadWithCache } from '../services/partnerCache';
import StaleNotice from './StaleNotice';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { ErrorText, TextButton } from './Ui';

/** @typedef {{ status: 'loading' } | { status: 'ready', foods: import('../types').BatasKuFood[], staleSince: number | null } | { status: 'failed' }} CatalogState */

const amountFormat = new Intl.NumberFormat('id-ID');

/** @param {{ food: import('../types').BatasKuFood }} props @returns {import('react').JSX.Element} */
function FoodCard({ food }) {
  const amounts = [
    { label: 'Sugar', value: food.sugar, unit: 'g' },
    { label: 'Salt', value: food.salt, unit: 'g' },
    { label: 'Fat', value: food.fat, unit: 'g' },
    { label: 'Caffeine', value: food.caffeine, unit: 'mg' },
    { label: 'Alcohol', value: food.alcohol, unit: 'g' },
  ];

  return (
    <View style={styles.food}>
      <Text accessibilityRole="header" style={styles.name}>
        {food.name}
      </Text>
      <View style={styles.serving}>
        <Ionicons name="pie-chart-outline" size={15} color={COLORS.primary} />
        <Text style={styles.servingText}>
          Porsi (serving): {food.portion_label ?? 'Tidak tersedia'}
        </Text>
      </View>
      <View style={styles.amounts}>
        {amounts.map(({ label, value, unit }) => (
          <View key={label} style={styles.measure}>
            <Text style={styles.measureLabel}>{label}</Text>
            <Text style={styles.measureValue}>
              {value !== null && value !== undefined
                ? `${amountFormat.format(value)} ${unit}`
                : '—'}
            </Text>
          </View>
        ))}
      </View>
      {!food.is_verified && <Text style={styles.detail}>Perkiraan (estimated)</Text>}
    </View>
  );
}

/** @returns {import('react').JSX.Element} */
export default function BatasKuFoodCatalog() {
  const [catalog, setCatalog] = useState(/** @type {CatalogState} */ ({ status: 'loading' }));
  const [revision, setRevision] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setCatalog({ status: 'loading' });
      loadWithCache('batasku:foods', getBatasKuFoods)
        .then(({ data, stale, savedAt }) => {
          if (active)
            setCatalog({ status: 'ready', foods: data, staleSince: stale ? savedAt : null });
        })
        .catch((failure) => {
          if (!active) return;
          console.warn('batasku_food_catalog_failed', {
            status: failure instanceof ApiError ? failure.status : null,
            message: errorMessage(failure),
          });
          setCatalog({ status: 'failed' });
        });
      return () => {
        active = false;
      };
    }, [revision]),
  );

  return (
    <FlatList
      style={styles.catalog}
      contentContainerStyle={styles.list}
      data={catalog.status === 'ready' ? catalog.foods : []}
      keyExtractor={(food) => food.id}
      renderItem={({ item }) => <FoodCard food={item} />}
      ListHeaderComponent={
        catalog.status === 'ready' && catalog.foods.length > 0 ? (
          <View style={styles.header}>
            {catalog.staleSince !== null ? (
              <StaleNotice
                source="BatasKu"
                savedAt={catalog.staleSince}
                onRetry={() => setRevision((value) => value + 1)}
              />
            ) : null}
            <Text accessibilityRole="header" style={styles.title}>
              Kandungan per porsi
            </Text>
            <Text style={styles.detail}>{catalog.foods.length} makanan dan minuman</Text>
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <View style={styles.status}>
          {catalog.status === 'loading' && (
            <>
              <ActivityIndicator color={COLORS.primary} />
              <Text style={styles.detail}>Memuat katalog makanan…</Text>
            </>
          )}
          {catalog.status === 'failed' && (
            <>
              <ErrorText message="Katalog makanan dari BatasKu belum bisa dimuat." />
              <TextButton
                title="Coba muat lagi"
                onPress={() => setRevision((value) => value + 1)}
              />
            </>
          )}
          {catalog.status === 'ready' && (
            <Text style={styles.detail}>Katalog BatasKu belum berisi makanan.</Text>
          )}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  catalog: { flex: 1 },
  list: { paddingHorizontal: 20, paddingVertical: 16, gap: 12 },
  header: { gap: 4 },
  title: { fontFamily: FONTS.heading, fontSize: 22, lineHeight: 27, color: COLORS.text },
  food: {
    padding: 16,
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  name: { fontFamily: FONTS.heading, fontSize: 19, lineHeight: 25, color: COLORS.text },
  serving: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  servingText: {
    flexShrink: 1,
    fontFamily: FONTS.bodySemiBold,
    fontSize: 13,
    color: COLORS.primary,
  },
  amounts: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  measure: {
    flexBasis: '30%',
    flexGrow: 1,
    paddingVertical: 6,
    paddingHorizontal: 3,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  measureLabel: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 17, color: COLORS.muted },
  measureValue: { fontFamily: FONTS.bodyBold, fontSize: 15, lineHeight: 20, color: COLORS.text },
  status: { padding: 16, gap: 8, alignItems: 'center' },
  detail: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 20, color: COLORS.muted },
});
