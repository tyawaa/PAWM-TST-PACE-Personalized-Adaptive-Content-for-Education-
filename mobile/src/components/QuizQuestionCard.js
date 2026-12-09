import { Image, StyleSheet, Text, View } from 'react-native';
import questionCardBg from '../../assets/quiz-question-card-bg.png';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import PaceMascot from './PaceMascot';

/**
 * Shared warm gradient question card with the waving PACE quiz mascot.
 * @param {{ instruction: string, prompt: string, callout?: string }} props
 * @returns {import('react').JSX.Element}
 */
export default function QuizQuestionCard({ instruction, prompt, callout = 'Yuk, jawab!' }) {
  return (
    <View style={styles.questionCard}>
      <Image
        accessible={false}
        pointerEvents="none"
        resizeMode="cover"
        source={questionCardBg}
        style={styles.questionCardBg}
      />
      <View style={styles.questionCopy}>
        <Text style={styles.instruction}>{instruction}</Text>
        <Text accessibilityRole="header" style={styles.prompt}>
          {prompt}
        </Text>
      </View>
      <View style={styles.questionArt}>
        <View accessible={false} style={styles.callout}>
          <Text style={styles.calloutText}>{callout}</Text>
          <View style={styles.calloutTail} />
        </View>
        <PaceMascot size={88} variant="quiz" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  questionCard: {
    backgroundColor: COLORS.accentSoft,
    paddingLeft: 18,
    paddingRight: 10,
    minHeight: 118,
    borderWidth: 1,
    borderColor: COLORS.accentHighlight,
    borderRadius: 18,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  questionCardBg: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  questionCopy: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 9,
  },
  questionArt: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: 10,
    flexShrink: 0,
  },
  callout: {
    alignItems: 'center',
    marginRight: 12,
    marginBottom: -2,
    transform: [{ rotate: '-6deg' }],
  },
  calloutText: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 11.5,
    color: COLORS.muted,
    fontStyle: 'italic',
  },
  calloutTail: {
    width: 9,
    height: 8,
    borderLeftWidth: 1.5,
    borderBottomLeftRadius: 8,
    borderColor: COLORS.accent,
    opacity: 0.55,
    marginTop: 1,
    marginLeft: 6,
  },
  prompt: { fontFamily: FONTS.heading, fontSize: 21, lineHeight: 27, color: COLORS.primaryDark },
  instruction: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.accent,
    fontSize: 10,
    letterSpacing: 0.5,
    backgroundColor: COLORS.warningPill,
    alignSelf: 'flex-start',
    borderRadius: 8,
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
});
