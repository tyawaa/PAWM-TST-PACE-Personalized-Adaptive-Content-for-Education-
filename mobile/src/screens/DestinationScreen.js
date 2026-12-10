import { useEffect, useRef, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { createAssessment, errorMessage, getGhostingDestination } from '../services/ApiService';
import { loadWithCache } from '../services/partnerCache';
import StaleNotice from '../components/StaleNotice';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { getDestinationQuiz } from '../utils/destinationQuiz';

const GENERAL_QUIZ_ID = 'travel-vocabulary';

/** @param {import('../types').DestinationScreenProps} props @returns {import('react').JSX.Element} */
export default function DestinationScreen({ navigation, route }) {
  const { destinationId } = route.params;
  const { session } = useAuth();
  const [destination, setDestination] = useState(
    /** @type {import('../types').GhostingDestination | null} */ (null),
  );
  const [loadError, setLoadError] = useState(/** @type {string | null} */ (null));
  const [staleSince, setStaleSince] = useState(/** @type {number | null} */ (null));
  const [sourceError, setSourceError] = useState(/** @type {string | null} */ (null));
  const [quizError, setQuizError] = useState(/** @type {string | null} */ (null));
  const [revision, setRevision] = useState(0);
  const [startingQuiz, setStartingQuiz] = useState(/** @type {string | null} */ (null));
  const pendingQuiz = useRef(false);
  const sourceIsLink = destination && /^https?:\/\/\S+$/i.test(destination.source);
  const themedQuiz = destination && getDestinationQuiz(destination.categories);

  useEffect(() => {
    let active = true;
    loadWithCache('ghosting:destination:' + destinationId, () =>
      getGhostingDestination(destinationId),
    )
      .then(({ data, stale, savedAt }) => {
        if (!active) return;
        setDestination(data);
        setStaleSince(stale ? savedAt : null);
      })
      .catch((failure) => {
        if (active) setLoadError(errorMessage(failure));
      });
    return () => {
      active = false;
    };
  }, [destinationId, revision]);

  /** @param {string} url @returns {Promise<void>} */
  async function openSource(url) {
    setSourceError(null);
    try {
      await Linking.openURL(url);
    } catch (failure) {
      setSourceError(errorMessage(failure));
    }
  }

  /** @param {string} conceptId @returns {Promise<void>} */
  async function startQuiz(conceptId) {
    if (!session) throw new Error('Kuis wisata membutuhkan sesi pengguna.');
    if (pendingQuiz.current) return;
    pendingQuiz.current = true;
    setStartingQuiz(conceptId);
    setQuizError(null);
    try {
      const assessment = await createAssessment(conceptId, session.access_token);
      if (navigation.isFocused()) navigation.navigate('Assessment', { assessment });
    } catch (failure) {
      setQuizError(errorMessage(failure));
    } finally {
      pendingQuiz.current = false;
      setStartingQuiz(null);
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
          {staleSince !== null ? (
            <StaleNotice
              source="GHOSTING"
              savedAt={staleSince}
              onRetry={() => setRevision((value) => value + 1)}
            />
          ) : null}
          <View style={styles.storyCard}>
            {destination.description ? (
              <Text style={styles.summary}>{destination.description}</Text>
            ) : null}
            {destination.story ? <Text style={styles.story}>{destination.story}</Text> : null}
            {sourceIsLink ? (
              <Text
                accessibilityRole="link"
                onPress={() => void openSource(destination.source)}
                style={styles.sourceLink}
              >
                Buka sumber cerita
              </Text>
            ) : null}
            {destination.source && !sourceIsLink ? (
              <Text style={styles.source}>{destination.source}</Text>
            ) : null}
            {sourceError ? <ErrorText message={sourceError} /> : null}
          </View>
          <View style={styles.actions}>
            <ErrorText message={quizError} />
            {themedQuiz ? (
              <Button
                title={'Kuis ' + themedQuiz.title}
                onPress={() => void startQuiz(themedQuiz.conceptId)}
                busy={startingQuiz === themedQuiz.conceptId}
                disabled={startingQuiz !== null}
              />
            ) : null}
            <Button
              title="Kuis Kosakata Wisata Umum"
              onPress={() => void startQuiz(GENERAL_QUIZ_ID)}
              busy={startingQuiz === GENERAL_QUIZ_ID}
              disabled={startingQuiz !== null}
            />
          </View>
        </ScrollView>
      ) : loadError ? (
        <EmptyState
          title="Destinasi belum bisa dimuat"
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
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    gap: 12,
  },
  summary: { fontFamily: FONTS.bodyBold, color: COLORS.text, fontSize: 16, lineHeight: 24 },
  story: { fontFamily: FONTS.body, color: COLORS.text, fontSize: 16, lineHeight: 26 },
  source: { fontFamily: FONTS.body, color: COLORS.muted, fontSize: 14, lineHeight: 20 },
  sourceLink: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.primary,
    fontSize: 14,
    lineHeight: 20,
    textDecorationLine: 'underline',
  },
  actions: { marginHorizontal: 24, marginTop: 20, gap: 8 },
});
