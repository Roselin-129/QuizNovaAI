import { Cpu, Timer, Trophy, BarChart3 } from "lucide-react";

export default function Features() {
  const features = [
    {
      title: "AI Analytics",
      description: "Harness cognitive evaluation telemetry to spot patterns, strengths, and areas needing reinforcement.",
      icon: Cpu,
      color: "text-indigo-400 border-indigo-500/20 bg-indigo-500/5",
    },
    {
      title: "Timed Quizzes",
      description: "Acclimate to strict pacing parameters under simulated testing formats and custom timers.",
      icon: Timer,
      color: "text-violet-400 border-violet-500/20 bg-violet-500/5",
    },
    {
      title: "Competitive Standings",
      description: "Compare scores against peers on real-time community leaderboards to spur performance.",
      icon: Trophy,
      color: "text-amber-400 border-amber-500/20 bg-amber-500/5",
    },
    {
      title: "Adaptive Metrics",
      description: "Analyze detailed test metadata to map conceptual knowledge state transitions over time.",
      icon: BarChart3,
      color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
    },
  ];

  return (
    <section className="py-24 px-8 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">
          System Core Features
        </h2>
        <p className="text-slate-400 max-w-xl mx-auto font-medium text-sm">
          Everything you need to excel in your academics, tailored and optimized dynamically.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {features.map((feature, index) => (
          <div
            key={index}
            className="group bg-slate-900/40 border border-slate-800/80 rounded-2xl p-7 shadow-2xl hover:border-slate-700/80 hover:bg-slate-900/70 transition-all duration-300 hover:scale-[1.03]"
          >
            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-6 ${feature.color}`}>
              <feature.icon className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-bold mb-3 text-white">
              {feature.title}
            </h3>

            <p className="text-slate-400 text-sm leading-relaxed font-medium">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}