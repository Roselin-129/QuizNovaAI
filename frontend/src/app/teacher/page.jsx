"use client";

import { useState, useEffect } from "react";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import quizService from "@/services/quizService";
import attemptService from "@/services/attemptService";
import { Upload, FileText, CheckCircle, AlertCircle, Plus, Trash2, Edit3, RefreshCw, Layers, ClipboardList, CheckSquare, Sparkles, HelpCircle } from "lucide-react";

export default function TeacherDashboard() {
  const { user, loading: authLoading } = useProtectedRoute();

  // Tab management
  const [activeTab, setActiveTab] = useState("overview");

  // Shared state
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  // Create Quiz Form state
  const [quizTitle, setQuizTitle] = useState("");
  const [quizDesc, setQuizDesc] = useState("");
  const [creatingQuiz, setCreatingQuiz] = useState(false);

  // Manual Add Question Form state
  const [selectedQuizId, setSelectedQuizId] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctOpt, setCorrectOpt] = useState("A");
  const [addingQuestion, setAddingQuestion] = useState(false);

  // Import/Generation Mode Selection
  // Modes: "generate" (AI MCQ generation from notes), "parse" (Structured file imports)
  const [importMode, setImportMode] = useState("generate");

  // AI Generator inputs
  const [genTitle, setGenTitle] = useState("");
  const [genDesc, setGenDesc] = useState("");
  const [genCount, setGenCount] = useState(5);

  // File Upload State
  const [uploadFile, setUploadFile] = useState(null);
  const [processingFile, setProcessingFile] = useState(false);
  const [parsedQuestions, setParsedQuestions] = useState([]);
  
  // Structured Parser Target Quiz
  const [selectedImportQuizId, setSelectedImportQuizId] = useState("");
  
  const [importingQuestions, setImportingQuestions] = useState(false);
  const [showFormatGuide, setShowFormatGuide] = useState(false);
  const [postingQuiz, setPostingQuiz] = useState(false);
  const [selectedReportQuizId, setSelectedReportQuizId] = useState(null);
  const [reportQuestions, setReportQuestions] = useState([]);
  const [loadingReport, setLoadingReport] = useState(false);

  const loadDashboardData = async () => {
    setLoading(true);
    setActionError("");
    try {
      const quizList = await quizService.getAllQuizzes();
      setQuizzes(quizList || []);
      
      const attemptList = await attemptService.getAllAttempts();
      setAttempts(attemptList || []);
    } catch (err) {
      console.error("Teacher dashboard data load failed:", err);
      setActionError("Failed to fetch dashboard reports from backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  useEffect(() => {
    if (user && user.role !== "teacher" && user.role !== "admin") {
      setActionError("Access Denied: You do not possess teacher permissions.");
    }
  }, [user]);

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    if (!quizTitle) {
      setActionError("Quiz title is required.");
      return;
    }

    setActionError("");
    setActionSuccess("");
    setCreatingQuiz(true);

    try {
      await quizService.createQuiz({
        title: quizTitle,
        description: quizDesc,
      });
      setActionSuccess("Quiz created successfully.");
      setQuizTitle("");
      setQuizDesc("");
      loadDashboardData();
    } catch (err) {
      console.error("Quiz creation failed:", err);
      setActionError(err.response?.data?.message || "Failed to create quiz.");
    } finally {
      setCreatingQuiz(false);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!selectedQuizId || !questionText || !optA || !optB || !optC || !optD) {
      setActionError("Please select a quiz and fill out the question and all options.");
      return;
    }

    setActionError("");
    setActionSuccess("");
    setAddingQuestion(true);

    try {
      await quizService.addQuestion({
        quizId: parseInt(selectedQuizId),
        questionText,
        optionA: optA,
        optionB: optB,
        optionC: optC,
        optionD: optD,
        correctAnswer: correctOpt,
      });

      setActionSuccess("Question added successfully!");
      setQuestionText("");
      setOptA("");
      setOptB("");
      setOptC("");
      setOptD("");
      setCorrectOpt("A");
    } catch (err) {
      console.error("Question addition failed:", err);
      setActionError(err.response?.data?.message || "Failed to add question.");
    } finally {
      setAddingQuestion(false);
    }
  };

  // Handle file selection
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setUploadFile(e.target.files[0]);
      setActionError("");
      setActionSuccess("");
    }
  };

  // Handle Process File (either Generate or Parse)
  const handleProcessFile = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      setActionError("Please select a file to upload first.");
      return;
    }

    setActionError("");
    setActionSuccess("");
    setProcessingFile(true);

    try {
      if (importMode === "generate") {
        if (!genTitle) {
          setActionError("Quiz Title is required to generate questions.");
          setProcessingFile(false);
          return;
        }

        const result = await quizService.generateFromFile(uploadFile, genCount);
        if (result && result.questions && result.questions.length > 0) {
          setParsedQuestions(result.questions.map((q, idx) => ({ ...q, id: idx })));
          setActionSuccess(`Successfully generated ${result.questions.length} questions. You can review/edit them below and click "Post Quiz" to publish.`);
        } else {
          setActionError("Could not generate questions. Ensure your file has enough factual sentences.");
        }
      } else {
        // Structured parser
        const result = await quizService.parseQuestionsFile(uploadFile);
        if (result && result.length > 0) {
          setParsedQuestions(result.map((q, idx) => ({ ...q, id: idx })));
          setActionSuccess(`Successfully parsed ${result.length} questions. Review them below and choose a quiz to import.`);
        } else {
          setActionError("No valid questions found in the file.");
        }
      }
    } catch (err) {
      console.error("File processing error:", err);
      setActionError(err.response?.data || "Error processing file. Please verify parameters or file formatting.");
    } finally {
      setProcessingFile(false);
    }
  };

  // Post dynamically generated AI quiz to database
  const handlePostQuiz = async () => {
    if (!genTitle) {
      setActionError("Quiz Title is required to post the quiz.");
      return;
    }
    if (parsedQuestions.length === 0) {
      setActionError("No questions available to post.");
      return;
    }

    setActionError("");
    setActionSuccess("");
    setPostingQuiz(true);

    try {
      // 1. Create quiz (default is inactive so teacher can start it when ready)
      const quiz = await quizService.createQuiz({
        title: genTitle,
        description: genDesc,
      });

      // 2. Add questions in bulk
      const questionsToSave = parsedQuestions.map((q) => ({
        quizId: quiz.id,
        questionText: q.questionText,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        correctAnswer: q.correctAnswer,
      }));

      await quizService.addQuestionsBulk(questionsToSave);
      setActionSuccess(`Successfully posted quiz "${quiz.title}" with ${questionsToSave.length} questions!`);
      setParsedQuestions([]);
      setUploadFile(null);
      setGenTitle("");
      setGenDesc("");
      loadDashboardData();
    } catch (err) {
      console.error("Failed to post generated quiz:", err);
      setActionError(err.response?.data?.message || "Failed to post quiz.");
    } finally {
      setPostingQuiz(false);
    }
  };

  // Toggle quiz status (Start/Stop)
  const handleToggleQuizStatus = async (quizId) => {
    setActionError("");
    setActionSuccess("");
    try {
      const updatedQuiz = await quizService.toggleQuizStatus(quizId);
      setActionSuccess(`Quiz "${updatedQuiz.title}" has been ${updatedQuiz.isActive ? "started (Active)" : "stopped (Inactive)"}.`);
      loadDashboardData();
    } catch (err) {
      console.error("Failed to toggle quiz status:", err);
      setActionError("Failed to toggle quiz status. Please try again.");
    }
  };

  // Fetch questions and view report for a specific quiz
  const handleViewReport = async (quizId) => {
    setSelectedReportQuizId(quizId);
    setLoadingReport(true);
    setReportQuestions([]);
    try {
      const qList = await quizService.getQuestionsByQuizId(quizId);
      setReportQuestions(qList || []);
    } catch (err) {
      console.error("Failed to load quiz questions for report:", err);
      setActionError("Failed to fetch questions for report.");
    } finally {
      setLoadingReport(false);
    }
  };

  // Edit parsed question field inline
  const handleEditParsedQuestion = (id, field, value) => {
    setParsedQuestions(
      parsedQuestions.map((q) => (q.id === id ? { ...q, [field]: value } : q))
    );
  };

  // Delete parsed question before importing
  const handleDeleteParsedQuestion = (id) => {
    setParsedQuestions(parsedQuestions.filter((q) => q.id !== id));
  };

  // Commit bulk questions to backend (For structured parser mode only)
  const handleImportQuestions = async () => {
    if (!selectedImportQuizId) {
      setActionError("Please select a target quiz to import questions into.");
      return;
    }
    if (parsedQuestions.length === 0) {
      setActionError("No questions available to import.");
      return;
    }

    setActionError("");
    setActionSuccess("");
    setImportingQuestions(true);

    const questionsToSave = parsedQuestions.map((q) => ({
      quizId: parseInt(selectedImportQuizId),
      questionText: q.questionText,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctAnswer: q.correctAnswer,
    }));

    try {
      await quizService.addQuestionsBulk(questionsToSave);
      setActionSuccess(`Successfully imported ${questionsToSave.length} questions into the quiz!`);
      setParsedQuestions([]);
      setUploadFile(null);
    } catch (err) {
      console.error("Bulk import failed:", err);
      setActionError(err.response?.data?.message || "Failed to import questions. Please try again.");
    } finally {
      setImportingQuestions(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 font-medium animate-pulse">Verifying credentials...</p>
        </div>
      </div>
    );
  }

  if (user && user.role !== "teacher" && user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
        <div className="max-w-md bg-slate-900 border border-red-500/30 p-8 rounded-2xl shadow-2xl text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4 animate-bounce" />
          <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-slate-400 mb-6">You are logged in as a student. Only Teachers and Admins have access to this dashboard panel.</p>
        </div>
      </div>
    );
  }

  const totalAttempts = attempts.filter((a) => a.completedAt).length;
  const systemAverage = totalAttempts > 0 
    ? (attempts.filter((a) => a.completedAt).reduce((sum, a) => sum + a.score, 0) / totalAttempts).toFixed(1)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent tracking-tight">
              Teacher Control Center
            </h1>
            <p className="text-slate-400 mt-2 font-medium">Manage your educational curriculum, generate quizzes from notes, and track results.</p>
          </div>
          <button
            onClick={loadDashboardData}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-indigo-400 hover:text-indigo-300 border border-slate-700 px-5 py-2.5 rounded-xl font-semibold shadow-xl transition-all hover:scale-105 duration-250 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh Panel
          </button>
        </div>

        {/* Global Notifications */}
        {actionError && (
          <div className="bg-red-950/50 border border-red-500/30 text-red-300 p-4 rounded-xl mb-8 flex justify-between items-center shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span className="text-sm font-medium">{actionError}</span>
            </div>
            <button onClick={() => setActionError("")} className="text-red-400 hover:text-white font-bold p-1">✕</button>
          </div>
        )}
        {actionSuccess && (
          <div className="bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 p-4 rounded-xl mb-8 flex justify-between items-center shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="text-sm font-medium">{actionSuccess}</span>
            </div>
            <button onClick={() => setActionSuccess("")} className="text-emerald-400 hover:text-white font-bold p-1">✕</button>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
          {[
            { label: "Total Quizzes", val: quizzes.length, color: "from-indigo-650 to-indigo-900", icon: ClipboardList },
            { label: "Total Attempts", val: attempts.length, color: "from-violet-650 to-violet-900", icon: Layers },
            { label: "Completed Taken", val: totalAttempts, color: "from-emerald-650 to-emerald-900", icon: CheckSquare },
            { label: "Class Avg Score", val: `${systemAverage} pts`, color: "from-fuchsia-650 to-fuchsia-900", icon: CheckCircle },
          ].map((card, i) => (
            <div key={i} className={`bg-gradient-to-br ${card.color} p-6 rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden group hover:scale-[1.02] transition-all duration-300`}>
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                <card.icon className="w-20 h-20 text-white" />
              </div>
              <h3 className="text-xs font-bold text-slate-350 uppercase tracking-widest">{card.label}</h3>
              <p className="text-3xl font-black text-white mt-2 tracking-tight">{card.val}</p>
            </div>
          ))}
        </div>

        {/* Tab Controls */}
        <div className="flex bg-slate-900/60 p-1.5 rounded-xl border border-slate-800/80 mb-10 w-fit">
          <button
            onClick={() => setActiveTab("overview")}
            className={`py-2.5 px-6 font-bold rounded-lg transition-all duration-200 text-sm cursor-pointer ${
              activeTab === "overview"
                ? "bg-indigo-600 text-white shadow-lg"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Overview & Student Reports
          </button>
          <button
            onClick={() => setActiveTab("management")}
            className={`py-2.5 px-6 font-bold rounded-lg transition-all duration-200 text-sm cursor-pointer ${
              activeTab === "management"
                ? "bg-indigo-600 text-white shadow-lg"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Quiz & Question Creator
          </button>
        </div>

        {/* 1. OVERVIEW AND REPORTS TAB */}
        {activeTab === "overview" && (
          <div className="space-y-10">
            {/* Top Grid: Quizzes Status & Reports Panel */}
            <div className="grid lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Quiz Status Controls (7 Cols) */}
              <div className="lg:col-span-7 bg-slate-900/60 backdrop-blur-md p-6 md:p-8 rounded-2xl border border-slate-800/80 shadow-2xl">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-400" />
                  Quiz Status & Controls
                </h2>
                
                {loading ? (
                  <div className="flex justify-center py-12">
                    <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : quizzes.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl">
                    <p className="text-slate-500 font-medium">No quizzes created yet. Go to "Quiz & Question Creator" to build one.</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {quizzes.map((quiz) => (
                      <div key={quiz.id} className="bg-slate-950/50 border border-slate-850 p-5 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-700/60 transition-all">
                        <div className="flex-1">
                          <div className="flex items-center gap-2.5">
                            <h3 className="font-bold text-white text-base leading-tight">{quiz.title}</h3>
                            {quiz.isActive ? (
                              <span className="bg-emerald-950/65 text-emerald-450 border border-emerald-500/20 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                                Active
                              </span>
                            ) : (
                              <span className="bg-red-950/65 text-red-450 border border-red-500/20 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                                Stopped
                              </span>
                            )}
                          </div>
                          <p className="text-slate-400 text-xs mt-1.5 line-clamp-2">{quiz.description || "No description provided."}</p>
                          <span className="text-[10px] text-slate-500 block mt-2 font-mono">Quiz ID: {quiz.id}</span>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 w-full md:w-auto justify-end">
                          <button
                            onClick={() => handleToggleQuizStatus(quiz.id)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer ${
                              quiz.isActive
                                ? "bg-red-650/80 hover:bg-red-650 text-white border border-red-500/30"
                                : "bg-emerald-650/80 hover:bg-emerald-650 text-white border border-emerald-500/30"
                            }`}
                          >
                            {quiz.isActive ? "Stop Quiz" : "Start Quiz"}
                          </button>
                          <button
                            onClick={() => handleViewReport(quiz.id)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold border shadow-md transition-all cursor-pointer ${
                              selectedReportQuizId === quiz.id
                                ? "bg-indigo-600 border-indigo-500 text-white"
                                : "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800"
                            }`}
                          >
                            View Report
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Individual Quiz Report (5 Cols) */}
              <div className="lg:col-span-5 bg-slate-900/60 backdrop-blur-md p-6 md:p-8 rounded-2xl border border-slate-800/80 shadow-2xl min-h-[400px] flex flex-col">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-indigo-400" />
                  Individual Quiz Report
                </h2>

                {!selectedReportQuizId ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-850 rounded-xl my-auto">
                    <HelpCircle className="w-12 h-12 text-slate-600 mb-3 animate-pulse" />
                    <h3 className="text-sm font-bold text-slate-400">No Quiz Selected</h3>
                    <p className="text-slate-500 text-xs mt-1 max-w-[240px]">Select a quiz on the left panel to display its score breakdown and top 3 leaderboard ranks.</p>
                  </div>
                ) : loadingReport ? (
                  <div className="flex-1 flex flex-col items-center justify-center my-auto">
                    <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
                    <p className="text-slate-400 text-xs font-medium">Loading report metrics...</p>
                  </div>
                ) : (
                  <div className="space-y-6 flex-1 flex flex-col justify-between">
                    {/* Quiz Title Header */}
                    <div>
                      <h3 className="text-lg font-black text-indigo-400 leading-tight">
                        {quizzes.find(q => q.id === selectedReportQuizId)?.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 italic">
                        {quizzes.find(q => q.id === selectedReportQuizId)?.description || "No description provided."}
                      </p>
                    </div>

                    {/* Top 3 Leaderboard */}
                    <div className="space-y-3 bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                      <h4 className="text-xs font-black text-slate-350 uppercase tracking-widest flex items-center gap-1.5">
                        🏆 Top 3 Rank Leaderboard
                      </h4>
                      {attempts.filter(a => a.quizId === selectedReportQuizId && a.completedAt).length === 0 ? (
                        <p className="text-slate-500 text-xs py-2">No student has completed this quiz yet.</p>
                      ) : (
                        <div className="space-y-2.5 mt-2">
                          {[...attempts.filter(a => a.quizId === selectedReportQuizId && a.completedAt)]
                            .sort((a, b) => b.score - a.score)
                            .slice(0, 3)
                            .map((attempt, index) => {
                              const medals = ["🥇", "🥈", "🥉"];
                              return (
                                <div key={attempt.id} className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded-lg border border-slate-850">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm">{medals[index]}</span>
                                    <div>
                                      <div className="text-xs font-bold text-white leading-none">{attempt.userName}</div>
                                      <div className="text-[10px] text-slate-500 leading-none mt-1">{attempt.userEmail}</div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-xs font-black text-indigo-450">{attempt.score} / {reportQuestions.length || attempt.score} pts</span>
                                    <span className="text-[9px] block text-slate-450 mt-0.5">
                                      {reportQuestions.length ? `${((attempt.score / reportQuestions.length) * 100).toFixed(0)}%` : ""}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      )}
                    </div>

                    {/* SVG Pie Chart Section */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-black text-slate-350 uppercase tracking-widest">
                        📊 Grade Distribution Breakdown
                      </h4>
                      {(() => {
                        const quizAttempts = attempts.filter(a => a.quizId === selectedReportQuizId && a.completedAt);
                        const totalReportAttempts = quizAttempts.length;

                        if (totalReportAttempts === 0) {
                          return (
                            <div className="text-center py-8 bg-slate-950/40 border border-slate-850 rounded-xl">
                              <p className="text-slate-500 text-xs">No analytics data available. A student must complete this quiz first.</p>
                            </div>
                          );
                        }

                        let excellentCount = 0;
                        let passingCount = 0;
                        let improvementCount = 0;
                        const totalQuestions = reportQuestions.length || 5;

                        quizAttempts.forEach((attempt) => {
                          const pct = (attempt.score / totalQuestions) * 100;
                          if (pct >= 80) excellentCount++;
                          else if (pct >= 50) passingCount++;
                          else improvementCount++;
                        });

                        const excellentPct = ((excellentCount / totalReportAttempts) * 100).toFixed(0);
                        const passingPct = ((passingCount / totalReportAttempts) * 100).toFixed(0);
                        const improvementPct = ((improvementCount / totalReportAttempts) * 100).toFixed(0);

                        return (
                          <div className="flex flex-col sm:flex-row items-center justify-around gap-4 bg-slate-950/40 p-5 rounded-xl border border-slate-850">
                            {/* Circle Chart */}
                            <div className="relative w-28 h-28 shrink-0">
                              <svg viewBox="0 0 40 40" className="w-full h-full transform -rotate-90">
                                {excellentCount > 0 && (
                                  <circle
                                    cx="20"
                                    cy="20"
                                    r="15.9155"
                                    fill="transparent"
                                    stroke="#10b981"
                                    strokeWidth="5"
                                    strokeDasharray={`${excellentPct} 100`}
                                    strokeDashoffset="0"
                                  />
                                )}
                                {passingCount > 0 && (
                                  <circle
                                    cx="20"
                                    cy="20"
                                    r="15.9155"
                                    fill="transparent"
                                    stroke="#f59e0b"
                                    strokeWidth="5"
                                    strokeDasharray={`${passingPct} 100`}
                                    strokeDashoffset={-excellentPct}
                                  />
                                )}
                                {improvementCount > 0 && (
                                  <circle
                                    cx="20"
                                    cy="20"
                                    r="15.9155"
                                    fill="transparent"
                                    stroke="#ef4444"
                                    strokeWidth="5"
                                    strokeDasharray={`${improvementPct} 100`}
                                    strokeDashoffset={-(parseFloat(excellentPct) + parseFloat(passingPct))}
                                  />
                                )}
                              </svg>
                              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                <span className="text-xl font-black text-white">{totalReportAttempts}</span>
                                <span className="text-[8px] font-bold uppercase tracking-wider text-slate-500">Taken</span>
                              </div>
                            </div>

                            {/* Legends */}
                            <div className="space-y-2 shrink-0">
                              <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded bg-emerald-500 shrink-0"></span>
                                <span className="text-[11px] font-semibold text-slate-350">Excellent (≥80%): <strong className="text-white">{excellentCount}</strong> ({excellentPct}%)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded bg-amber-500 shrink-0"></span>
                                <span className="text-[11px] font-semibold text-slate-350">Passing (50-79%): <strong className="text-white">{passingCount}</strong> ({passingPct}%)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded bg-red-500 shrink-0"></span>
                                <span className="text-[11px] font-semibold text-slate-350">Needs Work (&lt;50%): <strong className="text-white">{improvementCount}</strong> ({improvementPct}%)</span>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Row: Recent Attempts */}
            <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 shadow-2xl overflow-hidden p-6 md:p-8">
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-indigo-400" />
                Recent Student Quiz Attempts
              </h2>
              
              {loading ? (
                <div className="flex justify-center py-20">
                  <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : attempts.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-slate-800 rounded-xl">
                  <p className="text-slate-500 font-medium">No students have taken any quizzes yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider">
                        <th className="p-4">Student Info</th>
                        <th className="p-4">Quiz Taken</th>
                        <th className="p-4">Score</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Date Completed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50 text-sm">
                      {attempts.map((attempt) => (
                        <tr key={attempt.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="p-4">
                            <div className="font-semibold text-white">{attempt.userName}</div>
                            <div className="text-slate-400 text-xs mt-0.5">{attempt.userEmail}</div>
                          </td>
                          <td className="p-4 font-semibold text-slate-300">{attempt.quizTitle}</td>
                          <td className="p-4 font-extrabold text-indigo-400">
                            {attempt.completedAt ? `${attempt.score} pts` : "—"}
                          </td>
                          <td className="p-4">
                            {attempt.completedAt ? (
                              <span className="bg-emerald-950/60 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                Finished
                              </span>
                            ) : (
                              <span className="bg-amber-950/60 text-amber-400 border border-amber-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                Active
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-slate-400">
                            {attempt.completedAt ? new Date(attempt.completedAt).toLocaleDateString() : "In Progress"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. MANAGEMENT & FORMS TAB */}
        {activeTab === "management" && (
          <div className="space-y-10">
            {/* Top row: manual creators */}
            <div className="grid md:grid-cols-2 gap-8 items-start">
              
              {/* Create Quiz Form */}
              <div className="bg-slate-900/60 backdrop-blur-md p-6 md:p-8 rounded-2xl border border-slate-800/80 shadow-2xl">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-indigo-400" />
                  Create New Quiz (Manual)
                </h2>
                <form onSubmit={handleCreateQuiz} className="space-y-6">
                  <div>
                    <label className="block mb-2 text-xs font-bold text-slate-300 uppercase tracking-widest">Quiz Title</label>
                    <input
                      type="text"
                      value={quizTitle}
                      onChange={(e) => setQuizTitle(e.target.value)}
                      placeholder="e.g. Modern Web Architecture"
                      className="w-full bg-slate-950 border border-slate-800 p-3.5 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition duration-200"
                      required
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-xs font-bold text-slate-300 uppercase tracking-widest">Quiz Description</label>
                    <textarea
                      value={quizDesc}
                      onChange={(e) => setQuizDesc(e.target.value)}
                      placeholder="Describe the scope, constraints, and target topics."
                      rows="4"
                      className="w-full bg-slate-950 border border-slate-800 p-3.5 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition duration-200"
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    disabled={creatingQuiz}
                    className="w-full bg-indigo-600 hover:bg-indigo-750 text-white font-bold p-3.5 rounded-xl shadow-lg hover:shadow-indigo-500/10 hover:scale-[1.01] transition-all cursor-pointer text-sm"
                  >
                    {creatingQuiz ? "Creating..." : "Create Quiz"}
                  </button>
                </form>
              </div>

              {/* Individual Question Adder */}
              <div className="bg-slate-900/60 backdrop-blur-md p-6 md:p-8 rounded-2xl border border-slate-800/80 shadow-2xl">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-emerald-400" />
                  Add Individual Question
                </h2>
                <form onSubmit={handleAddQuestion} className="space-y-5">
                  <div>
                    <label className="block mb-2 text-xs font-bold text-slate-300 uppercase tracking-widest">Select Target Quiz</label>
                    <select
                      value={selectedQuizId}
                      onChange={(e) => setSelectedQuizId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 p-3.5 rounded-xl text-slate-350 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition duration-200"
                      required
                    >
                      <option value="">-- Choose Target Quiz --</option>
                      {quizzes.map((quiz) => (
                        <option key={quiz.id} value={quiz.id} className="bg-slate-950">
                          {quiz.title} (ID: {quiz.id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block mb-2 text-xs font-bold text-slate-300 uppercase tracking-widest">Question Text</label>
                    <input
                      type="text"
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                      placeholder="e.g. Which keyword defines an asynchronous function in JS?"
                      className="w-full bg-slate-950 border border-slate-800 p-3.5 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition duration-200"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: "Option A", val: optA, set: setOptA },
                      { label: "Option B", val: optB, set: setOptB },
                      { label: "Option C", val: optC, set: setOptC },
                      { label: "Option D", val: optD, set: setOptD },
                    ].map((opt, i) => (
                      <div key={i}>
                        <label className="block mb-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider">{opt.label}</label>
                        <input
                          type="text"
                          value={opt.val}
                          onChange={(e) => opt.set(e.target.value)}
                          placeholder={`Choice ${opt.label.slice(-1)}`}
                          className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition duration-200"
                          required
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4 items-end">
                    <div>
                      <label className="block mb-2 text-xs font-bold text-slate-300 uppercase tracking-widest">Correct Option</label>
                      <select
                        value={correctOpt}
                        onChange={(e) => setCorrectOpt(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 p-3.5 rounded-xl text-slate-350 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition duration-200"
                      >
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={addingQuestion}
                      className="bg-emerald-600 hover:bg-emerald-750 text-white font-bold p-3.5 rounded-xl shadow-lg hover:shadow-emerald-500/10 hover:scale-[1.01] transition-all cursor-pointer w-full text-sm"
                    >
                      {addingQuestion ? "Adding..." : "Add Question"}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Bottom Row: File generation or parsing uploads */}
            <div className="bg-slate-900/60 backdrop-blur-md p-6 md:p-8 rounded-2xl border border-slate-800/80 shadow-2xl">
              
              {/* Header with Selector */}
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-6 border-b border-slate-850 pb-6">
                <div>
                  <h2 className="text-2xl font-black text-white flex items-center gap-2">
                    <Upload className="w-6 h-6 text-indigo-400" />
                    Quiz File Upload Center
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">Generate a quiz dynamically using AI from notes, or upload pre-formatted question sheets.</p>
                </div>

                <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    onClick={() => { setImportMode("generate"); setParsedQuestions([]); }}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                      importMode === "generate" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    AI MCQ Generator
                  </button>
                  <button
                    onClick={() => { setImportMode("parse"); setParsedQuestions([]); }}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                      importMode === "parse" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Structured File Parser
                  </button>
                </div>
              </div>

              {/* Format explanation helper toggle */}
              <div className="text-right mb-6">
                <button
                  onClick={() => setShowFormatGuide(!showFormatGuide)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer underline flex items-center gap-1 inline-flex"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {showFormatGuide ? "Hide Format/Upload Guide" : "Show Format/Upload Guide"}
                </button>
              </div>

              {showFormatGuide && (
                <div className="bg-slate-950 p-6 rounded-xl border border-slate-850 mb-6 text-xs text-slate-350 space-y-4">
                  {importMode === "generate" ? (
                    <div>
                      <h4 className="font-bold text-white mb-2 text-indigo-400 flex items-center gap-1">
                        <Sparkles className="w-4 h-4" />
                        AI Question Generator Guide
                      </h4>
                      <p className="leading-relaxed">
                        Upload any text document (.txt), notes, or handbook files. The backend will parse the content, extract factual definitions and terms, and automatically formulate multiple choice questions.
                        <br />
                        <span className="font-bold text-indigo-300 mt-2 block">Required Parameters:</span>
                        - **Quiz Title**: Used to create a new quiz entry.
                        - **Questions to Generate**: Specify the target number of questions to create (default 5).
                      </p>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-3 gap-6">
                      <div>
                        <h4 className="font-bold text-white mb-2 text-indigo-400">📝 TXT Format Example</h4>
                        <pre className="bg-slate-900/60 p-3 rounded border border-slate-850 font-mono text-[10px] overflow-x-auto leading-relaxed">
{`Question: What is 2 + 2?
A) 3
B) 4
C) 5
D) 6
Answer: B`}
                        </pre>
                      </div>
                      <div>
                        <h4 className="font-bold text-white mb-2 text-emerald-400">📊 CSV Format Headers</h4>
                        <pre className="bg-slate-900/60 p-3 rounded border border-slate-850 font-mono text-[10px] overflow-x-auto leading-relaxed">
{`questionText,optionA,optionB,optionC,optionD,correctAnswer
"What is 2+2?","3","4","5","6","B"`}
                        </pre>
                      </div>
                      <div>
                        <h4 className="font-bold text-white mb-2 text-fuchsia-400">⚙️ JSON Format</h4>
                        <pre className="bg-slate-900/60 p-3 rounded border border-slate-850 font-mono text-[10px] overflow-x-auto leading-relaxed">
{`[
  {
    "questionText": "What is 2+2?",
    "optionA": "3",
    "optionB": "4",
    "optionC": "5",
    "optionD": "6",
    "correctAnswer": "B"
  }
]`}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Upload Form */}
              <form onSubmit={handleProcessFile} className="space-y-6">
                
                {/* Generation fields (Conditional) */}
                {importMode === "generate" && (
                  <div className="grid md:grid-cols-3 gap-6 bg-slate-950 p-6 rounded-xl border border-slate-850">
                    <div className="md:col-span-2">
                      <label className="block mb-2 text-xs font-bold text-slate-350 uppercase tracking-widest">New Quiz Title</label>
                      <input
                        type="text"
                        value={genTitle}
                        onChange={(e) => setGenTitle(e.target.value)}
                        placeholder="e.g. Introduction to Machine Learning"
                        className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        required
                      />
                    </div>

                    <div>
                      <label className="block mb-2 text-xs font-bold text-slate-350 uppercase tracking-widest">Questions to Generate</label>
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={genCount}
                        onChange={(e) => setGenCount(parseInt(e.target.value) || 5)}
                        className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        required
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block mb-2 text-xs font-bold text-slate-350 uppercase tracking-widest">Quiz Description</label>
                      <textarea
                        value={genDesc}
                        onChange={(e) => setGenDesc(e.target.value)}
                        placeholder="Covering chapter 3 and key definitions from the syllabus"
                        rows="2"
                        className="w-full bg-slate-900 border border-slate-800 p-3 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                      />
                    </div>
                  </div>
                )}

                {/* Drop Zone Area */}
                <div className="flex flex-col md:flex-row items-center gap-6 bg-slate-950 p-6 rounded-xl border border-slate-850">
                  <div className="flex-1 w-full">
                    <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-slate-800 border-dashed rounded-xl cursor-pointer bg-slate-900/40 hover:bg-slate-900/70 transition">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                        <Upload className="w-8 h-8 text-slate-400 mb-2" />
                        <p className="text-sm text-slate-350 font-medium">
                          {uploadFile ? (
                            <span className="text-indigo-400 font-bold">{uploadFile.name}</span>
                          ) : (
                            <span>Select study notes / textbook file</span>
                          )}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-1">TXT, CSV, or JSON</p>
                      </div>
                      <input type="file" className="hidden" accept=".txt,.csv,.json" onChange={handleFileChange} />
                    </label>
                  </div>

                  <div className="flex flex-col gap-3 w-full md:w-auto shrink-0 justify-center">
                    <button
                      type="submit"
                      disabled={processingFile || !uploadFile}
                      className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-750 disabled:bg-slate-800 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg transition duration-200 cursor-pointer text-sm"
                    >
                      {processingFile ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Processing File...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          {importMode === "generate" ? "Generate Quiz" : "Parse Questions"}
                        </>
                      )}
                    </button>
                    {uploadFile && (
                      <button
                        type="button"
                        onClick={() => {
                          setUploadFile(null);
                          setParsedQuestions([]);
                        }}
                        className="text-xs text-slate-400 hover:text-red-400 underline font-medium cursor-pointer"
                      >
                        Clear Selection
                      </button>
                    )}
                  </div>
                </div>
              </form>

              {/* Parsed questions preview grid */}
              {parsedQuestions.length > 0 && (
                <div className="mt-8 border-t border-slate-850 pt-8 space-y-6">
                  <div className="flex flex-wrap justify-between items-center gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-emerald-400" />
                        {importMode === "generate" ? "Generated Quiz Questions" : "Parsed Questions Review"}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        {importMode === "generate" 
                          ? "These questions were dynamically generated and already saved. You can review them or make final edits." 
                          : "Review parsed question data. Choose a target quiz to bulk import them."}
                      </p>
                    </div>
                    {importMode === "generate" ? (
                      <button
                        onClick={handlePostQuiz}
                        disabled={postingQuiz}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 text-white font-bold px-5 py-2.5 rounded-xl text-sm shadow-md transition duration-200 cursor-pointer shrink-0"
                      >
                        {postingQuiz ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Posting Quiz...
                          </>
                        ) : (
                          <>
                            <CheckSquare className="w-4 h-4" />
                            Post Quiz
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="flex items-center gap-4 w-full md:w-auto">
                        <select
                          value={selectedImportQuizId}
                          onChange={(e) => setSelectedImportQuizId(e.target.value)}
                          className="bg-slate-950 border border-slate-805 px-4 py-2.5 rounded-xl text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                          required
                        >
                          <option value="">-- Target Quiz --</option>
                          {quizzes.map((quiz) => (
                            <option key={quiz.id} value={quiz.id}>
                              {quiz.title} (ID: {quiz.id})
                            </option>
                          ))}
                        </select>

                        <button
                          onClick={handleImportQuestions}
                          disabled={importingQuestions || !selectedImportQuizId}
                          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 text-white font-bold px-5 py-2.5 rounded-xl text-sm shadow-md transition duration-200 cursor-pointer shrink-0"
                        >
                          {importingQuestions ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <CheckSquare className="w-4 h-4" />
                              Import Questions
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {parsedQuestions.map((q) => (
                      <div key={q.id} className="bg-slate-950/60 border border-slate-850 p-5 rounded-xl relative group">
                        <button
                          onClick={() => handleDeleteParsedQuestion(q.id)}
                          className="absolute top-4 right-4 text-slate-550 hover:text-red-400 p-1.5 hover:bg-slate-900 rounded-lg transition cursor-pointer"
                          title="Delete question from import list"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <div className="space-y-4">
                          <div>
                            <span className="text-[10px] bg-slate-850 text-indigo-400 border border-slate-800 px-2 py-0.5 rounded font-bold uppercase">
                              Q#{q.id + 1}
                            </span>
                            <input
                              type="text"
                              value={q.questionText}
                              onChange={(e) => handleEditParsedQuestion(q.id, "questionText", e.target.value)}
                              className="w-full bg-transparent border-b border-slate-800 focus:border-indigo-500/80 focus:outline-none py-1.5 mt-2 text-sm text-white font-medium"
                              placeholder="Question Text"
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            {[
                              { label: "Option A", field: "optionA" },
                              { label: "Option B", field: "optionB" },
                              { label: "Option C", field: "optionC" },
                              { label: "Option D", field: "optionD" },
                            ].map((opt, oIdx) => (
                              <div key={oIdx}>
                                <label className="text-[9px] font-bold text-slate-400 tracking-wider block mb-1">{opt.label}</label>
                                <input
                                  type="text"
                                  value={q[opt.field]}
                                  onChange={(e) => handleEditParsedQuestion(q.id, opt.field, e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-850 px-3 py-1.5 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-200"
                                />
                              </div>
                            ))}
                          </div>

                          <div>
                            <label className="text-[9px] font-bold text-slate-400 tracking-wider block mb-1">Correct Answer</label>
                            <select
                              value={q.correctAnswer}
                              onChange={(e) => handleEditParsedQuestion(q.id, "correctAnswer", e.target.value)}
                              className="bg-slate-900 border border-slate-850 px-3 py-1.5 rounded-lg text-xs focus:outline-none text-slate-200"
                            >
                              <option value="A">A</option>
                              <option value="B">B</option>
                              <option value="C">C</option>
                              <option value="D">D</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
