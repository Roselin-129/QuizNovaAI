"use client";

import { useState, useEffect } from "react";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import attemptService from "@/services/attemptService";
import Link from "next/link";

export default function AnalyticsPage() {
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

  // Calculate stats dynamically
  const completedAttempts = attempts.filter((a) => a.completedAt);
  const totalScore = completedAttempts.reduce((sum, a) => sum + a.score, 0);
  const averageScore = completedAttempts.length > 0 ? (totalScore / completedAttempts.length).toFixed(1) : 0;

  // Group by topic/quiz to find strongest and weakest
  const topicStats = {};
  completedAttempts.forEach((a) => {
    const title = a.quizTitle;
    if (!topicStats[title]) {
      topicStats[title] = { totalScore: 0, count: 0 };
    }
    topicStats[title].totalScore += a.score;
    topicStats[title].count += 1;
  });

  const topicsList = Object.keys(topicStats).map((title) => ({
    title,
    average: topicStats[title].totalScore / topicStats[title].count,
  }));

  // Sort by average score
  topicsList.sort((a, b) => b.average - a.average);

  const strongestSubject = topicsList.length > 0 ? topicsList[0].title : "N/A";
  const weakestSubject = topicsList.length > 1 ? topicsList[topicsList.length - 1].title : (topicsList.length === 1 ? "None (Take more quizzes)" : "N/A");

  return (
    <div className="min-h-screen bg-gray-50 p-8 text-gray-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Performance Analytics</h1>
            <p className="text-gray-500 mt-1">Review statistical breakdowns of your quiz achievements.</p>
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

        {/* Analytics stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Average Points</h2>
            <p className="text-4xl font-extrabold text-blue-600 mt-4">{averageScore} pts</p>
            <div className="mt-4 text-xs text-gray-400">Calculated over {completedAttempts.length} finished attempts</div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Strongest Subject</h2>
            <p className="text-4xl font-extrabold text-green-600 mt-4 truncate" title={strongestSubject}>
              {strongestSubject}
            </p>
            <div className="mt-4 text-xs text-gray-400">Subject with your highest average score</div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Growth Focus Area</h2>
            <p className="text-4xl font-extrabold text-red-500 mt-4 truncate" title={weakestSubject}>
              {weakestSubject}
            </p>
            <div className="mt-4 text-xs text-gray-400">Subject with your lowest average score</div>
          </div>
        </div>

        {/* Detailed Breakdown and History */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left panel - Subject Averages */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm lg:col-span-1">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Subject Averages</h3>
            {topicsList.length === 0 ? (
              <p className="text-gray-500 text-sm">No data available yet. Start taking quizzes to build profiles.</p>
            ) : (
              <div className="space-y-4">
                {topicsList.map((topic, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm font-semibold mb-1">
                      <span className="text-gray-700 truncate max-w-[150px]">{topic.title}</span>
                      <span className="text-blue-600">{topic.average.toFixed(1)} pts</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      {/* Assuming max score is roughly 5 for bar representation */}
                      <div
                        className="bg-blue-600 h-full rounded-full"
                        style={{ width: `${Math.min((topic.average / 3) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right panel - History Table */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm lg:col-span-2">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Detailed History</h3>
            
            {loading ? (
              <div className="flex justify-center p-12">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : completedAttempts.length === 0 ? (
              <p className="text-gray-500 text-sm">No quiz attempts history found. Complete a quiz to see details.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 text-xs font-bold uppercase tracking-wider pb-3">
                      <th className="pb-3 text-left">Topic</th>
                      <th className="pb-3 text-left">Result</th>
                      <th className="pb-3 text-left">Date Attempted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {completedAttempts.map((attempt) => (
                      <tr key={attempt.id}>
                        <td className="py-3 font-bold text-gray-900">{attempt.quizTitle}</td>
                        <td className="py-3 font-extrabold text-blue-600">{attempt.score} pts</td>
                        <td className="py-3 text-gray-500">
                          {new Date(attempt.completedAt).toLocaleDateString()}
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
    </div>
  );
}