"use client";

import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import Link from "next/link";

export default function Dashboard() {
  const { user, loading } = useProtectedRoute();

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-55">
        <p className="text-gray-500 font-medium animate-pulse text-lg">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Welcome, {user.email.split("@")[0]}
            </h1>
            <p className="text-gray-550 mt-1">Your role: <span className="capitalize font-semibold text-blue-600">{user.role}</span></p>
          </div>
          <Link
            href="/quiz"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl shadow-md transition hover:shadow-lg cursor-pointer"
          >
            Take a Quiz
          </Link>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="bg-blue-600 text-white p-6 rounded-xl shadow">
            <h2>Total Quizzes</h2>
            <p className="text-3xl font-bold mt-2">20</p>
          </div>

          <div className="bg-green-600 text-white p-6 rounded-xl shadow">
            <h2>Completed</h2>
            <p className="text-3xl font-bold mt-2">15</p>
          </div>

          <div className="bg-purple-600 text-white p-6 rounded-xl shadow">
            <h2>Average Score</h2>
            <p className="text-3xl font-bold mt-2">85%</p>
          </div>

          <div className="bg-orange-600 text-white p-6 rounded-xl shadow">
            <h2>Leaderboard Rank</h2>
            <p className="text-3xl font-bold mt-2">#12</p>
          </div>
        </div>

        <div className="mt-10 bg-white p-6 rounded-xl shadow border border-gray-100">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">
            Recent Activity
          </h2>

          <ul className="space-y-3">
            <li className="p-3 bg-gray-50 rounded-lg flex justify-between">
              <span className="font-semibold text-gray-700">Java Quiz</span>
              <span className="text-green-600 font-bold">85%</span>
            </li>
            <li className="p-3 bg-gray-55 rounded-lg flex justify-between">
              <span className="font-semibold text-gray-700">Python Quiz</span>
              <span className="text-green-600 font-bold">90%</span>
            </li>
            <li className="p-3 bg-gray-50 rounded-lg flex justify-between">
              <span className="font-semibold text-gray-700">JavaScript Quiz</span>
              <span className="text-amber-600 font-bold">78%</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
