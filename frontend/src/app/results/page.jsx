"use client";

import { useState, useEffect } from "react";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import attemptService from "@/services/attemptService";
import Link from "next/link";

export default function ResultsPage() {
  // Protect page
  const { user, loading: authLoading } = useProtectedRoute();

  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAttempts = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await attemptService.getMyAttempts();
      setAttempts(data || []);
    } catch (err) {
      console.error("Failed to load user attempts:", err);
      setError("Failed to fetch past attempts from backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAttempts();
    }
  }, [user]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 font-medium animate-pulse text-lg">Loading session...</p>
      </div>
    );
  }

  // Calculate high-level metrics
  const completedAttempts = attempts.filter((a) => a.completedAt);
  const totalScore = completedAttempts.reduce((sum, a) => sum + a.score, 0);
  const averageScore = completedAttempts.length > 0 ? (totalScore / completedAttempts.length).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-gray-800">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Your Quiz Results</h1>
            <p className="text-gray-500 mt-1">Review your completed quizzes and scores.</p>
          </div>
          <button
            onClick={fetchAttempts}
            className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg font-medium shadow-sm transition cursor-pointer"
          >
            Refresh
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 mb-6">
            {error}
          </div>
        )}

        {/* Dynamic statistics cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
            <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Quizzes Started</span>
            <p className="text-4xl font-extrabold text-gray-800 mt-3">{attempts.length}</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
            <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Completed Quizzes</span>
            <p className="text-4xl font-extrabold text-green-600 mt-3">{completedAttempts.length}</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
            <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Average Score</span>
            <p className="text-4xl font-extrabold text-blue-600 mt-3">{averageScore} pts</p>
          </div>
        </div>

        {/* Attempts Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-20">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-500 mt-4 font-medium">Loading attempts list...</p>
            </div>
          ) : attempts.length === 0 ? (
            <div className="text-center p-16">
              <h3 className="text-lg font-bold text-gray-800 mb-2">No attempts found</h3>
              <p className="text-gray-500 mb-6">You haven't attempted any quizzes yet.</p>
              <Link
                href="/quiz"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold shadow transition cursor-pointer"
              >
                Go to Quizzes
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 text-xs font-bold uppercase tracking-wider">
                    <th className="p-4.5">Attempt ID</th>
                    <th className="p-4.5">Quiz Name</th>
                    <th className="p-4.5">Score</th>
                    <th className="p-4.5">Status</th>
                    <th className="p-4.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {attempts.map((attempt) => (
                    <tr key={attempt.id} className="hover:bg-gray-55/30 transition">
                      <td className="p-4.5 font-mono text-gray-500">#{attempt.id}</td>
                      <td className="p-4.5 font-bold text-gray-900">{attempt.quizTitle}</td>
                      <td className="p-4.5">
                        {attempt.completedAt ? (
                          <span className="font-extrabold text-blue-600">{attempt.score} pts</span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="p-4.5">
                        {attempt.completedAt ? (
                          <span className="bg-green-50 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase">
                            Finished
                          </span>
                        ) : (
                          <span className="bg-amber-50 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase animate-pulse">
                            In Progress
                          </span>
                        )}
                      </td>
                      <td className="p-4.5 text-gray-500">
                        {new Date(attempt.startedAt).toLocaleDateString()} at{" "}
                        {new Date(attempt.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}