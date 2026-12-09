import { Image, StyleSheet } from 'react-native';
import explorerMascot from '../../assets/pace-explorer.png';
import quizMascot from '../../assets/pace-quiz-mascot.png';

/** @param {{ size: number, variant?: 'explorer' | 'quiz' }} props @returns {import('react').JSX.Element} */
export default function PaceMascot({ size, variant = 'explorer' }) {
  const isQuiz = variant === 'quiz';
  const height = isQuiz ? Math.round(size * (495 / 512)) : size;
  return (
    <Image
      accessible={false}
      pointerEvents="none"
      resizeMode="contain"
      source={isQuiz ? quizMascot : explorerMascot}
      style={[styles.image, { width: size, height }]}
    />
  );
}

const styles = StyleSheet.create({ image: { flexShrink: 0 } });
