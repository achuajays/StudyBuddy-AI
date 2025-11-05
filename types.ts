
export enum LearningLevel {
  Beginner = 'Beginner',
  Intermediate = 'Intermediate',
  Advanced = 'Advanced',
}

export enum LearningStyle {
  Visual = 'Visual Learner',
  Audio = 'Audio Learner',
  Quick = 'Quick-Learning Mode',
}

export enum InputType {
  Text = 'Text',
  PDF = 'PDF',
  YouTube = 'YouTube',
}

export interface Flashcard {
  term: string;
  definition: string;
}

export interface QuizQuestion {
  question: string;
  type: 'mcq' | 'short';
  options?: string[];
  answer: string;
}

export interface StudyAids {
  explanation: string;
  summary: string;
  examples: string[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}
