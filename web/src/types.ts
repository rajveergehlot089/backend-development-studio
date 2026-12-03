export interface LineExplanation {
  line: string;
  explain: string;
}

export interface PracticeTask {
  prompt: string;
  hint: string;
  solution: string;
  explanation: string;
}

export interface QuizOption {
  text: string;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizQuestion {
  question: string;
  options: QuizOption[];
}

export interface CourseModule {
  id: string;
  number: number;
  title: string;
  simpleIntro: string;
  analogy: string;
  codeExample: string;
  expectedOutput: string;
  lineByLine: LineExplanation[];
  practiceTask: PracticeTask;
  revisionPoints: string[];
  quiz: QuizQuestion[];
}

export interface CourseData {
  courseTitle: string;
  subtitle: string;
  modules: CourseModule[];
  finalAssessment: QuizQuestion[];
}

export interface VideoScene {
  id: string;
  number: number;
  title: string;
  moduleRef: string;
  narration: string;
  codeSnippet: string;
  expectedOutput: string;
  keyTakeaways: string[];
  commonMistake: string;
}

export type StudioView =
  | 'dashboard'
  | 'modules'
  | 'video'
  | 'visualizers'
  | 'playground'
  | 'quiz';

export interface StudioProgress {
  completedModules: string[];
  completedTasks: string[];
  quizScores: Record<string, { score: number; total: number }>;
  finalAssessmentScore: { score: number; total: number } | null;
  videoTime: number;
  videoDuration: number;
  lastModuleId: string;
}
