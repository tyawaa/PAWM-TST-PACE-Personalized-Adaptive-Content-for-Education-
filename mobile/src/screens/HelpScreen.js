import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BackButton, PageHeader, Screen } from '../components/Ui';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

const QUESTIONS = /** @type {const} */ ([
  {
    title: 'Bagaimana cara mulai belajar?',
    answer: 'Buka tab Belajar, pilih pelajaran, lalu baca materi sebelum menjawab soal latihan.',
  },
  {
    title: 'Kenapa latihan terkunci?',
    answer:
      'Beberapa latihan baru terbuka setelah kamu menguasai pelajaran prasyarat. Buka pelajarannya untuk melihat petunjuk.',
  },
  {
    title: 'Di mana aku bisa melihat hasil latihan?',
    answer:
      'Setelah mengirim jawaban, kamu bisa melihat pembahasannya. Tab Progres menampilkan nilai terbaru dan status setiap pelajaran.',
  },
]);

/** @returns {import('react').JSX.Element} */
export default function HelpScreen() {
  const navigation = useAppNavigation();
  return (
    <Screen>
      <BackButton onPress={() => navigation.goBack()} />
      <ScrollView>
        <PageHeader eyebrow="AKUN PACE" title="Bantuan & FAQ" description={null} action={null} />
        {QUESTIONS.map(({ title, answer }) => (
          <View key={title} style={styles.card}>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            <Text style={styles.answer}>{answer}</Text>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    gap: 6,
  },
  title: { fontFamily: FONTS.heading, fontSize: 18, color: COLORS.text },
  answer: { fontFamily: FONTS.body, fontSize: 15, color: COLORS.muted, lineHeight: 22 },
});
