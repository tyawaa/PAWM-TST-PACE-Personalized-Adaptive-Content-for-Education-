import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import type { NavigatorScreenParams } from '@react-navigation/native';
import type { ReactNode } from 'react';

export type User = { id: string; username: string; name: string };
export type Session = { access_token: string; token_type: string; expires_in: number; user: User };
export type Credentials = { username: string; password: string };
export type Registration = Credentials & { name: string };
export type FormErrors = { username: string | null; password: string | null; name: string | null };
export type Concept = {
  id: string;
  title: string;
  topic: string;
  skill: string;
  grade: number;
  prerequisite_id: string | null;
  position: number;
};
export type Material = {
  id: string;
  concept_id: string;
  title: string;
  content: string;
  version: number;
  source: string;
  license: string;
  reviewed: boolean;
};
export type Progress = {
  concept_id: string;
  title: string;
  status: 'not_assessed' | 'needs_practice' | 'mastered';
  score: number | null;
  assessment_id: string | null;
  updated_at: string | null;
  missing_prerequisites: string[];
};
export type Recommendation = {
  concept_id: string;
  title: string;
  action: 'practice' | 'initial_assessment';
  reason: string;
  materials_path: string;
};
export type Recommendations = {
  rule_version: string;
  all_mastered: boolean;
  items: Recommendation[];
};
export type Question = { id: string; prompt: string; options: string[]; version: number };
export type Answer = { question_id: string; selected_index: number };
export type Feedback = { question_id: string; correct: boolean; explanation: string };
export type AssessmentResult = {
  assessment_id: string;
  concept_id: string;
  correct: number;
  total: number;
  score: number;
  status: 'needs_practice' | 'mastered';
  rule_version: string;
  submitted_at: string;
  feedback: Feedback[];
};
export type Assessment = {
  id: string;
  concept_id: string;
  created_at: string;
  status: 'in_progress' | 'submitted';
  rule_version: string;
  questions: Question[];
  result: AssessmentResult | null;
};
export type LearningData = {
  concepts: Concept[];
  progress: Progress[];
  recommendations: Recommendations;
};
export type LearningLoad = {
  data: LearningData | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
};
export type MaterialsResponse = { items: Material[]; notice: string };
export type NutrientKey = 'sugar' | 'salt' | 'fat' | 'caffeine' | 'alcohol';
export type BatasKuFood = {
  id: string;
  name: string;
  portion_label: string | null;
  sugar: number | null;
  salt: number | null;
  fat: number | null;
  caffeine: number | null;
  alcohol: number | null;
  is_verified: boolean;
  units?: Partial<Record<NutrientKey, string>>;
};
export type ChallengeQuestion = {
  id: string;
  type: 'amount' | 'more' | 'least' | 'serving' | 'statement';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};
export type GhostingDestinationSummary = {
  id: string;
  name: string;
  region: string;
};
export type GhostingDestination = GhostingDestinationSummary & {
  categories: string[];
  description: string;
  story: string;
  source: string;
};
export type AuthState = {
  session: Session | null;
  notice: string | null;
  signIn: (values: Credentials) => Promise<void>;
  register: (values: Registration) => Promise<void>;
  updateName: (name: string) => Promise<void>;
  signOut: () => void;
};
export type ChildrenProps = { children: ReactNode };
export type TabParamList = {
  Beranda: undefined;
  Belajar: undefined;
  Progres: undefined;
  Profil: undefined;
};
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: NavigatorScreenParams<TabParamList> | undefined;
  ProfileSettings: undefined;
  Help: undefined;
  Destinations: undefined;
  Destination: { destinationId: string };
  Concept: { concept: Concept };
  FoodChallenge: { concept?: Concept } | undefined;
  Assessment: { assessment: Assessment; concept?: Concept };
  Result: {
    result: AssessmentResult;
    questions: Question[];
    answers?: Record<string, number>;
    concept?: Concept;
  };
};
export type AppNavigation = NativeStackNavigationProp<RootStackParamList>;
export type DestinationsScreenProps = NativeStackScreenProps<RootStackParamList, 'Destinations'>;
export type DestinationScreenProps = NativeStackScreenProps<RootStackParamList, 'Destination'>;
export type ConceptScreenProps = NativeStackScreenProps<RootStackParamList, 'Concept'>;
export type FoodChallengeScreenProps = NativeStackScreenProps<RootStackParamList, 'FoodChallenge'>;
export type AssessmentScreenProps = NativeStackScreenProps<RootStackParamList, 'Assessment'>;
export type ResultScreenProps = NativeStackScreenProps<RootStackParamList, 'Result'>;
