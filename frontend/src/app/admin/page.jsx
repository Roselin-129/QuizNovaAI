"use client";

import { useState, useEffect } from "react";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";
import authService from "@/services/authService";
import Link from "next/link";

export default function AdminDashboard() {
  // Guard access (Must be admin)
  const { user, loading: authLoading } = useProtectedRoute();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await authService.getUsers();
      setUsers(data || []);
    } catch (err) {
      console.error("Failed to load users list:", err);
      setError("Failed to retrieve registered users from the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchUsers();
    }
  }, [user]);

  // Reject non-admin access
  useEffect(() => {
    if (user && user.role !== "admin") {
      setError("Access Denied: You do not possess administrator rights.");
    }
  }, [user]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 font-medium animate-pulse text-lg">Verifying auth context...</p>
      </div>
    );
  }

  if (user && user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6 text-center">
        <div className="max-w-md bg-white p-8 rounded-xl shadow-md border border-red-200">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h2>
          <p className="text-gray-500 mb-4">You are logged in as a {user.role}. Only Administrators have access to this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header controls */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 mt-1">Supervise registered users and configure global parameters.</p>
          </div>
          <button
            onClick={fetchUsers}
            className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg font-medium shadow-sm transition cursor-pointer"
          >
            Sync Users
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 mb-6">
            {error}
          </div>
        )}

        {/* Overview cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Registered</h2>
            <p className="text-3xl font-extrabold text-gray-800 mt-2">{users.length}</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Admins</h2>
            <p className="text-3xl font-extrabold text-orange-600 mt-2">
              {users.filter((u) => u.role === "admin").length}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Teachers</h2>
            <p className="text-3xl font-extrabold text-green-600 mt-2">
              {users.filter((u) => u.role === "teacher").length}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Students</h2>
            <p className="text-3xl font-extrabold text-blue-600 mt-2">
              {users.filter((u) => u.role === "student" || (!u.role && u.role !== "admin" && u.role !== "teacher")).length}
            </p>
          </div>
        </div>

        {/* Controls and Users list */}
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Shortcuts panel */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm lg:col-span-1">
            <h3 className="text-xl font-bold text-gray-900 mb-6 font-semibold">Quick Actions</h3>
            <div className="space-y-4">
              <Link
                href="/teacher"
                className="block text-center bg-blue-600 hover:bg-blue-700 text-white font-bold p-3 rounded-xl transition shadow-sm hover:shadow"
              >
                Go to Teacher Panel
              </Link>
              <Link
                href="/quiz"
                className="block text-center bg-amber-500 hover:bg-amber-600 text-white font-bold p-3 rounded-xl transition shadow-sm hover:shadow"
              >
                Take a Quiz View
              </Link>
            </div>
          </div>

          {/* User accounts list table */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm lg:col-span-2">
            <h3 className="text-xl font-bold text-gray-900 mb-6 font-semibold">User Directory</h3>

            {loading ? (
              <div className="flex justify-center p-12">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : users.length === 0 ? (
              <p className="text-gray-500 text-sm">No registered user directories retrieved from server.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 text-xs font-bold uppercase tracking-wider pb-3">
                      <th className="pb-3">Name</th>
                      <th className="pb-3">Email Address</th>
                      <th className="pb-3 text-center">User Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {users.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3.5 font-bold text-gray-900">{item.name || "Unnamed"}</td>
                        <td className="py-3.5 text-gray-500 font-mono text-xs">{item.email}</td>
                        <td className="py-3.5 text-center">
                          <span
                            className={`text-xs font-extrabold px-2.5 py-1 rounded-full uppercase ${
                              item.role === "admin"
                                ? "bg-orange-50 text-orange-700 border border-orange-100"
                                : item.role === "teacher"
                                ? "bg-green-50 text-green-700 border border-green-100"
                                : "bg-blue-50 text-blue-700 border border-blue-100"
                            }`}
                          >
                            {item.role || "student"}
                          </span>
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