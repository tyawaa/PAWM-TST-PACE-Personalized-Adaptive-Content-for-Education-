import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import authBackground from '../../assets/auth-background.jpg';
import paceAppLogo from '../../assets/pace-app-logo.png';
import { Screen } from './Ui';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

/**
 * Shared layout shell for authentication screens (Login & Register).
 * @param {{
 *   title: string,
 *   subtitle: string,
 *   onBack?: () => void,
 *   footer?: { prompt: string, actionLabel: string, onPress: () => void },
 *   children: import('react').ReactNode,
 * }} props
 * @returns {import('react').JSX.Element}
 */
export default function AuthLayout({ title, subtitle, onBack, footer, children }) {
  return (
    <Screen wallpaper={authBackground}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.content, !onBack && styles.contentNoBack]}
          keyboardShouldPersistTaps="handled"
        >
          {onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Kembali"
              hitSlop={8}
              onPress={onBack}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            >
              <Ionicons name="arrow-back" size={20} color={COLORS.primaryDark} />
            </Pressable>
          ) : null}

          <View style={styles.card}>
            <View style={styles.introRow}>
              <View style={styles.logoFrame}>
                <Image
                  source={paceAppLogo}
                  style={styles.logoImage}
                  resizeMode="cover"
                  accessible={false}
                />
              </View>
              <View style={styles.introCopy}>
                <Text accessibilityRole="header" style={styles.title}>
                  {title}
                </Text>
                <Text style={styles.subtitle}>{subtitle}</Text>
              </View>
            </View>

            <View style={styles.form}>{children}</View>

            {footer ? (
              <View style={styles.switchRow}>
                <Text style={styles.switchPrompt}>{footer.prompt}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={footer.actionLabel}
                  hitSlop={8}
                  onPress={footer.onPress}
                  style={({ pressed }) => [pressed && styles.pressed]}
                >
                  <Text style={styles.switchLink}>{footer.actionLabel}</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 32,
  },
  contentNoBack: {
    justifyContent: 'center',
    paddingTop: 28,
  },
  card: {
    backgroundColor: 'rgba(246, 242, 231, 0.94)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    elevation: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  pressed: { opacity: 0.75 },
  introRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 26,
  },
  logoFrame: {
    width: 96,
    height: 96,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    flexShrink: 0,
  },
  logoImage: {
    width: '100%',
    height: '100%',
    transform: [{ scale: 1.28 }],
  },
  introCopy: { flex: 1, gap: 6 },
  title: {
    fontFamily: FONTS.display,
    color: COLORS.primaryDark,
    fontSize: 27,
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  form: { width: '100%' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 5,
    minHeight: 40,
    marginTop: 14,
  },
  switchPrompt: { fontFamily: FONTS.body, fontSize: 14, color: COLORS.muted },
  switchLink: {
    fontFamily: FONTS.bodyBold,
    fontSize: 14,
    color: COLORS.primaryDark,
    textDecorationLine: 'underline',
  },
});
