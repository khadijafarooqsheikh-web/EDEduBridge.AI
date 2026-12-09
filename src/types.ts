export type TargetLevel =
  | "Elementary (Grades 3-5)"
  | "Middle School (Grades 6-8)"
  | "High School (Grades 9-12)"
  | "University & Adult";

export type LearningFocus =
  | "Conceptual Clarity"
  | "Step-by-Step Problem Solving"
  | "Exam Readiness"
  | "Real-World Applications";

export type WorkspaceTab = "bridge" | "tutor" | "quiz" | "saved";

export interface PrerequisiteBridge {
  concept: string;
  whyItMatters: string;
  quickRefresher: string;
}

export interface LearningStep {
  stepNumber: number;
  heading: string;
  explanation: string;
  example: string;
}

export interface KeyTerm {
  term: string;
  definition: string;
  simpleUsage: string;
}

export interface StudyBridge {
  id?: string;
  createdAt?: string;
  topic: string;
  targetLevel: TargetLevel;
  language: string;
  focus: LearningFocus;
  title: string;
  summary: string;
  prerequisiteBridge: PrerequisiteBridge[];
  steps: LearningStep[];
  realWorldAnalogy: {
    title: string;
    analogy: string;
    connection: string;
  };
  keyTerms: KeyTerm[];
  checkQuestion: {
    prompt: string;
    hint: string;
    sampleAnswer: string;
  };
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  conceptTag: string;
}

export interface PracticeQuiz {
  quizTitle: string;
  questions: QuizQuestion[];
}

export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
