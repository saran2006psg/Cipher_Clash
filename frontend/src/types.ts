export type Round = 1 | 2 | 3 | 4;

export interface RoundData {
  id: Round;
  title: string;
  description: string;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export interface LogoutResponse {
  message: string;
}

export interface RoundQuestionSummary {
  question_id: string;
  title: string;
  round: Round;
  total_points: number;
  sub_question_count: number;
}

export interface QuestionsForRoundResponse {
  current_round: Round;
  questions_remaining: number;
  questions: RoundQuestionSummary[];
}

export interface CurrentQuestionInProgressResponse {
  question_id: string;
  title: string;
  round: Round;
  sub_question: string;
  current_step: number;
  total_steps: number;
}

export interface CurrentQuestionCompletedResponse {
  message: string;
  question_completed: true;
  title: string;
}

export type CurrentQuestionResponse =
  | CurrentQuestionInProgressResponse
  | CurrentQuestionCompletedResponse;

export interface SubmitAnswerRequest {
  questionId: string;
  answer: string;
}

export interface SubmitAnswerResponse {
  correct: boolean;
  message: string;
  question_completed?: boolean;
  next_step?: number;
}

export interface SessionState {
  token: string;
  user: AuthUser;
}

export const ROUNDS: RoundData[] = [
  { id: 1, title: "Cyber Analysis", description: "Analyze the cybersecurity image to find the hidden answer." },
  { id: 2, title: "Logo ID", description: "Identify the logo and enter its name." },
  { id: 3, title: "Hint & Unblur", description: "Use hints to unblur the image. Fewer hints = more points." },
  { id: 4, title: "Link Explorer", description: "Explore external links to find the final answer across multiple stages." }
];

export const ROUND_LABELS: Record<Round, string> = {
  1: "Round 1",
  2: "Round 2",
  3: "Round 3",
  4: "Round 4"
};
