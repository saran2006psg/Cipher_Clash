import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  Cpu,
  LogOut,
  RefreshCcw,
  Send,
  Shield,
  Terminal as TerminalIcon,
  Volume2,
  VolumeX,
} from "lucide-react";
import MatrixRain from "./components/MatrixRain";
import Terminal from "./components/Terminal";
import AuthPanel from "./components/AuthPanel";
import {
  CurrentQuestionResponse,
  QuestionsForRoundResponse,
  RoundQuestionSummary,
  SessionState,
} from "./types";
import { api, ApiError, sessionStorageKeys } from "./services/api";

function isQuestionCompleted(response: CurrentQuestionResponse | null): response is Extract<CurrentQuestionResponse, { question_completed: true }> {
  return Boolean(response && "question_completed" in response && response.question_completed);
}

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return "Unexpected error. Please retry.";
}

export default function App() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isMuted, setIsMuted] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    "SYSTEM_INIT: SUCCESS",
    "AWAITING_AUTHENTICATION...",
  ]);

  const [bootLoading, setBootLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [isLoadingRound, setIsLoadingRound] = useState(false);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [authError, setAuthError] = useState<string | null>(null);
  const [appError, setAppError] = useState<string | null>(null);
  const [maintenanceMessage, setMaintenanceMessage] = useState<string | null>(null);

  const [session, setSession] = useState<SessionState | null>(null);
  const [roundData, setRoundData] = useState<QuestionsForRoundResponse | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<RoundQuestionSummary | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<CurrentQuestionResponse | null>(null);
  const [answer, setAnswer] = useState("");

  const [completedQuestionScores, setCompletedQuestionScores] = useState<Record<string, number>>({});

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const addLog = useCallback((message: string) => {
    setLogs((prev) => [...prev, message]);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(sessionStorageKeys.token);
    localStorage.removeItem(sessionStorageKeys.user);
    setSession(null);
    setRoundData(null);
    setSelectedQuestion(null);
    setCurrentQuestion(null);
    setAnswer("");
    setCompletedQuestionScores({});
  }, []);

  const handleApiFailure = useCallback(
    (error: unknown, fallbackLog: string) => {
      if (error instanceof ApiError && error.status === 401) {
        addLog("SESSION_INVALID: REAUTH_REQUIRED");
        setAppError("Session expired or invalid token. Please login again.");
        clearSession();
        return;
      }

      if (error instanceof ApiError && error.isMaintenance) {
        setMaintenanceMessage(error.message || "Backend is in maintenance mode. Please retry.");
        addLog("BACKEND_MAINTENANCE_MODE");
        return;
      }

      const message = toErrorMessage(error);
      setAppError(message);
      addLog(`${fallbackLog}: ${message}`);
    },
    [addLog, clearSession]
  );

  const loadRoundQuestions = useCallback(
    async (token: string) => {
      setIsLoadingRound(true);
      setAppError(null);
      setMaintenanceMessage(null);

      try {
        const payload = await api.getRoundQuestions(token);
        setRoundData(payload);
        addLog(`ROUND_SYNC: ROUND_${payload.current_round} / REMAINING_${payload.questions_remaining}`);

        setSelectedQuestion((previous) => {
          if (!previous) {
            return null;
          }

          const found = payload.questions.find((question) => question.question_id === previous.question_id);
          return found || null;
        });
      } catch (error) {
        handleApiFailure(error, "ROUND_FETCH_FAILED");
      } finally {
        setIsLoadingRound(false);
      }
    },
    [addLog, handleApiFailure]
  );

  const loadCurrentQuestion = useCallback(
    async (questionId: string, token: string) => {
      setIsLoadingQuestion(true);
      setAppError(null);
      setMaintenanceMessage(null);

      try {
        const payload = await api.getCurrentQuestion(questionId, token);
        setCurrentQuestion(payload);
        if (isQuestionCompleted(payload)) {
          addLog(`QUESTION_READY: ${payload.title} already complete`);
        } else {
          addLog(`QUESTION_READY: STEP_${payload.current_step}/${payload.total_steps}`);
        }
      } catch (error) {
        handleApiFailure(error, "QUESTION_FETCH_FAILED");
      } finally {
        setIsLoadingQuestion(false);
      }
    },
    [addLog, handleApiFailure]
  );

  const persistSession = useCallback((nextSession: SessionState) => {
    localStorage.setItem(sessionStorageKeys.token, nextSession.token);
    localStorage.setItem(sessionStorageKeys.user, JSON.stringify(nextSession.user));
    setSession(nextSession);
  }, []);

  const handleLogin = useCallback(
    async (payload: { email: string; password: string }) => {
      setAuthLoading(true);
      setAuthError(null);
      setMaintenanceMessage(null);

      try {
        const response = await api.login(payload);
        persistSession({ token: response.token, user: response.user });
        addLog(`AUTH_SUCCESS: ${response.user.username}`);
      } catch (error) {
        if (error instanceof ApiError && error.isMaintenance) {
          setMaintenanceMessage(error.message);
        }
        setAuthError(toErrorMessage(error));
        addLog(`AUTH_FAILED: ${toErrorMessage(error)}`);
      } finally {
        setAuthLoading(false);
      }
    },
    [addLog, persistSession]
  );

  const handleSignup = useCallback(
    async (payload: { username: string; email: string; password: string }) => {
      setAuthLoading(true);
      setAuthError(null);
      setMaintenanceMessage(null);

      try {
        const response = await api.signup(payload);
        persistSession({ token: response.token, user: response.user });
        addLog(`SIGNUP_SUCCESS: ${response.user.username}`);
      } catch (error) {
        if (error instanceof ApiError && error.isMaintenance) {
          setMaintenanceMessage(error.message);
        }
        setAuthError(toErrorMessage(error));
        addLog(`SIGNUP_FAILED: ${toErrorMessage(error)}`);
      } finally {
        setAuthLoading(false);
      }
    },
    [addLog, persistSession]
  );

  const handleLogout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Server logout is best-effort; local cleanup still proceeds.
    }

    addLog("LOGOUT_SUCCESS");
    clearSession();
  }, [addLog, clearSession]);

  const selectQuestion = useCallback(
    async (question: RoundQuestionSummary) => {
      if (!session) {
        return;
      }

      setSelectedQuestion(question);
      setCurrentQuestion(null);
      setAnswer("");
      addLog(`QUESTION_SELECTED: ${question.title}`);
      await loadCurrentQuestion(question.question_id, session.token);
    },
    [addLog, loadCurrentQuestion, session]
  );

  const submitCurrentAnswer = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      if (!session || !selectedQuestion) {
        return;
      }

      const trimmedAnswer = answer.trim();
      if (!trimmedAnswer) {
        setAppError("Please enter an answer before submitting.");
        return;
      }

      setIsSubmitting(true);
      setAppError(null);
      setMaintenanceMessage(null);

      try {
        const result = await api.submitAnswer(
          {
            questionId: selectedQuestion.question_id,
            answer: trimmedAnswer,
          },
          session.token
        );

        addLog(`SUBMIT_RESULT: ${result.message}`);

        if (!result.correct) {
          setAppError(result.message);
          return;
        }

        if (result.question_completed) {
          setCompletedQuestionScores((previous) => ({
            ...previous,
            [selectedQuestion.question_id]: selectedQuestion.total_points,
          }));
          setCurrentQuestion({
            message: "Question completed",
            question_completed: true,
            title: selectedQuestion.title,
          });
          setAnswer("");
          await loadRoundQuestions(session.token);
          return;
        }

        setAnswer("");
        await loadCurrentQuestion(selectedQuestion.question_id, session.token);
      } catch (error) {
        handleApiFailure(error, "SUBMISSION_FAILED");
      } finally {
        setIsSubmitting(false);
      }
    },
    [answer, handleApiFailure, loadCurrentQuestion, loadRoundQuestions, selectedQuestion, session, addLog]
  );

  const retryActiveRequest = useCallback(async () => {
    setMaintenanceMessage(null);

    if (!session) {
      return;
    }

    if (selectedQuestion) {
      await loadCurrentQuestion(selectedQuestion.question_id, session.token);
      return;
    }

    await loadRoundQuestions(session.token);
  }, [loadCurrentQuestion, loadRoundQuestions, selectedQuestion, session]);

  useEffect(() => {
    const token = localStorage.getItem(sessionStorageKeys.token);
    const user = localStorage.getItem(sessionStorageKeys.user);

    if (!token || !user) {
      setBootLoading(false);
      return;
    }

    try {
      const parsedUser = JSON.parse(user) as SessionState["user"];
      setSession({ token, user: parsedUser });
      addLog(`SESSION_RESTORED: ${parsedUser.username}`);
    } catch {
      clearSession();
    } finally {
      setBootLoading(false);
    }
  }, [addLog, clearSession]);

  useEffect(() => {
    if (!session) {
      return;
    }

    loadRoundQuestions(session.token);
  }, [session, loadRoundQuestions]);

  const totalScore = useMemo(() => {
    return Object.entries(completedQuestionScores).reduce<number>((sum, [, value]) => sum + Number(value), 0);
  }, [completedQuestionScores]);

  const activeQuestion = useMemo(() => {
    if (!roundData || !selectedQuestion) {
      return null;
    }

    return roundData.questions.find((item) => item.question_id === selectedQuestion.question_id) || selectedQuestion;
  }, [roundData, selectedQuestion]);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#00ff9f] selection:text-black relative overflow-hidden flex flex-col">
      <MatrixRain />
      <div className="fixed inset-0 cyber-grid opacity-20 pointer-events-none"></div>
      <div className="scanline pointer-events-none"></div>

      <header className="relative z-20 border-b border-[#00ff9f]/20 bg-black/50 backdrop-blur-md px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-[#00ff9f] p-1.5 rounded-sm shadow-[0_0_15px_rgba(0,255,159,0.3)]">
            <Shield size={20} className="text-black" />
          </div>
          <div>
            <h1 className="text-lg font-mono font-bold tracking-tighter uppercase leading-none">CyberQuest</h1>
            <span className="text-[10px] font-mono text-[#00ff9f]/60 uppercase tracking-widest">Live_API_Mode</span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 font-mono text-[10px] text-[#00ff9f]/60 uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <Activity size={14} className="animate-pulse text-[#00ff9f]" />
            <span>Status: {maintenanceMessage ? "Maintenance" : "Operational"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Cpu size={14} className="text-[#00ff9f]" />
            <span>Uptime: {currentTime.toLocaleTimeString()}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsMuted((previous) => !previous)}
            className="text-[#00ff9f]/60 hover:text-[#00ff9f] transition-colors"
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          {session && (
            <button
              onClick={handleLogout}
              className="text-xs font-mono border border-[#00ff9f]/30 px-3 py-1 text-[#00ff9f] hover:bg-[#00ff9f]/15"
            >
              <span className="inline-flex items-center gap-1">
                <LogOut size={12} />
                LOGOUT
              </span>
            </button>
          )}
          <div className="text-right">
            <div className="text-[10px] font-mono text-[#00ff9f]/60 uppercase">Total_Score</div>
            <div className="text-xl font-mono font-bold text-[#00ff9f]">{totalScore}</div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row relative z-10 overflow-hidden">
        <aside className="w-full md:w-72 border-r border-[#00ff9f]/20 bg-black/40 backdrop-blur-sm p-4 hidden md:flex flex-col gap-4">
          <div className="border border-[#00ff9f]/20 rounded p-3 bg-black/40">
            <div className="text-[10px] font-mono text-[#00ff9f]/60 uppercase mb-2">Agent</div>
            <div className="text-sm font-mono text-[#00ff9f]">{session?.user.username || "UNAUTHENTICATED"}</div>
            <div className="text-[10px] font-mono text-gray-500 mt-1">{session?.user.email || "Login required"}</div>
          </div>

          {roundData && (
            <div className="border border-[#00ff9f]/20 rounded p-3 bg-black/40">
              <div className="text-[10px] font-mono text-[#00ff9f]/60 uppercase mb-2">Round Status</div>
              <div className="text-sm font-mono text-[#00ff9f]">Current Round: {roundData.current_round}</div>
              <div className="text-xs font-mono text-gray-400 mt-1">
                Questions Remaining: {roundData.questions_remaining}
              </div>
            </div>
          )}

          <div className="mt-auto flex-1 flex flex-col min-h-0">
            <Terminal logs={logs} />
          </div>
        </aside>

        <main className="flex-1 p-6 overflow-y-auto flex items-center justify-center">
          <AnimatePresence mode="wait">
            {bootLoading && (
              <motion.div key="boot-loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p className="font-mono text-[#00ff9f] uppercase tracking-widest">Restoring session...</p>
              </motion.div>
            )}

            {!bootLoading && !session && (
              <motion.div
                key="auth"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-4xl grid md:grid-cols-[1.2fr_1fr] gap-8 items-center"
              >
                <div className="space-y-4">
                  <h2 className="text-5xl font-mono font-bold uppercase tracking-tight">Authenticate To Continue</h2>
                  <p className="text-sm font-mono text-gray-400 leading-relaxed">
                    Enter secure credentials to access live cyber challenge data from backend APIs.
                    Authentication is required for question retrieval and answer submission.
                  </p>
                </div>
                <AuthPanel
                  isLoading={authLoading}
                  error={authError}
                  onLogin={handleLogin}
                  onSignup={handleSignup}
                />
              </motion.div>
            )}

            {!bootLoading && session && (
              <motion.div
                key="live-challenge"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-6xl space-y-6"
              >
                {maintenanceMessage && (
                  <div className="border border-amber-400/40 bg-amber-500/10 p-4 rounded">
                    <p className="font-mono text-sm text-amber-300 uppercase">Maintenance Mode Detected</p>
                    <p className="font-mono text-xs text-amber-100 mt-1">{maintenanceMessage}</p>
                    <button
                      onClick={retryActiveRequest}
                      className="mt-3 px-3 py-2 border border-amber-300/40 text-amber-200 hover:bg-amber-500/10 text-xs font-mono"
                    >
                      Retry Request
                    </button>
                  </div>
                )}

                {appError && (
                  <div className="border border-red-500/30 bg-red-500/10 p-3 rounded text-sm font-mono text-red-300">
                    {appError}
                  </div>
                )}

                <section className="grid lg:grid-cols-[1.2fr_1fr] gap-6">
                  <div className="border border-[#00ff9f]/20 rounded-lg p-5 bg-black/50 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono text-lg uppercase tracking-wide text-[#00ff9f]">Available Questions</h3>
                      <button
                        onClick={() => session && loadRoundQuestions(session.token)}
                        disabled={isLoadingRound}
                        className="text-xs font-mono text-[#00ff9f]/80 hover:text-[#00ff9f] inline-flex items-center gap-1"
                      >
                        <RefreshCcw size={12} className={isLoadingRound ? "animate-spin" : ""} />
                        Refresh
                      </button>
                    </div>

                    {isLoadingRound && <p className="font-mono text-xs text-gray-400">Loading round questions...</p>}

                    {!isLoadingRound && roundData && roundData.questions.length === 0 && (
                      <p className="font-mono text-xs text-gray-300">
                        No active questions in round {roundData.current_round}. Continue refreshing to sync latest progression.
                      </p>
                    )}

                    <div className="space-y-3">
                      {roundData?.questions.map((question) => {
                        const isSelected = selectedQuestion?.question_id === question.question_id;
                        const isCompleted = Boolean(completedQuestionScores[question.question_id]);

                        return (
                          <button
                            key={question.question_id}
                            onClick={() => selectQuestion(question)}
                            className={`w-full text-left p-3 border rounded transition-all ${
                              isSelected
                                ? "border-[#00ff9f] bg-[#00ff9f]/10"
                                : "border-[#00ff9f]/20 bg-black/30 hover:border-[#00ff9f]/40"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-sm text-[#00ff9f]">{question.title}</span>
                              <span className="font-mono text-[10px] text-[#00ff9f]/70">PTS {question.total_points}</span>
                            </div>
                            <div className="mt-1 font-mono text-[11px] text-gray-400">
                              ROUND {question.round} • STEPS {question.sub_question_count}
                            </div>
                            {isCompleted && (
                              <div className="mt-2 text-[10px] font-mono text-emerald-300 uppercase tracking-widest">
                                Completed
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border border-[#00ff9f]/20 rounded-lg p-5 bg-black/50 space-y-4">
                    <h3 className="font-mono text-lg uppercase tracking-wide text-[#00ff9f] inline-flex items-center gap-2">
                      <TerminalIcon size={18} />
                      Question Terminal
                    </h3>

                    {!selectedQuestion && (
                      <p className="font-mono text-xs text-gray-400">
                        Select a question from the left panel to initialize current-step progress.
                      </p>
                    )}

                    {selectedQuestion && isLoadingQuestion && (
                      <p className="font-mono text-xs text-gray-400">Loading active step...</p>
                    )}

                    {selectedQuestion && !isLoadingQuestion && currentQuestion && isQuestionCompleted(currentQuestion) && (
                      <div className="space-y-3">
                        <div className="border border-emerald-400/30 bg-emerald-500/10 p-3 rounded">
                          <p className="font-mono text-sm text-emerald-300 uppercase">{currentQuestion.title}</p>
                          <p className="font-mono text-xs text-emerald-200 mt-1">{currentQuestion.message}</p>
                        </div>
                      </div>
                    )}

                    {selectedQuestion &&
                      !isLoadingQuestion &&
                      currentQuestion &&
                      !isQuestionCompleted(currentQuestion) && (
                        <div className="space-y-4">
                          <div className="border border-[#00ff9f]/20 rounded p-3 bg-black/40">
                            <p className="font-mono text-sm text-[#00ff9f]">{selectedQuestion.title}</p>
                            <p className="font-mono text-xs text-gray-300 mt-2 leading-relaxed">
                              {currentQuestion.sub_question}
                            </p>
                            <p className="font-mono text-[10px] text-[#00ff9f]/70 mt-3 uppercase tracking-widest">
                              Step {currentQuestion.current_step} of {currentQuestion.total_steps}
                            </p>
                          </div>

                          <form onSubmit={submitCurrentAnswer} className="space-y-3">
                            <textarea
                              value={answer}
                              onChange={(event) => setAnswer(event.target.value)}
                              placeholder="Enter your answer..."
                              className="w-full min-h-28 bg-black border border-[#00ff9f]/30 p-3 font-mono text-sm text-[#00ff9f] placeholder:text-[#00ff9f]/30 focus:outline-none focus:border-[#00ff9f]"
                              disabled={isSubmitting}
                            />
                            <button
                              type="submit"
                              disabled={isSubmitting}
                              className="w-full bg-[#00ff9f]/10 border border-[#00ff9f] text-[#00ff9f] py-3 font-mono text-sm uppercase tracking-wider hover:bg-[#00ff9f] hover:text-black transition-all disabled:opacity-60 inline-flex items-center justify-center gap-2"
                            >
                              <Send size={14} />
                              {isSubmitting ? "Submitting..." : "Submit Answer"}
                            </button>
                          </form>
                        </div>
                      )}

                    {activeQuestion && (
                      <p className="font-mono text-[10px] text-[#00ff9f]/60 uppercase tracking-widest">
                        Active Question ID: {activeQuestion.question_id}
                      </p>
                    )}
                  </div>
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <footer className="relative z-20 border-t border-[#00ff41]/10 bg-black/50 backdrop-blur-md px-6 py-2 flex justify-between items-center pointer-events-none">
        <div className="flex gap-4 items-center">
          <div className="text-[8px] font-mono text-[#00ff41]/40 uppercase tracking-tighter">
            API Base: {import.meta.env.VITE_API_BASE_URL || "https://cybersec-event-backend.onrender.com/api"}
          </div>
        </div>
        <div className="text-[8px] font-mono text-[#00ff41]/40 uppercase text-right">
          © 2026 CyberQuest Challenge // User Flow Integrated
        </div>
      </footer>
    </div>
  );
}
