"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { LogOut, User, Menu, Shield } from "lucide-react";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <nav className="bg-slate-950/90 backdrop-blur-md border-b border-slate-900 text-white py-4 px-6 sticky top-0 z-50 shadow-2xl flex justify-between items-center">
      <Link href="/" className="font-black text-2xl tracking-tight bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent hover:scale-[1.02] transition duration-200">
        QuizNova AI
      </Link>

      <div className="space-x-6 flex items-center">
        <Link href="/" className="text-slate-300 hover:text-white transition font-medium text-sm">
          Home
        </Link>
        
        {loading ? (
          <span className="text-slate-500 text-xs font-medium">Loading...</span>
        ) : user ? (
          <>
            {user.role === "admin" && (
              <Link href="/admin" className="text-orange-400 hover:text-orange-300 transition font-bold text-sm flex items-center gap-1.5 bg-orange-950/30 border border-orange-500/20 px-3 py-1 rounded-lg">
                <Shield className="w-4.5 h-4.5" />
                Admin Panel
              </Link>
            )}
            {user.role === "teacher" && (
              <Link href="/teacher" className="text-emerald-450 hover:text-emerald-355 transition font-bold text-sm flex items-center gap-1.5 bg-emerald-950/30 border border-emerald-500/20 px-3 py-1 rounded-lg">
                <Shield className="w-4.5 h-4.5" />
                Teacher Panel
              </Link>
            )}
            {user.role !== "admin" && user.role !== "teacher" && (
              <>
                <Link href="/dashboard" className="text-slate-350 hover:text-white transition font-medium text-sm">Dashboard</Link>
                <Link href="/results" className="text-slate-350 hover:text-white transition font-medium text-sm">Results</Link>
                <Link href="/analytics" className="text-slate-350 hover:text-white transition font-medium text-sm">Analytics</Link>
              </>
            )}
            <Link href="/quiz" className="text-indigo-400 hover:text-indigo-300 transition font-bold text-sm">
              Quizzes
            </Link>
            <span className="text-slate-400 text-xs hidden md:inline capitalize font-semibold bg-slate-900 border border-slate-800/80 px-2.5 py-1 rounded-lg">
              {user.email.split("@")[0]} ({user.role})
            </span>
            <button
              onClick={handleLogout}
              className="bg-red-500/10 hover:bg-red-650 text-red-400 hover:text-white border border-red-500/20 px-3.5 py-1.5 rounded-xl transition text-xs font-bold cursor-pointer flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="text-slate-350 hover:text-white transition font-bold text-sm">
              Login
            </Link>
            <Link href="/register" className="bg-gradient-to-r from-indigo-650 to-violet-650 text-white px-4 py-2 rounded-xl font-bold hover:shadow-lg hover:shadow-indigo-500/10 hover:scale-[1.02] transition duration-200 text-sm">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}