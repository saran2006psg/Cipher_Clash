import {
  AuthResponse,
  CurrentQuestionResponse,
  LogoutResponse,
  QuestionsForRoundResponse,
  SubmitAnswerRequest,
  SubmitAnswerResponse,
} from "../types";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || "https://cybersec-event-backend.onrender.com/api";

export class ApiError extends Error {
  status: number;
  isMaintenance: boolean;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isMaintenance = status === 503;
  }
}

async function readJsonSafe(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function getErrorMessage(body: unknown, fallback: string): string {
  if (typeof body === "object" && body !== null && "message" in body) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }
  return fallback;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const body = await readJsonSafe(response);

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(body, `Request failed with status ${response.status}`),
      response.status
    );
  }

  return body as T;
}

export const api = {
  signup: (payload: { username: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request<LogoutResponse>("/auth/logout", {
      method: "POST",
    }),

  getRoundQuestions: (token: string) =>
    request<QuestionsForRoundResponse>("/questions/round", { method: "GET" }, token),

  getCurrentQuestion: (questionId: string, token: string) =>
    request<CurrentQuestionResponse>(`/questions/${questionId}/current`, { method: "GET" }, token),

  submitAnswer: (payload: SubmitAnswerRequest, token: string) =>
    request<SubmitAnswerResponse>(
      "/submissions/submit",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token
    ),
};

export const sessionStorageKeys = {
  token: "cyberquest_token",
  user: "cyberquest_user",
} as const;
