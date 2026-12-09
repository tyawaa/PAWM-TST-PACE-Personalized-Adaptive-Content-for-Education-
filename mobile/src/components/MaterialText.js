import { StyleSheet, Text } from 'react-native';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { materialTextSegments } from '../utils/lessonText';

/** @param {{ conceptId: string, content: string, style: import('react-native').StyleProp<import('react-native').TextStyle> }} props @returns {import('react').JSX.Element} */
export default function MaterialText({ conceptId, content, style }) {
  return (
    <Text style={style}>
      {materialTextSegments(conceptId, content).map(({ text, highlighted }, index) =>
        highlighted ? (
          <Text key={index} style={styles.highlight}>
            {text}
          </Text>
        ) : (
          text
        ),
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  highlight: { fontFamily: FONTS.bodyBold, backgroundColor: COLORS.accentSoft, color: COLORS.text },
});
