export const QuestionType = {
  BOOLEAN: 'BOOLEAN',
  INPUT: 'INPUT',
  CHECKBOX: 'CHECKBOX'
} as const;

export type QuestionType = typeof QuestionType[keyof typeof QuestionType];

export interface CreateQuestionDto {
  text: string;
  type: QuestionType;
  options?: string[]; // For checkbox questions
  answer?: string | boolean | string[]; // Correct answer(s)
}

export interface CreateQuizDto {
  title: string;
  questions: CreateQuestionDto[];
}

export interface QuestionDetail {
  id: number;
  text: string;
  type: QuestionType;
  options?: string[];
  answer?: string | boolean | string[];
}

export interface QuizDetail {
  id: number;
  title: string;
  createdAt: Date;
  questions: QuestionDetail[];
}

export interface QuizSummary {
  id: number;
  title: string;
  questionCount: number;
  createdAt: Date;
}
