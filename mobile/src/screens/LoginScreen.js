import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import AuthLayout from '../components/AuthLayout';
import { Button, ErrorText, Field } from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { errorMessage } from '../services/ApiService';
import { hasErrors, validateLogin } from '../utils/validators';

/** @returns {import('react').JSX.Element} */
export default function LoginScreen() {
  const navigation = useAppNavigation();
  const { signIn, notice } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState(
    /** @type {import('../types').FormErrors} */ ({ name: null, username: null, password: null }),
  );
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const [busy, setBusy] = useState(false);

  /** @returns {Promise<void>} */
  async function submit() {
    const values = { username: username.trim(), password };
    const next = validateLogin(values);
    setErrors(next);
    setError(null);
    if (hasErrors(next)) return;
    setBusy(true);
    try {
      await signIn(values);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Masuk ke akunmu"
      subtitle="Lanjutkan materi dan latihan terakhir kamu."
      footer={{
        prompt: 'Belum punya akun?',
        actionLabel: 'Daftar sekarang',
        onPress: () => navigation.navigate('Register'),
      }}
    >
      <Field
        label="Username"
        placeholder="Masukkan username"
        icon="person-outline"
        value={username}
        onChangeText={setUsername}
        error={errors.username}
        secure={false}
        capitalize="none"
      />
      <Field
        label="Password"
        placeholder="Masukkan password"
        icon="lock-closed-outline"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secure={true}
        capitalize="none"
      />
      <ErrorText message={error || notice} />
      <View style={styles.buttonGap}>
        <Button
          title="Masuk"
          icon="arrow-forward"
          onPress={() => {
            void submit();
          }}
          busy={busy}
          disabled={false}
        />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  buttonGap: { marginTop: 14 },
});
