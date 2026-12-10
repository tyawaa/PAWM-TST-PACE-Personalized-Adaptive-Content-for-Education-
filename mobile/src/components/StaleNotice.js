import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { formatSavedAt } from '../services/partnerCache';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { TextButton } from './Ui';

/**
 * Pemberitahuan saat layar menampilkan data mitra yang tersimpan di perangkat.
 * @param {{ source: string, savedAt: number, onRetry: () => void }} props
 * @returns {import('react').JSX.Element}
 */
export default function StaleNotice({ source, savedAt, onRetry }) {
  return (
    <View accessibilityRole="alert" style={styles.notice}>
      <Ionicons name="cloud-offline-outline" size={20} color={COLORS.accent} />
      <View style={styles.body}>
        <Text style={styles.title}>{source} sedang tidak dapat dihubungi</Text>
        <Text style={styles.detail}>
          Menampilkan data tersimpan dari {formatSavedAt(savedAt)}. Data mungkin tidak terbaru.
        </Text>
        <TextButton title="Coba lagi" onPress={onRetry} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.accentHighlight,
    backgroundColor: COLORS.accentSoft,
  },
  body: { flex: 1, gap: 2 },
  title: { fontFamily: FONTS.bodyBold, color: COLORS.text, fontSize: 14 },
  detail: { fontFamily: FONTS.body, color: COLORS.muted, fontSize: 13 },
});
