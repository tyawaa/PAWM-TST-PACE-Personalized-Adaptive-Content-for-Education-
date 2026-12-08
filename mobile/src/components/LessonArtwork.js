import { Image } from 'react-native';
import food from '../../assets/lesson-food.png';
import travel from '../../assets/lesson-travel.png';
import reading from '../../assets/lesson-reading.png';

/** @param {{ topic: string, size: number }} props @returns {import('react').JSX.Element} */
export default function LessonArtwork({ topic, size }) {
  const source = topic === 'food' ? food : topic === 'travel' ? travel : reading;

  return (
    <Image
      accessible={false}
      pointerEvents="none"
      resizeMode="contain"
      source={source}
      style={{ width: size, height: size, flexShrink: 0 }}
    />
  );
}
