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
        resizeMode="stretch"
        accessible={false}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 22,
    padding: 18,
    borderRadius: 18,
    backgroundColor: COLORS.forest,
    overflow: 'hidden',
  },
  background: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
});
