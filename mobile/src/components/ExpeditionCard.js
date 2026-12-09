import { Image, StyleSheet, View } from 'react-native';
import expeditionBackground from '../../assets/expedition-card.png';
import { COLORS } from '../theme/colors';

/** @param {import('../types').ChildrenProps} props @returns {import('react').JSX.Element} */
export default function ExpeditionCard({ children }) {
  return (
    <View style={styles.card}>
      <Image
        source={expeditionBackground}
        style={styles.background}
        resizeMode="cover"
        accessible={false}
        pointerEvents="none"
      />
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 22,
    borderRadius: 18,
    backgroundColor: COLORS.forest,
    overflow: 'hidden',
  },
  background: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  body: { padding: 18 },
});
