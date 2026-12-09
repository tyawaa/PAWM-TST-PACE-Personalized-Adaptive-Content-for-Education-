import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ErrorText } from './Ui';
import { useAuth } from '../context/AuthContext';
import { errorMessage, requestStudyHelp } from '../services/ApiService';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

/** @typedef {{prompt:string, options:string[], correct_index:number, explanation:string}} Practice */

/**
 * @param {{
 *   title: string,
 *   icon: import('react').ComponentProps<typeof Ionicons>['name'],
 *   onPress: () => void,
 *   busy: boolean,
 *   disabled: boolean,
 * }} props
 */
function SecondaryAction({ title, icon, onPress, busy, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || busy, busy }}
      onPress={onPress}
      disabled={disabled || busy}
      style={({ pressed }) => [
        styles.secondaryButton,
        (disabled || busy) && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {busy ? (
        <ActivityIndicator size="small" color={COLORS.primaryDark} />
      ) : (
        <>
          <Ionicons name={icon} size={17} color={COLORS.primaryDark} accessible={false} />
          <Text style={styles.secondaryButtonText}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

/** @param {{ assessmentId: string, questionId: string }} props */
export default function StudyHelp({ assessmentId, questionId }) {
  const { session } = useAuth();
  const [explanation, setExplanation] = useState('');
  const [practice, setPractice] = useState(/** @type {Practice|null} */ (null));
  const [choice, setChoice] = useState(/** @type {number|null} */ (null));
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  /** @param {'explanation'|'practice'} action */
  async function request(action) {
    if (!session || busy) return;
    setBusy(action);
    setError('');
    try {
      const data = await requestStudyHelp(assessmentId, questionId, action, session.access_token);
      if (action === 'explanation') {
        setExplanation(/** @type {{explanation:string}} */ (data).explanation);
      } else {
        setPractice(/** @type {Practice} */ (data));
        setChoice(null);
      }
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy('');
    }
  }

  const practiceButtonTitle = practice ? 'Buat soal baru lagi' : 'Buat Soal Serupa';
  const practiceButtonIcon = practice ? 'refresh' : 'add';

  return (
    <View style={styles.panel}>
      {explanation ? (
        <View style={styles.aiBox}>
          <View style={styles.sectionHeader}>
            <Ionicons name="sparkles-outline" size={17} color={COLORS.primaryDark} />
            <Text style={styles.sectionTitle}>Pembahasan AI</Text>
          </View>
          <Text style={styles.aiCopy}>{explanation}</Text>
          {practice ? (
            <View style={styles.aiAction}>
              <SecondaryAction
                title={practiceButtonTitle}
                icon={practiceButtonIcon}
                onPress={() => void request('practice')}
                busy={busy === 'practice'}
                disabled={!!busy}
              />
            </View>
          ) : null}
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tanya AI Pembahasan"
          accessibilityState={{ disabled: !!busy, busy: busy === 'explanation' }}
          onPress={() => void request('explanation')}
          disabled={!!busy}
          style={({ pressed }) => [
            styles.primaryAiButton,
            !!busy && styles.disabled,
            pressed && styles.pressed,
          ]}
        >
          {busy === 'explanation' ? (
            <ActivityIndicator size="small" color={COLORS.card} />
          ) : (
            <>
              <Text style={styles.primaryAiButtonText}>Tanya AI Pembahasan</Text>
              <Ionicons
                name="sparkles"
                size={16}
                color={COLORS.accentHighlight}
                accessible={false}
              />
            </>
          )}
        </Pressable>
      )}

      {!practice || !explanation ? (
        <SecondaryAction
          title={practiceButtonTitle}
          icon={practiceButtonIcon}
          onPress={() => void request('practice')}
          busy={busy === 'practice'}
          disabled={!!busy}
        />
      ) : null}

      <ErrorText message={error} />

      {practice ? (
        <View style={styles.practiceSection}>
          <View style={styles.sectionHeader}>
            <Ionicons name="documents-outline" size={17} color={COLORS.primaryDark} />
            <Text style={styles.sectionTitle}>Latihan Tambahan (Tanpa Skor)</Text>
          </View>
          <Text style={styles.practicePrompt}>{practice.prompt}</Text>
          <View style={styles.options}>
            {practice.options.map((option, index) => {
              const answered = choice !== null;
              const isCorrectOption = index === practice.correct_index;
              const isSelectedWrong = answered && choice === index && !isCorrectOption;
              const isHighlightedCorrect = answered && isCorrectOption;
              const isMuted = answered && !isCorrectOption && !isSelectedWrong;

              return (
                <Pressable
                  key={index}
                  accessibilityRole="radio"
                  accessibilityLabel={option}
                  accessibilityState={{ checked: choice === index, disabled: answered || !!busy }}
                  onPress={() => setChoice(index)}
                  disabled={answered || !!busy}
                  style={({ pressed }) => [
                    styles.option,
                    isHighlightedCorrect && styles.optionCorrect,
                    isSelectedWrong && styles.optionWrong,
                    isMuted && styles.optionMuted,
                    pressed && !answered && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.letterBadge,
                      isHighlightedCorrect && styles.letterBadgeCorrect,
                      isSelectedWrong && styles.letterBadgeWrong,
                    ]}
                  >
                    <Text
                      style={[
                        styles.letterText,
                        (isHighlightedCorrect || isSelectedWrong) && styles.letterTextActive,
                      ]}
                    >
                      {String.fromCharCode(65 + index)}
                    </Text>
                  </View>
                  <Text style={styles.optionText}>{option}</Text>
                  {isHighlightedCorrect ? (
                    <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
                  ) : null}
                  {isSelectedWrong ? (
                    <Ionicons name="close-circle" size={20} color={COLORS.danger} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
          {choice !== null ? (
            <View
              accessibilityLiveRegion="polite"
              style={[
                styles.feedbackBanner,
                choice === practice.correct_index ? styles.feedbackCorrect : styles.feedbackWrong,
              ]}
            >
              <View style={styles.feedbackBannerHeader}>
                <Ionicons
                  name={choice === practice.correct_index ? 'checkmark-circle' : 'close-circle'}
                  size={17}
                  color={choice === practice.correct_index ? COLORS.primary : COLORS.danger}
                />
                <Text
                  style={[
                    styles.feedbackBannerTitle,
                    {
                      color: choice === practice.correct_index ? COLORS.primaryDark : COLORS.danger,
                    },
                  ]}
                >
                  {choice === practice.correct_index ? 'Jawaban benar!' : 'Belum tepat.'}
                </Text>
              </View>
              <Text style={styles.feedbackBannerBody}>{practice.explanation}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { marginTop: 4, gap: 9 },
  primaryAiButton: {
    minHeight: 46,
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: COLORS.primaryDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryAiButtonText: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.card,
    fontSize: 14,
  },
  secondaryButton: {
    minHeight: 44,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  secondaryButtonText: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.text,
    fontSize: 14,
  },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.78 },
  aiBox: {
    backgroundColor: COLORS.aiSurface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    padding: 14,
    gap: 8,
  },
  aiAction: { marginTop: 4 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  sectionTitle: { fontFamily: FONTS.bodyBold, color: COLORS.text, fontSize: 14, flexShrink: 1 },
  aiCopy: {
    fontFamily: FONTS.body,
    color: COLORS.text,
    fontSize: 13.5,
    lineHeight: 20,
  },
  practiceSection: {
    marginTop: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 10,
  },
  practicePrompt: {
    fontFamily: FONTS.body,
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 21,
  },
  options: { gap: 8 },
  option: {
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  optionCorrect: {
    backgroundColor: COLORS.scarfSoft,
    borderColor: COLORS.primaryDark,
    borderWidth: 1.5,
  },
  optionWrong: {
    backgroundColor: COLORS.dangerSoft,
    borderColor: COLORS.danger,
    borderWidth: 1.5,
  },
  optionMuted: { opacity: 0.65 },
  letterBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.primaryDark,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  letterBadgeCorrect: { backgroundColor: COLORS.primaryDark, borderColor: COLORS.primaryDark },
  letterBadgeWrong: { backgroundColor: COLORS.danger, borderColor: COLORS.danger },
  letterText: { fontFamily: FONTS.bodyBold, fontSize: 12.5, color: COLORS.primaryDark },
  letterTextActive: { color: COLORS.card },
  optionText: {
    flex: 1,
    fontFamily: FONTS.bodySemiBold,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.text,
  },
  feedbackBanner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  feedbackCorrect: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.successBorder },
  feedbackWrong: { backgroundColor: COLORS.dangerSoft, borderColor: COLORS.dangerBorder },
  feedbackBannerHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  feedbackBannerTitle: { fontFamily: FONTS.bodyBold, fontSize: 13 },
  feedbackBannerBody: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.text,
  },
});
