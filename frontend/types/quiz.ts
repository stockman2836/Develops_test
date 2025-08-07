export const QuestionType = {
  BOOLEAN: 'BOOLEAN',
  INPUT: 'INPUT',
  CHECKBOX: 'CHECKBOX'
} as const;

export type QuestionType = typeof QuestionType[keyof typeof QuestionType];

export interface Question {
  id?: number;
  text: string;
  type: QuestionType;
  options?: string[];
  answer?: string | boolean | string[];
}

export interface Quiz {
  id?: number;
  title: string;
  questions: Question[];
  createdAt?: Date;
}

export interface QuizSummary {
  id: number;
  title: string;
  questionCount: number;
  createdAt: Date;
}
