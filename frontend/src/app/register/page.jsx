"use client";

import { useState } from "react";
import authService from "@/services/authService";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Mail, Lock, Shield, AlertCircle, CheckCircle, RefreshCw } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !role) {
      setError("Please fill in all fields.");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await authService.register({ name, email, password, role });
      
      const msg = data.message || data;

      if (msg === "User Registered Successfully" || (typeof msg === "string" && msg.toLowerCase().includes("success"))) {
        setSuccess("Registration successful! Redirecting to login...");
        setName("");
        setEmail("");
        setPassword("");
        
        setTimeout(() => {
          router.push("/login");
        }, 1500);
      } else {
        setError(msg || "Registration failed. Try again.");
      }
    } catch (err) {
      console.error("Registration error:", err);
      const serverMessage = err.response?.data?.message || err.response?.data || "Registration failed. Please try again.";
      setError(typeof serverMessage === "string" ? serverMessage : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[92vh] flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-fuchsia-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="bg-slate-900/60 backdrop-blur-md p-8 rounded-2xl border border-slate-800/80 shadow-2xl w-full max-w-md relative z-10">
        <h1 className="text-3xl font-black text-center text-white mb-2 tracking-tight">
          Create Account
        </h1>
        <p className="text-slate-400 text-center text-sm mb-8 font-medium">
          Sign up to get started with QuizNova AI
        </p>

        {error && (
          <div className="bg-red-950/50 border border-red-500/20 text-red-300 p-3.5 rounded-xl text-xs mb-6 flex items-center gap-2">
            <AlertCircle className="w-4.5 h-4.5 text-red-400 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-emerald-950/50 border border-emerald-500/20 text-emerald-300 p-3.5 rounded-xl text-xs mb-6 flex items-center gap-2">
            <CheckCircle className="w-4.5 h-4.5 text-emerald-400 shrink-0" />
            <span className="font-medium">{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block mb-2 text-xs font-bold text-slate-300 uppercase tracking-widest">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 text-slate-500 w-4.5 h-4.5" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-slate-950 border border-slate-800/85 pl-11 pr-4 py-3.5 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition duration-200"
                required
              />
            </div>
          </div>

          <div>
            <label className="block mb-2 text-xs font-bold text-slate-300 uppercase tracking-widest">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 text-slate-500 w-4.5 h-4.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="w-full bg-slate-950 border border-slate-800/85 pl-11 pr-4 py-3.5 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition duration-200"
                required
              />
            </div>
          </div>

          <div>
            <label className="block mb-2 text-xs font-bold text-slate-300 uppercase tracking-widest">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 text-slate-500 w-4.5 h-4.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800/85 pl-11 pr-4 py-3.5 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition duration-200"
                required
              />
            </div>
          </div>

          <div>
            <label className="block mb-2 text-xs font-bold text-slate-300 uppercase tracking-widest">
              Select Role
            </label>
            <div className="relative">
              <Shield className="absolute left-3.5 top-3.5 text-slate-500 w-4.5 h-4.5 font-bold" />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800/85 pl-11 pr-4 py-3.5 rounded-xl text-sm text-slate-350 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition duration-200"
              >
                <option value="student" className="bg-slate-950">Student</option>
                <option value="teacher" className="bg-slate-950">Teacher</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-650 to-violet-650 hover:from-indigo-600 hover:to-violet-600 text-white p-3.5 rounded-xl font-bold transition shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 hover:scale-[1.01] duration-250 cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                Registering...
              </>
            ) : (
              "Register"
            )}
          </button>
        </form>

        <p className="text-center text-slate-400 text-sm mt-8 font-medium">
          Already have an account?{" "}
          <Link href="/login" className="text-indigo-400 hover:underline font-bold">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}