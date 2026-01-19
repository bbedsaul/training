import { QuestionType } from '../enums/status.enum';

export interface Question {
  id: string;
  task_id: string;
  type: QuestionType;
  prompt: string;
  options: QuestionOption[] | null;
  correct_answer: CorrectAnswer;
  feedback: string | null;
  points: number;
  weight?: number;
  order_index: number;
  created_at: string;
}

export interface QuestionOption {
  id: string;
  text: string;
}

export type CorrectAnswer =
  | string // For single answer (multiple choice, true/false)
  | string[] // For multiple answers or ordering
  | MatchingAnswer[] // For matching questions
  | FillInBlankAnswer; // For fill in blank

export interface MatchingAnswer {
  left: string;
  right: string;
}

export interface FillInBlankAnswer {
  blanks: string[];
  acceptableVariants?: string[][];
}

export interface MultipleChoiceQuestion extends Question {
  type: QuestionType.MULTIPLE_CHOICE;
  options: QuestionOption[];
  correct_answer: string; // Option ID
}

export interface TrueFalseQuestion extends Question {
  type: QuestionType.TRUE_FALSE;
  options: null;
  correct_answer: 'true' | 'false';
}

export interface FillInBlankQuestion extends Question {
  type: QuestionType.FILL_IN_BLANK;
  options: null;
  correct_answer: FillInBlankAnswer;
}

export interface MatchingQuestion extends Question {
  type: QuestionType.MATCHING;
  options: QuestionOption[]; // Left side items
  correct_answer: MatchingAnswer[];
}

export interface OrderingQuestion extends Question {
  type: QuestionType.ORDERING;
  options: QuestionOption[];
  correct_answer: string[]; // Ordered option IDs
}

export interface ShortAnswerQuestion extends Question {
  type: QuestionType.SHORT_ANSWER;
  options: null;
  correct_answer: string[];
}

export interface AssessmentResult {
  id: string;
  user_id: string;
  task_id: string;
  score: number;
  max_score: number;
  percentage: number;
  passed: boolean;
  answers: AnswerRecord[];
  started_at: string;
  completed_at: string;
}

export interface AnswerRecord {
  question_id: string;
  user_answer: unknown;
  is_correct: boolean;
  points_earned: number;
}
