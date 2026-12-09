import { useState } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { Button, ErrorText } from './Ui';
import { useAuth } from '../context/AuthContext';
import { errorMessage, requestStudyHelp } from '../services/ApiService';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

/** @typedef {{prompt:string, options:string[], correct_index:number, explanation:string}} Practice */
/** @param {{assessmentId:string, questionId:string}} props */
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

  return (
    <View style={styles.panel}>
      {explanation ? (
        <Text style={styles.copy}>Pembahasan AI · {explanation}</Text>
      ) : (
        <Button
          title="Jelaskan jawaban saya"
          onPress={() => void request('explanation')}
          busy={busy === 'explanation'}
          disabled={!!busy}
        />
      )}
      <Button
        title={practice ? 'Buat soal baru lagi' : 'Buat soal serupa dengan AI'}
        onPress={() => void request('practice')}
        busy={busy === 'practice'}
        disabled={!!busy}
      />
      <ErrorText message={error} />
      {practice && (
        <View style={styles.panel}>
          <Text style={styles.heading}>Latihan tambahan · tanpa skor</Text>
          <Text style={styles.copy}>{practice.prompt}</Text>
          {practice.options.map((option, index) => (
            <Button
              key={index}
              title={option}
              onPress={() => setChoice(index)}
              disabled={choice !== null || !!busy}
              busy={false}
            />
          ))}
          {choice !== null && (
            <Text accessibilityLiveRegion="polite" style={styles.copy}>
              {choice === practice.correct_index ? 'Benar!' : 'Belum tepat.'}
              {' Jawabanmu: ' +
                practice.options[choice] +
                '. Jawaban benar: ' +
                practice.options[practice.correct_index] +
                '. ' +
                practice.explanation}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { marginTop: 10, gap: 8 },
  heading: { fontFamily: FONTS.bodyBold, color: COLORS.primaryDark },
  copy: { fontFamily: FONTS.body, color: COLORS.text, lineHeight: 21 },
});
