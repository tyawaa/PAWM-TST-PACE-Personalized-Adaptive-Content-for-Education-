import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import LessonArtwork from './LessonArtwork';
import PaceMascot from './PaceMascot';

/** @param {{ eyebrow: string, title: string, description: string | null, topic: string }} props @returns {import('react').JSX.Element} */
export default function TopicHeader({ eyebrow, title, description, topic }) {
  const { width } = useWindowDimensions();
  const artworkSize = width < 360 ? 58 : 76;
  const artworkBackground =
    topic === 'food' ? COLORS.accentSoft : topic === 'travel' ? COLORS.scarfSoft : COLORS.lilac;

  return (
    <View style={styles.header}>
      <View style={styles.copy}>
        <View style={styles.badge}>
          <Ionicons name="book" size={12} color={COLORS.card} />
          <Text style={styles.eyebrow}>{eyebrow}</Text>
        </View>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      <View style={[styles.artwork, { backgroundColor: artworkBackground }]}>
        <LessonArtwork topic={topic} size={artworkSize} />
        <View style={styles.mascot}>
          <PaceMascot size={36} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 16,
    padding: 16,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    backgroundColor: COLORS.card,
  },
  copy: { flex: 1, gap: 7 },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  eyebrow: { flexShrink: 1, fontFamily: FONTS.bodyBold, fontSize: 10, color: COLORS.card },
  title: { fontFamily: FONTS.display, fontSize: 26, lineHeight: 32, color: COLORS.text },
  description: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 20, color: COLORS.muted },
  artwork: {
    padding: 4,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascot: {
    position: 'absolute',
    right: -9,
    bottom: -3,
    width: 42,
    height: 42,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.card,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
