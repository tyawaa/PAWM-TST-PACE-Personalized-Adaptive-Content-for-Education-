import { Image, StyleSheet } from 'react-native';
import mascot from '../../assets/pace-explorer.png';

/** @param {{ size: number }} props @returns {import('react').JSX.Element} */
export default function PaceMascot({ size }) {
  return (
    <Image
      accessible={false}
      pointerEvents="none"
      resizeMode="contain"
      source={mascot}
      style={[styles.image, { width: size, height: size }]}
    />
  );
}

const styles = StyleSheet.create({ image: { flexShrink: 0 } });
