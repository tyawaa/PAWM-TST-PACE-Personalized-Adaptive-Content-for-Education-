import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  BackButton,
  Button,
  EmptyState,
  ErrorText,
  Loading,
  PageHeader,
  Screen,
} from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import { createAssessment, errorMessage, getMuseumSandi } from '../services/ApiService';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

/** @param {import('../types').MuseumSandiScreenProps} props @returns {import('react').JSX.Element} */
export default function MuseumSandiScreen({ navigation }) {
  const { session } = useAuth();
  const [destination, setDestination] = useState(
    /** @type {import('../types').GhostingDestination | null} */ (null),
  );
  const [loadError, setLoadError] = useState(/** @type {string | null} */ (null));
  const [quizError, setQuizError] = useState(/** @type {string | null} */ (null));
  const [revision, setRevision] = useState(0);
  const [starting, setStarting] = useState(false);
  const pendingQuiz = useRef(false);

  useEffect(() => {
    let active = true;
    getMuseumSandi()
      .then((data) => {
        if (active) setDestination(data);
      })
      .catch((failure) => {
        if (active) setLoadError(errorMessage(failure));
      });
    return () => {
      active = false;
    };
  }, [revision]);

  /** @returns {Promise<void>} */
  async function startQuiz() {
    if (!session) throw new Error('Kuis wisata membutuhkan sesi pengguna.');
    if (pendingQuiz.current) return;
    pendingQuiz.current = true;
    setStarting(true);
    setQuizError(null);
    try {
      const assessment = await createAssessment('travel-vocabulary', session.access_token);
      if (navigation.isFocused()) navigation.navigate('Assessment', { assessment });
    } catch (failure) {
      setQuizError(errorMessage(failure));
    } finally {
      pendingQuiz.current = false;
      setStarting(false);
    }
  }

  return (
    <Screen>
      <BackButton onPress={() => navigation.goBack()} />
      {destination ? (
        <ScrollView contentContainerStyle={styles.content}>
          <PageHeader
            eyebrow="CERITA DARI GHOSTING"
            title={destination.name}
            description={destination.region}
            action={null}
          />
          <View style={styles.storyCard}>
            <Text style={styles.story}>{destination.story}</Text>
          </View>
          <View style={styles.actions}>
            <ErrorText message={quizError} />
            <Button
              title="Mulai Kuis Wisata"
              onPress={() => {
                void startQuiz();
              }}
              busy={starting}
              disabled={false}
            />
          </View>
        </ScrollView>
      ) : loadError ? (
        <EmptyState
          title="Museum Sandi belum bisa dimuat"
          message={loadError}
          onRetry={() => {
            setLoadError(null);
            setRevision((value) => value + 1);
          }}
        />
      ) : (
        <Loading message="Mengambil cerita dari GHOSTING..." />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 30 },
  storyCard: {
    marginHorizontal: 24,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  story: { fontFamily: FONTS.body, color: COLORS.text, fontSize: 16, lineHeight: 26 },
  actions: { marginHorizontal: 24, marginTop: 20, gap: 8 },
});
