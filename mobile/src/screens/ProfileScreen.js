import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, PageHeader, Screen } from '../components/Ui';
import PaceMascot from '../components/PaceMascot';
import { useAuth } from '../context/AuthContext';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useLearningData } from '../hooks/useLearningData';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

/** @returns {import('react').JSX.Element} */
export default function ProfileScreen() {
  const { session, signOut } = useAuth();
  const navigation = useAppNavigation();
  const { data } = useLearningData();
  if (!session) throw new Error('Profil membutuhkan sesi pengguna.');
  const mastered = data?.progress.filter((entry) => entry.status === 'mastered').length;
  const assessed = data?.progress.filter((entry) => entry.status !== 'not_assessed').length;
  const openSettings = () => navigation.navigate('ProfileSettings');
  return (
    <Screen>
      <ScrollView>
        <PageHeader
          eyebrow="AKUN PACE"
          title="Profil"
          description={null}
          action={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Pengaturan akun"
              onPress={openSettings}
              style={styles.settings}
            >
              <Ionicons name="settings-outline" size={23} color={COLORS.primaryDark} />
            </Pressable>
          }
        />
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.initial}>{session.user.name.charAt(0).toUpperCase()}</Text>
            <View style={styles.sticker}>
              <PaceMascot size={40} />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ubah profil"
              hitSlop={5}
              onPress={openSettings}
              style={styles.edit}
            >
              <Ionicons name="pencil-outline" size={17} color={COLORS.primaryDark} />
            </Pressable>
          </View>
          <Text style={styles.name}>{session.user.name}</Text>
          <Text style={styles.username}>@{session.user.username}</Text>
          {data ? (
            <View style={styles.stats}>
              <Text style={styles.stat}>
                {mastered} / {data.concepts.length} dikuasai
              </Text>
              <Text style={styles.stat}>{assessed} dinilai</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.note}>
          <View style={styles.noteHeader}>
            <Ionicons name="information-circle-outline" size={23} color={COLORS.primary} />
            <Text style={styles.noteTitle}>Tentang progres belajar</Text>
          </View>
          <Text style={styles.noteText}>
            Nilai latihan membantu memilih pelajaran berikutnya. Kamu bisa membaca materi dan
            mencoba lagi.
          </Text>
          <Text style={styles.noteText}>Progresmu tetap tersimpan di akun ini.</Text>
        </View>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" style={styles.action} onPress={openSettings}>
            <Ionicons name="settings-outline" size={22} color={COLORS.primaryDark} />
            <Text style={styles.actionLabel}>Pengaturan Akun / Ubah Profil</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            style={styles.action}
            onPress={() => navigation.navigate('Help')}
          >
            <Ionicons name="help-circle-outline" size={22} color={COLORS.primaryDark} />
            <Text style={styles.actionLabel}>Bantuan & FAQ</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
          </Pressable>
          <View style={styles.signOut}>
            <Button
              title="Keluar"
              icon="log-out-outline"
              onPress={signOut}
              busy={false}
              disabled={false}
            />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}
const styles = StyleSheet.create({
  identity: {
    alignItems: 'center',
    padding: 22,
    marginHorizontal: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    elevation: 2,
  },
  avatar: {
    height: 100,
    width: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: COLORS.accentHighlight,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sticker: { position: 'absolute', bottom: -6, left: -9 },
  edit: {
    position: 'absolute',
    bottom: -2,
    right: -8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.neutralSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settings: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.neutralSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { fontFamily: FONTS.display, fontSize: 38, color: COLORS.primary },
  name: { fontFamily: FONTS.heading, color: COLORS.text, fontSize: 23, marginTop: 18 },
  username: { fontFamily: FONTS.body, color: COLORS.muted, marginTop: 6, fontSize: 14 },
  stats: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
    marginTop: 15,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  stat: { fontFamily: FONTS.bodyBold, fontSize: 13, color: COLORS.primaryDark },
  note: {
    margin: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    backgroundColor: COLORS.card,
    gap: 7,
  },
  noteHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  noteTitle: { flexShrink: 1, fontFamily: FONTS.bodyBold, color: COLORS.text, fontSize: 17 },
  noteText: { fontFamily: FONTS.body, color: COLORS.muted, fontSize: 13, lineHeight: 21 },
  actions: { paddingHorizontal: 20, paddingBottom: 25 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    gap: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  actionLabel: { flex: 1, fontFamily: FONTS.bodyBold, fontSize: 15, color: COLORS.text },
  signOut: { marginTop: 16 },
});
