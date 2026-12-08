import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import LessonArtwork from './LessonArtwork';

/** @param {{ eyebrow: string, title: string, description: string | null, topic: string }} props @returns {import('react').JSX.Element} */
export default function TopicHeader({ eyebrow, title, description, topic }) {
  const { width } = useWindowDimensions();
  const artworkSize = width < 360 ? 58 : 76;
  const color = topic === 'food' ? COLORS.accent : topic === 'travel' ? COLORS.scarf : COLORS.book;
  const artworkBackground =
    topic === 'food' ? COLORS.accentSoft : topic === 'travel' ? COLORS.scarfSoft : COLORS.lilac;

  return (
    <View style={[styles.header, { borderLeftColor: color }]}>
      <View style={styles.copy}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      <View style={[styles.artwork, { backgroundColor: artworkBackground }]}>
        <LessonArtwork topic={topic} size={artworkSize} />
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
    marginBottom: 14,
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 4,
    backgroundColor: COLORS.card,
  },
  copy: { flex: 1, gap: 4 },
  eyebrow: { fontFamily: FONTS.bodyBold, fontSize: 11, color: COLORS.primary, letterSpacing: 0.7 },
  title: { fontFamily: FONTS.display, fontSize: 26, lineHeight: 32, color: COLORS.text },
  description: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 20, color: COLORS.muted },
  artwork: {
    padding: 2,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
