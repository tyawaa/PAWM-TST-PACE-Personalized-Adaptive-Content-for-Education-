import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import LearnScreen from '../screens/LearnScreen';
import ProgressScreen from '../screens/ProgressScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProfileSettingsScreen from '../screens/ProfileSettingsScreen';
import HelpScreen from '../screens/HelpScreen';
import DestinationsScreen from '../screens/DestinationsScreen';
import DestinationScreen from '../screens/DestinationScreen';
import ConceptScreen from '../screens/ConceptScreen';
import FoodChallengeScreen from '../screens/FoodChallengeScreen';
import AssessmentScreen from '../screens/AssessmentScreen';
import ResultScreen from '../screens/ResultScreen';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/typography';

/** @typedef {import('../types').RootStackParamList} RootStackParamList */
/** @typedef {import('../types').TabParamList} TabParamList */
/** @type {typeof createNativeStackNavigator<RootStackParamList>} */
const createRootStack = createNativeStackNavigator;
/** @type {typeof createBottomTabNavigator<TabParamList>} */
const createTabStack = createBottomTabNavigator;
const Stack = createRootStack();
const Tab = createTabStack();
/** @typedef {import('react').ComponentProps<typeof Ionicons>['name']} IconName */
/** @type {Record<keyof TabParamList, { active: IconName, inactive: IconName }>} */
const icons = {
  Beranda: { active: 'home', inactive: 'home-outline' },
  Belajar: { active: 'book', inactive: 'book-outline' },
  Progres: { active: 'stats-chart', inactive: 'stats-chart-outline' },
  Profil: { active: 'person', inactive: 'person-outline' },
};

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.background,
    card: COLORS.card,
    border: COLORS.border,
    primary: COLORS.primary,
    text: COLORS.text,
  },
};

/** @param {import('@react-navigation/bottom-tabs').BottomTabBarButtonProps} props @returns {import('react').JSX.Element} */
function TabButton({ style, ...props }) {
  return <PlatformPressable {...props} style={[style, styles.tabButton]} />;
}

/** @returns {import('react').JSX.Element} */
function TabNavigator() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(8, insets.bottom);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarButton: TabButton,
        tabBarItemStyle: { marginHorizontal: 4 },
        tabBarLabelStyle: {
          fontFamily: FONTS.bodySemiBold,
          fontSize: 13,
          lineHeight: 18,
          marginTop: 1,
          includeFontPadding: false,
        },
        tabBarStyle: {
          backgroundColor: COLORS.card,
          borderTopColor: COLORS.border,
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: 69 + bottomPadding,
        },
        tabBarIcon: ({ color, focused }) => (
          <View style={[styles.iconPill, focused && styles.activePill]}>
            <Ionicons
              name={focused ? icons[route.name].active : icons[route.name].inactive}
              size={23}
              color={color}
            />
          </View>
        ),
      })}
    >
      <Tab.Screen name="Beranda" component={HomeScreen} />
      <Tab.Screen name="Belajar" component={LearnScreen} />
      <Tab.Screen name="Progres" component={ProgressScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

/** @returns {import('react').JSX.Element} */
export default function AppNavigator() {
  const { session } = useAuth();
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        key={session ? session.user.id : 'guest'}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
          statusBarStyle: 'dark',
        }}
      >
        {session ? (
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="ProfileSettings" component={ProfileSettingsScreen} />
            <Stack.Screen name="Help" component={HelpScreen} />
            <Stack.Screen name="Destinations" component={DestinationsScreen} />
            <Stack.Screen
              name="Destination"
              component={DestinationScreen}
              getId={({ params }) => params.destinationId}
            />
            <Stack.Screen name="Concept" component={ConceptScreen} />
            <Stack.Screen
              name="FoodChallenge"
              component={FoodChallengeScreen}
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen
              name="Assessment"
              component={AssessmentScreen}
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen
              name="Result"
              component={ResultScreen}
              options={{ gestureEnabled: false }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 56,
    height: 32,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: { backgroundColor: COLORS.primarySoft },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    overflow: 'hidden',
  },
});
