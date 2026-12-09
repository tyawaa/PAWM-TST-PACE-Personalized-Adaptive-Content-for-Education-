import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { BackButton, Button, ErrorText, Field, PageHeader, Screen } from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { errorMessage } from '../services/ApiService';
import { COLORS } from '../theme/colors';
import { validateName } from '../utils/validators';

/** @returns {import('react').JSX.Element} */
export default function ProfileSettingsScreen() {
  const navigation = useAppNavigation();
  const { session, updateName } = useAuth();
  const [name, setName] = useState(session?.user.name ?? '');
  const [fieldError, setFieldError] = useState(/** @type {string | null} */ (null));
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const [busy, setBusy] = useState(false);
  if (!session) throw new Error('Ubah profil membutuhkan sesi pengguna.');

  /** @returns {Promise<void>} */
  async function save() {
    const nextName = name.trim();
    const validation = validateName(nextName);
    setFieldError(validation);
    setError(null);
    if (validation || busy) return;
    setBusy(true);
    try {
      await updateName(nextName);
      if (navigation.isFocused()) navigation.goBack();
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <BackButton onPress={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={styles.body}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <PageHeader
            eyebrow="AKUN PACE"
            title="Ubah Profil"
            description={`Nama ini ditampilkan pada akun @${session.user.username}.`}
            action={null}
          />
          <View style={styles.form}>
            <Field
              label="Nama"
              value={name}
              onChangeText={setName}
              error={fieldError}
              secure={false}
              capitalize="words"
            />
            <ErrorText message={error} />
            <Button
              title="Simpan nama"
              icon="checkmark"
              onPress={() => {
                void save();
              }}
              busy={busy}
              disabled={name.trim() === session.user.name}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  form: {
    marginHorizontal: 20,
    marginBottom: 22,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
});
