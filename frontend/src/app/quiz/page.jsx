"use client";

import { useState, useEffect } from "react";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import quizService from "@/services/quizService";
import attemptService from "@/services/attemptService";

export default function QuizPage() {
  // Protect route
  const { user, loading: authLoading } = useProtectedRoute();

  // State variables
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Quiz execution state
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [attemptId, setAttemptId] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { questionId: "A" | "B" | "C" | "D" }
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timer, setTimer] = useState(300); // 5 minutes (in seconds)
  const [timerInterval, setTimerInterval] = useState(null);

  // Result state
  const [result, setResult] = useState(null);

  // Fetch quizzes
  const fetchQuizzes = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await quizService.getAllQuizzes();
      setQuizzes(data || []);
    } catch (err) {
      console.error("Failed to load quizzes:", err);
      setError("Failed to fetch quizzes from backend. Ensure API is running at http://localhost:5200.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchQuizzes();
    }
  }, [user]);

  // 10-second question timer effect
  useEffect(() => {
    if (!activeQuiz || questions.length === 0) return;

    setTimer(10);

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentIdx, activeQuiz, questions.length]);

  // Handle timer reaching 0 (Timeout advancement)
  useEffect(() => {
    if (timer === 0 && activeQuiz && questions.length > 0) {
      if (currentIdx < questions.length - 1) {
        setCurrentIdx((prev) => prev + 1);
      } else {
        handleAutoSubmit(attemptId);
      }
    }
  }, [timer, activeQuiz, questions.length, currentIdx, attemptId]);

  // Seeding support for testing
  const handleSeedSampleQuiz = async () => {
    setLoading(true);
    setError("");
    try {
      // 1. Create Quiz
      await quizService.createQuiz({
        title: "Web Integration Masterclass",
        description: "Test your skills on Next.js, CORS, and ASP.NET Core JWT integration.",
      });

      // Fetch quizzes to get the ID of the created quiz
      const updatedList = await quizService.getAllQuizzes();
      const newQuiz = updatedList.find(q => q.title === "Web Integration Masterclass");
      
      if (newQuiz) {
        // 2. Add Questions
        await quizService.addQuestion({
          quizId: newQuiz.id,
          questionText: "What does CORS stand for?",
          optionA: "Cross-Origin Resource Sharing",
          optionB: "Creative Office Resource Standard",
          optionC: "Centralized Origin Routing System",
          optionD: "Computer Operating Registry System",
          correctAnswer: "A",
        });

        await quizService.addQuestion({
          quizId: newQuiz.id,
          questionText: "Which header is commonly used to send JWT tokens?",
          optionA: "Accept-Encoding",
          optionB: "User-Agent",
          optionC: "Authorization",
          optionD: "Content-Type",
          correctAnswer: "C",
        });

        await quizService.addQuestion({
          quizId: newQuiz.id,
          questionText: "Where is it recommended to store JWT tokens in client components?",
          optionA: "In the URL parameters",
          optionB: "In localStorage or sessionStorage",
          optionC: "In local plain-text files",
          optionD: "In public folder assets",
          correctAnswer: "B",
        });
      }

      await fetchQuizzes();
    } catch (err) {
      console.error("Failed to seed quiz:", err);
      setError("Failed to create sample quiz. Double check backend permissions or connection.");
    } finally {
      setLoading(false);
    }
  };

  // Start Quiz Attempt
  const handleStartQuiz = async (quiz) => {
    setLoading(true);
    setError("");
    try {
      // 1. Start attempt on backend
      const newAttemptId = await attemptService.startQuiz(quiz.id);
      
      // 2. Fetch quiz questions
      const questionList = await quizService.getQuestionsByQuizId(quiz.id);

      if (!questionList || questionList.length === 0) {
        throw new Error("This quiz has no questions yet.");
      }

      setAttemptId(newAttemptId);
      setActiveQuiz(quiz);
      setQuestions(questionList);
      setCurrentIdx(0);
      setSelectedAnswers({});
      setResult(null);
      setTimer(10);
    } catch (err) {
      console.error("Failed to start quiz:", err);
      setError(err.response?.data?.message || err.message || "Failed to start quiz attempt. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // Select option handler
  const handleSelectOption = async (questionId, optionLetter) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionLetter,
    }));

    try {
      // Proactively save answer in backend
      await attemptService.saveAnswer({
        attemptId,
        questionId,
        selectedAnswer: optionLetter,
      });
    } catch (err) {
      console.error("Failed to save answer dynamically:", err);
    }
  };

  // Submit handler
  const handleSubmitQuiz = async () => {
    if (timerInterval) clearInterval(timerInterval);
    setIsSubmitting(true);
    setError("");
    try {
      // 1. Submit attempt on backend
      await attemptService.submitQuiz(attemptId);

      // 2. Fetch results
      const finalResult = await attemptService.getQuizResult(attemptId);
      setResult(finalResult);
      
      // Reset quiz state
      setActiveQuiz(null);
      setQuestions([]);
    } catch (err) {
      console.error("Failed to submit quiz:", err);
      setError("Failed to submit quiz. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Auto submit on timer run-out
  const handleAutoSubmit = async (activeAttemptId) => {
    setIsSubmitting(true);
    try {
      await attemptService.submitQuiz(activeAttemptId);
      const finalResult = await attemptService.getQuizResult(activeAttemptId);
      setResult(finalResult);
      setActiveQuiz(null);
      setQuestions([]);
    } catch (err) {
      console.error("Auto-submit failed:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cancel/Exit quiz
  const handleExitQuiz = () => {
    if (timerInterval) clearInterval(timerInterval);
    setActiveQuiz(null);
    setQuestions([]);
    setAttemptId(null);
  };

  // Format timer text
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs.toString().padStart(2, "0")}`;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 font-medium animate-pulse text-lg">Verifying auth session...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50 text-gray-800">
      <div className="max-w-4xl mx-auto">
        {/* Error notification */}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 mb-6 flex justify-between items-center shadow-sm">
            <span>{error}</span>
            <button onClick={() => setError("")} className="font-bold hover:opacity-75">✕</button>
          </div>
        )}        {/* 1. QUIZ SELECTOR SCREEN */}
        {!activeQuiz && !result && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900">Available Quizzes</h1>
                <p className="text-gray-550 mt-1">Select a quiz below to test your expertise.</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={fetchQuizzes}
                  className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg font-medium shadow-sm transition cursor-pointer"
                >
                  Refresh
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center p-20 bg-white rounded-2xl border border-gray-100 shadow">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-550 mt-4 font-medium">Loading quizzes...</p>
              </div>
            ) : quizzes.length === 0 ? (
              <div className="text-center p-16 bg-white rounded-2xl border border-gray-100 shadow max-w-xl mx-auto">
                <h3 className="text-xl font-bold text-gray-800 mb-2">No quizzes available</h3>
                <p className="text-gray-550 mb-6">No quizzes are currently available in the system. Please check back later or contact your teacher.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {quizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      {quiz.isActive ? (
                        <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                          Active
                        </span>
                      ) : (
                        <span className="bg-red-50 text-red-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                          Stopped
                        </span>
                      )}
                      <h2 className="text-xl font-bold text-gray-900 mt-3 mb-2">{quiz.title}</h2>
                      <p className="text-gray-550 text-sm line-clamp-3 mb-6">{quiz.description || "No description provided."}</p>
                    </div>
                    {quiz.isActive ? (
                      <button
                        onClick={() => handleStartQuiz(quiz)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold shadow-sm transition hover:shadow cursor-pointer text-center"
                      >
                        Start Attempt
                      </button>
                    ) : (
                      <button
                        disabled
                        className="w-full bg-gray-100 text-gray-400 py-3 rounded-xl font-bold text-center cursor-not-allowed border border-gray-200"
                      >
                        Access Restricted
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2. QUIZ TAKE SCREEN */}
        {activeQuiz && questions.length > 0 && (
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-lg">
            {/* Header info */}
            <div className="flex flex-wrap justify-between items-center border-b border-gray-100 pb-5 mb-6 gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{activeQuiz.title}</h1>
                <p className="text-sm text-gray-400 mt-0.5">Attempt ID: {attemptId}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-red-50 text-red-600 font-mono font-bold px-4 py-2 rounded-xl border border-red-100">
                  Timer: {formatTime(timer)}
                </div>
                <button
                  onClick={handleExitQuiz}
                  className="text-gray-400 hover:text-gray-600 font-semibold text-sm transition cursor-pointer"
                >
                  Abandon
                </button>
              </div>
            </div>

            {/* Slider progress */}
            <div className="flex justify-between items-center mb-6">
              <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <div className="w-48 bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-600 h-full transition-all duration-300"
                  style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Question Text */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900">
                {questions[currentIdx]?.questionText}
              </h2>
            </div>

            {/* Options List */}
            <div className="space-y-4">
              {[
                { letter: "A", text: questions[currentIdx]?.optionA },
                { letter: "B", text: questions[currentIdx]?.optionB },
                { letter: "C", text: questions[currentIdx]?.optionC },
                { letter: "D", text: questions[currentIdx]?.optionD },
              ].map((opt) => {
                if (!opt.text) return null;
                const isSelected = selectedAnswers[questions[currentIdx]?.id] === opt.letter;
                return (
                  <button
                    key={opt.letter}
                    onClick={() => handleSelectOption(questions[currentIdx]?.id, opt.letter)}
                    className={`w-full text-left border p-4.5 rounded-xl transition cursor-pointer flex items-center gap-4 ${
                      isSelected
                        ? "border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50/50"
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm border transition ${
                        isSelected
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-gray-100 text-gray-600 border-gray-200"
                      }`}
                    >
                      {opt.letter}
                    </span>
                    <span className="text-gray-700 font-medium">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Navigation buttons */}
            <div className="flex justify-between items-center mt-10 border-t border-gray-100 pt-6">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((p) => p - 1)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:opacity-40 disabled:hover:bg-gray-100 px-6 py-3 rounded-xl font-semibold transition cursor-pointer"
              >
                Previous
              </button>

              {currentIdx === questions.length - 1 ? (
                <button
                  disabled={isSubmitting}
                  onClick={handleSubmitQuiz}
                  className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold shadow-md transition hover:shadow cursor-pointer"
                >
                  {isSubmitting ? "Submitting..." : "Submit Quiz"}
                </button>
              ) : (
                <button
                  onClick={() => setCurrentIdx((p) => p + 1)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold shadow-sm transition cursor-pointer"
                >
                  Next Question
                </button>
              )}
            </div>
          </div>
        )}

        {/* 3. RESULT VIEW SCREEN */}
        {result && (
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xl text-center max-w-xl mx-auto">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-100">
              <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Quiz Completed!</h1>
            <p className="text-gray-500 text-sm mb-6">Your answers have been graded by ASP.NET Core backend.</p>

            <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 mb-8 grid grid-cols-2 gap-4">
              <div className="border-r border-gray-200/60">
                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block">Raw Score</span>
                <span className="text-3xl font-extrabold text-gray-800 mt-1 block">{result.score} pts</span>
              </div>
              <div>
                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block">Completion</span>
                <span className="text-sm font-semibold text-gray-700 mt-2 block">
                  {result.completedAt ? new Date(result.completedAt).toLocaleTimeString() : "Just now"}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setResult(null);
                fetchQuizzes();
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-bold shadow-md hover:shadow-lg transition cursor-pointer w-full"
            >
              Back to Quizzes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}