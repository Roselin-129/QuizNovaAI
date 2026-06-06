import Features from "@/components/home/Features";
import Categories from "@/components/home/Categories";
import Statistics from "@/components/home/Statistics";
import Testimonials from "@/components/home/Testimonials";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";

export default function Home() {
  return (
    <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 min-h-screen overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[92vh] flex flex-col justify-center items-center text-center px-6 border-b border-slate-900">
        {/* Decorative background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-fuchsia-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center">
          <div className="inline-flex items-center gap-2 bg-indigo-950/60 border border-indigo-500/30 text-indigo-400 text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider mb-8 animate-pulse">
            🚀 Powered by Artificial Intelligence
          </div>

          <h1 className="text-5xl md:text-7xl font-black mb-8 leading-tight tracking-tight">
            Elevate Your Learning with{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              QuizNova AI
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mb-12 font-medium leading-relaxed">
            Master any subject through personalized AI-driven examinations, smart performance diagnostics, and dynamic real-time progress indicators.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 items-center justify-center w-full">
            <Link
              href="/quiz"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-650 to-violet-650 hover:from-indigo-600 hover:to-violet-600 text-white font-bold px-8 py-4 rounded-xl shadow-xl shadow-indigo-500/10 hover:shadow-indigo-500/20 hover:scale-105 transition-all duration-250 cursor-pointer"
            >
              Start Learning
              <ArrowRight className="w-5 h-5" />
            </Link>

            <a
              href="#features"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900/60 hover:bg-slate-800 text-slate-350 hover:text-white border border-slate-800 px-8 py-4 rounded-xl font-bold transition-all duration-250 cursor-pointer"
            >
              <BookOpen className="w-5 h-5 text-indigo-450" />
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <div id="features">
        <Features />
      </div>

      {/* Categories Section */}
      <Categories />

      {/* Statistics Section */}
      <Statistics />
      
      {/* Testimonial Section */}
      <Testimonials />
    </div>
  );
}