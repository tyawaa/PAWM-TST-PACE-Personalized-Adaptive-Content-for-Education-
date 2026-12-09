import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import AuthLayout from '../components/AuthLayout';
import { Button, ErrorText, Field } from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { errorMessage } from '../services/ApiService';
import { hasErrors, validateRegistration } from '../utils/validators';

/** @returns {import('react').JSX.Element} */
export default function RegisterScreen() {
  const navigation = useAppNavigation();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState(
    /** @type {import('../types').FormErrors} */ ({ name: null, username: null, password: null }),
  );
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const [busy, setBusy] = useState(false);

  /** @returns {Promise<void>} */
  async function submit() {
    const values = { name: name.trim(), username: username.trim(), password };
    const next = validateRegistration(values);
    setErrors(next);
    setError(null);
    if (hasErrors(next)) return;
    setBusy(true);
    try {
      await register(values);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Buat akun baru"
      subtitle="Simpan hasil latihan dan pantau progres belajarmu."
      onBack={() => navigation.goBack()}
      footer={{
        prompt: 'Sudah punya akun?',
        actionLabel: 'Masuk di sini',
        onPress: () => navigation.goBack(),
      }}
    >
      <Field
        label="Nama Lengkap"
        placeholder="Masukkan nama lengkap"
        icon="person-outline"
        value={name}
        onChangeText={setName}
        error={errors.name}
        secure={false}
        capitalize="words"
      />
      <Field
        label="Username"
        placeholder="Masukkan username"
        icon="at-outline"
        helperText="Pakai 3–40 huruf kecil, angka, atau underscore."
        value={username}
        onChangeText={setUsername}
        error={errors.username}
        secure={false}
        capitalize="none"
      />
      <Field
        label="Password"
        placeholder="Minimal 8 karakter"
        icon="lock-closed-outline"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secure={true}
        capitalize="none"
      />
      <ErrorText message={error} />
      <View style={styles.buttonGap}>
        <Button
          title="Buat akun"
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
