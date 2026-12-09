import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { skillLabel } from '../utils/lessonText';
import LessonArtwork from './LessonArtwork';

/** @param {import('../types').ChildrenProps & { wallpaper?: import('react-native').ImageSourcePropType }} props @returns {import('react').JSX.Element} */
export function Screen({ children, wallpaper }) {
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.screen, wallpaper ? styles.classroom : null]}
    >
      <View style={styles.frame}>
        {wallpaper ? (
          <Image
            source={wallpaper}
            style={styles.wallpaper}
            resizeMode="cover"
            accessible={false}
            pointerEvents="none"
          />
        ) : null}
        {children}
      </View>
    </SafeAreaView>
  );
}

/** @param {{ eyebrow: string, title: string, description: string | null, action: import('react').ReactNode }} props @returns {import('react').JSX.Element} */
export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        {action}
      </View>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

/** @param {{ title: string, onPress: () => void, busy: boolean, disabled: boolean, icon?: import('react').ComponentProps<typeof Ionicons>['name'] }} props @returns {import('react').JSX.Element} */
export function Button({ title, onPress, busy, disabled, icon }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || busy, busy }}
      onPress={onPress}
      disabled={disabled || busy}
      style={({ pressed }) => [
        styles.button,
        (disabled || busy) && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={COLORS.card} />
      ) : (
        <>
          <Text style={styles.buttonText}>{title}</Text>
          {icon ? <Ionicons name={icon} size={20} color={COLORS.card} accessible={false} /> : null}
        </>
      )}
    </Pressable>
  );
}

/** @param {{ title: string, onPress: () => void }} props @returns {import('react').JSX.Element} */
export function TextButton({ title, onPress }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.textButton}>
      <Text style={styles.textButtonText}>{title}</Text>
    </Pressable>
  );
}

/** @param {{ onPress: () => void }} props @returns {import('react').JSX.Element} */
export function BackButton({ onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Kembali"
      onPress={onPress}
      style={styles.back}
    >
      <Ionicons name="arrow-back" size={22} color={COLORS.text} />
    </Pressable>
  );
}

/** @param {{ message: string | null }} props @returns {import('react').JSX.Element | null} */
export function ErrorText({ message }) {
  return message ? (
    <Text accessibilityRole="alert" style={styles.error}>
      {message}
    </Text>
  ) : null;
}

/**
 * @param {{
 *   label: string,
 *   value: string,
 *   onChangeText: (value: string) => void,
 *   error: string | null,
 *   secure: boolean,
 *   capitalize: 'none' | 'words',
 *   icon?: import('react').ComponentProps<typeof Ionicons>['name'],
 *   placeholder?: string,
 *   helperText?: string,
 * }} props
 * @returns {import('react').JSX.Element}
 */
export function Field({
  label,
  value,
  onChangeText,
  error,
  secure,
  capitalize,
  icon,
  placeholder,
  helperText,
}) {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, focused && styles.inputFocused, error && styles.inputError]}>
        {icon ? (
          <Ionicons
            name={icon}
            size={19}
            color={error ? COLORS.danger : focused ? COLORS.primary : COLORS.muted}
            accessible={false}
          />
        ) : null}
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          secureTextEntry={secure && !revealed}
          autoCapitalize={capitalize}
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.inputText}
          placeholderTextColor={COLORS.muted}
        />
        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Sembunyikan password' : 'Tampilkan password'}
            hitSlop={8}
            onPress={() => setRevealed((current) => !current)}
            style={styles.eyeButton}
          >
            <Ionicons
              name={revealed ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={COLORS.muted}
            />
          </Pressable>
        ) : null}
      </View>
      {helperText && !error ? <Text style={styles.helper}>{helperText}</Text> : null}
      <ErrorText message={error} />
    </View>
  );
}

/** @param {{ message: string }} props @returns {import('react').JSX.Element} */
export function Loading({ message }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.description}>{message}</Text>
    </View>
  );
}

/** @param {{ title: string, message: string, onRetry: (() => void) | null }} props @returns {import('react').JSX.Element} */
export function EmptyState({ title, message, onRetry }) {
  return (
    <View style={styles.empty}>
      <Ionicons name="book-outline" size={35} color={COLORS.primary} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
      {onRetry ? (
        <Button title="Coba lagi" onPress={onRetry} busy={false} disabled={false} />
      ) : null}
    </View>
  );
}

/** @param {{ value: number, fillColor?: string }} props @returns {import('react').JSX.Element} */
export function ProgressBar({ value, fillColor = COLORS.scarf }) {
  const width = /** @type {import('react-native').DimensionValue} */ (
    Math.max(0, Math.min(100, value)) + '%'
  );
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: value }}
      style={styles.track}
    >
      <View style={[styles.fill, { width, backgroundColor: fillColor }]} />
    </View>
  );
}

/** @param {{ current: number, total: number, fillColor: string, trackColor: string }} props @returns {import('react').JSX.Element} */
export function ProgressSegments({ current, total, fillColor, trackColor }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: current }}
      style={styles.segments}
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={[styles.segment, { backgroundColor: index < current ? fillColor : trackColor }]}
        />
      ))}
    </View>
  );
}

/** @param {{ concept: import('../types').Concept, progress: import('../types').Progress | undefined, onPress: () => void }} props @returns {import('react').JSX.Element} */
export function ConceptCard({ concept, progress, onPress }) {
  const mastered = progress?.status === 'mastered';
  const locked = Boolean(progress && progress.missing_prerequisites.length > 0);
  const reading = concept.skill === 'reading';
  const art = CONCEPT_ART.find((entry) => entry.topic === concept.topic);
  const tint = reading ? COLORS.lilac : (art?.color ?? COLORS.accentSoft);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={'Pelajari ' + concept.title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.conceptCard,
        locked && styles.lockedCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.conceptIcon, { backgroundColor: tint }, locked && styles.lockedArtwork]}>
        <LessonArtwork topic={concept.topic} size={52} />
      </View>
      <View style={styles.conceptBody}>
        <Text style={[styles.conceptMeta, { backgroundColor: tint }]}>
          {skillLabel(concept.skill).toUpperCase()} KELAS {concept.grade}
        </Text>
        <Text style={styles.conceptTitle}>{concept.title}</Text>
      </View>
      <View style={[styles.conceptArrow, locked && styles.lockedArrow]}>
        <Ionicons
          name={locked ? 'lock-closed-outline' : mastered ? 'checkmark' : 'arrow-forward'}
          size={21}
          color={locked ? COLORS.muted : COLORS.primary}
        />
      </View>
    </Pressable>
  );
}

const CONCEPT_ART = /** @type {const} */ ([
  { topic: 'food', color: COLORS.accentSoft },
  { topic: 'travel', color: COLORS.accentSoft },
  { topic: 'daily-routines', color: COLORS.scarfSoft },
]);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  classroom: { backgroundColor: COLORS.classroom },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
  },
  wallpaper: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  header: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 20 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 30,
    marginBottom: 9,
  },
  eyebrow: { fontFamily: FONTS.bodyBold, color: COLORS.primary, fontSize: 12, letterSpacing: 0.5 },
  title: { fontFamily: FONTS.display, color: COLORS.text, fontSize: 34, lineHeight: 39 },
  description: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 9,
  },
  button: {
    minHeight: 54,
    borderRadius: 12,
    paddingHorizontal: 20,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    gap: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.card,
    fontSize: 16,
    textAlign: 'center',
    flexShrink: 1,
  },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  textButton: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  textButtonText: { fontFamily: FONTS.bodyBold, color: COLORS.primary, fontSize: 14 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 22,
    marginTop: 10,
  },
  error: {
    fontFamily: FONTS.body,
    color: COLORS.danger,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  field: { marginBottom: 16 },
  label: { fontFamily: FONTS.bodyBold, color: COLORS.text, fontSize: 13.5, marginBottom: 7 },
  inputRow: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputFocused: { borderColor: COLORS.primary, borderWidth: 1.5 },
  inputError: { borderColor: COLORS.danger, borderWidth: 1.5 },
  inputText: {
    flex: 1,
    minHeight: 50,
    fontFamily: FONTS.body,
    fontSize: 15.5,
    color: COLORS.text,
    paddingVertical: 10,
  },
  eyeButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helper: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 6,
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 9 },
  empty: { padding: 22, margin: 20, backgroundColor: COLORS.accentSoft, borderRadius: 22, gap: 14 },
  emptyTitle: { fontFamily: FONTS.heading, fontSize: 19, color: COLORS.text },
  emptyMessage: { fontFamily: FONTS.body, color: COLORS.muted, fontSize: 14, lineHeight: 21 },
  track: { height: 12, borderRadius: 8, backgroundColor: COLORS.border, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 6, backgroundColor: COLORS.scarf },
  segments: { flexDirection: 'row', gap: 4, overflow: 'hidden', borderRadius: 8 },
  segment: { flex: 1, height: 11, borderRadius: 2 },
  conceptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 17,
    padding: 15,
    marginBottom: 12,
    elevation: 2,
  },
  lockedCard: { backgroundColor: COLORS.neutralSoft },
  lockedArtwork: { opacity: 0.7 },
  conceptIcon: {
    width: 58,
    height: 58,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conceptBody: { flex: 1 },
  conceptMeta: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.primaryDark,
    fontSize: 10,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 5,
  },
  conceptTitle: { fontFamily: FONTS.heading, color: COLORS.text, fontSize: 18 },
  conceptArrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedArrow: { borderWidth: 0 },
});
