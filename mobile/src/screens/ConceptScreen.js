import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import FoodVocabularyLesson from '../components/FoodVocabularyLesson';
import MaterialText from '../components/MaterialText';
import TopicHeader from '../components/TopicHeader';
import { BackButton, Button, EmptyState, ErrorText, Loading, Screen } from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import * as Api from '../services/ApiService';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';
import { skillLabel } from '../utils/lessonText';

/** @param {import('../types').ConceptScreenProps} props @returns {import('react').JSX.Element} */
export default function ConceptScreen({ route, navigation }) {
  const { concept } = route.params;
  const { session } = useAuth();
  const [materials, setMaterials] = useState(
    /** @type {import('../types').Material[] | null} */ (null),
  );
  const [missing, setMissing] = useState(/** @type {string[]} */ ([]));
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    if (!session) return;
    setLoading(true);
    setError(null);
    Promise.all([
      Api.getMaterials(concept.id, session.access_token),
      Api.getProgress(session.access_token),
    ])
      .then(([response, progress]) => {
        if (active) {
          setMaterials(response.items);
          const current = progress.find((entry) => entry.concept_id === concept.id);
          setMissing(current ? current.missing_prerequisites : []);
        }
      })
      .catch((failure) => {
        if (active) setError(Api.errorMessage(failure));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [concept.id, session, revision]);

  /** @returns {Promise<void>} */
  async function start() {
    if (!session) throw new Error('Latihan membutuhkan sesi pengguna.');
    setBusy(true);
    setError(null);
    try {
      const assessment = await Api.createAssessment(concept.id, session.access_token);
      navigation.navigate('Assessment', { assessment, concept });
    } catch (failure) {
      setError(Api.errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  const retryMaterials = () => setRevision((value) => value + 1);
  const practice = (
    <>
      {missing.length > 0 ? (
        <Text style={styles.locked}>
          Selesaikan pelajaran sebelumnya untuk membuka latihan ini.
        </Text>
      ) : null}
      <ErrorText message={error} />
      <Button
        title="Mulai latihan"
        icon="arrow-forward"
        onPress={() => {
          void start();
        }}
        busy={busy}
        disabled={missing.length > 0}
      />
    </>
  );

  if (concept.id === 'food-vocabulary')
    return (
      <FoodVocabularyLesson
        grade={concept.grade}
        materials={materials}
        loading={loading}
        error={error}
        onRetry={retryMaterials}
        onBack={() => navigation.goBack()}
        onStartChallenge={() => navigation.navigate('FoodChallenge', { concept })}
        practice={materials && !loading ? practice : null}
      />
    );

  if (loading)
    return (
      <Screen>
        <BackButton onPress={() => navigation.goBack()} />
        <Loading message="Membuka materi..." />
      </Screen>
    );
  if (!materials)
    return (
      <Screen>
        <BackButton onPress={() => navigation.goBack()} />
        <EmptyState
          title="Materi belum bisa dibuka"
          message={error || 'Materi belum tersedia.'}
          onRetry={retryMaterials}
        />
      </Screen>
    );
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.back}>
          <BackButton onPress={() => navigation.goBack()} />
        </View>
        <TopicHeader
          eyebrow={`${skillLabel(concept.skill).toUpperCase()} KELAS ${concept.grade}`}
          title={concept.title}
          description="Baca materi sebelum mengerjakan latihan."
          topic={concept.topic}
        />
        {materials.length === 0 ? (
          <EmptyState
            title="Materi masih kosong"
            message="Belum ada bacaan untuk pelajaran ini."
            onRetry={retryMaterials}
          />
        ) : (
          materials.map((material) => (
            <View key={material.id} style={styles.material}>
              <View style={styles.materialHeader}>
                <Ionicons name="book-outline" size={27} color={COLORS.primary} />
                <Text style={styles.materialLabel}>Materi Pembelajaran</Text>
              </View>
              <Text style={styles.materialTitle}>{material.title}</Text>
              <MaterialText
                conceptId={material.concept_id}
                content={material.content}
                style={styles.body}
              />
              {!material.reviewed ? (
                <Text style={styles.demo}>Materi contoh, belum ditinjau pengelola</Text>
              ) : null}
            </View>
          ))
        )}
        <View style={styles.tip}>
          <Ionicons name="bulb-outline" size={22} color={COLORS.primary} />
          <Text style={styles.tipText}>Kerjakan latihan untuk mengukur pemahaman materi.</Text>
        </View>
        <View style={styles.actions}>{practice}</View>
      </ScrollView>
    </Screen>
  );
}
const styles = StyleSheet.create({
  content: { paddingBottom: 30 },
  back: { marginBottom: 10 },
  material: {
    padding: 24,
    marginHorizontal: 20,
    marginBottom: 15,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    elevation: 2,
  },
  materialHeader: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  materialLabel: {
    flexShrink: 1,
    fontFamily: FONTS.bodyBold,
    color: COLORS.muted,
    fontSize: 13,
    backgroundColor: COLORS.neutralSoft,
    borderRadius: 12,
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  materialTitle: {
    fontFamily: FONTS.heading,
    color: COLORS.text,
    fontSize: 21,
    lineHeight: 28,
    marginTop: 17,
    marginBottom: 16,
  },
  body: { fontFamily: FONTS.body, fontSize: 17, lineHeight: 29, color: COLORS.text },
  demo: { fontFamily: FONTS.body, color: COLORS.muted, fontSize: 13, marginTop: 22 },
  tip: {
    flexDirection: 'row',
    gap: 12,
    padding: 18,
    marginHorizontal: 20,
    marginTop: 7,
    borderRadius: 19,
    backgroundColor: COLORS.lilac,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tipText: { fontFamily: FONTS.body, color: COLORS.primary, flex: 1, fontSize: 13, lineHeight: 20 },
  actions: { paddingHorizontal: 20, marginTop: 22, gap: 15 },
  locked: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 20, color: COLORS.muted },
});
