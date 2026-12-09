import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

const RING_SIZE = 94;
const RING_HALF = RING_SIZE / 2;
const RING_WIDTH = 7;

/**
 * Circular score indicator shared between ResultScreen and FoodChallengeScreen.
 * @param {{ score: number, mastered: boolean, label?: string }} props
 * @returns {import('react').JSX.Element}
 */
export default function ScoreRing({ score, mastered, label = 'Skor Kamu:' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const rightAngle = `${-135 + (Math.min(50, clamped) / 50) * 180}deg`;
  const leftAngle = `${-135 + (Math.max(0, clamped - 50) / 50) * 180}deg`;
  const arcColor = mastered || clamped >= 60 ? COLORS.primary : COLORS.accent;
  const trackColor = mastered ? COLORS.successBorder : COLORS.accentHighlight;

  return (
    <View style={styles.ringWrap}>
      <View style={styles.ring}>
        <View style={[styles.ringInner, { backgroundColor: COLORS.card }]} />
        <View style={[styles.ringTrack, { borderColor: trackColor }]} />
        {clamped > 0 ? (
          <View style={styles.ringHalfRight}>
            <View
              style={[
                styles.ringArcRight,
                { borderTopColor: arcColor, borderRightColor: arcColor },
                { transform: [{ rotate: rightAngle }] },
              ]}
            />
          </View>
        ) : null}
        {clamped > 50 ? (
          <View style={styles.ringHalfLeft}>
            <View
              style={[
                styles.ringArcLeft,
                { borderBottomColor: arcColor, borderLeftColor: arcColor },
                { transform: [{ rotate: leftAngle }] },
              ]}
            />
          </View>
        ) : null}
        <Text style={styles.scoreLabel}>{label}</Text>
        <Text style={styles.score}>{clamped}</Text>
        <Text style={styles.scale}>/ 100</Text>
      </View>
      <View
        style={[
          styles.medalBadge,
          { backgroundColor: mastered ? COLORS.primarySoft : COLORS.accentHighlight },
        ]}
      >
        <Ionicons
          name="ribbon"
          size={14}
          color={mastered ? COLORS.primaryDark : COLORS.accent}
          accessible={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  ring: {
    width: RING_SIZE,
    height: RING_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringInner: {
    position: 'absolute',
    width: RING_SIZE - RING_WIDTH * 2,
    height: RING_SIZE - RING_WIDTH * 2,
    borderRadius: (RING_SIZE - RING_WIDTH * 2) / 2,
  },
  ringTrack: {
    ...StyleSheet.absoluteFill,
    borderRadius: RING_HALF,
    borderWidth: RING_WIDTH,
  },
  ringHalfRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: RING_HALF,
    height: RING_SIZE,
    overflow: 'hidden',
  },
  ringArcRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_HALF,
    borderWidth: RING_WIDTH,
    borderColor: 'transparent',
  },
  ringHalfLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: RING_HALF,
    height: RING_SIZE,
    overflow: 'hidden',
  },
  ringArcLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_HALF,
    borderWidth: RING_WIDTH,
    borderColor: 'transparent',
  },
  scoreLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 10, color: COLORS.muted },
  score: { fontFamily: FONTS.display, color: COLORS.primaryDark, fontSize: 31, lineHeight: 35 },
  scale: { fontFamily: FONTS.bodySemiBold, color: COLORS.muted, fontSize: 11 },
  medalBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
