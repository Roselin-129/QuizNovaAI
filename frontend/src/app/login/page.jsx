"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import authService from "@/services/authService";
import { useAuth } from "@/context/AuthContext";
import { parseUserFromToken } from "@/utils/jwt";
import { Lock, Mail, AlertCircle, RefreshCw } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { user, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to correct role page
  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        router.push("/admin");
      } else if (user.role === "teacher") {
        router.push("/teacher");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, router]);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await authService.login({ email, password });
      const token = data.token || data;

      if (token && typeof token === "string" && token.startsWith("eyJ")) {
        login(token);
        const decodedUser = parseUserFromToken(token);
        
        if (decodedUser.role === "admin") {
          router.push("/admin");
        } else if (decodedUser.role === "teacher") {
          router.push("/teacher");
        } else {
          router.push("/dashboard");
        }
      } else {
        setError("Invalid response from login server");
      }
    } catch (err) {
      console.error(err);
      setError("Invalid Email or Password");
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
          Welcome Back
        </h1>

        <p className="text-slate-400 text-center text-sm mb-8 font-medium">
          Sign in to access your QuizNova AI portal
        </p>

        {error && (
          <div className="bg-red-950/50 border border-red-500/20 text-red-300 p-3.5 rounded-xl text-xs mb-6 flex items-center gap-2">
            <AlertCircle className="w-4.5 h-4.5 text-red-400 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block mb-2 text-xs font-bold text-slate-300 uppercase tracking-widest">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 text-slate-500 w-4.5 h-4.5" />
              <input
                type="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800/85 pl-11 pr-4 py-3.5 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition duration-200"
                required
              />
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
                Signing In...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>

        <p className="text-center text-slate-400 text-sm mt-8 font-medium">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="text-indigo-400 hover:underline font-bold"
          >
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}