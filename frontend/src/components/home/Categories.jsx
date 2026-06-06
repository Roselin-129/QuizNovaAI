import { Code, Binary, FlaskConical, Globe, BrainCircuit, Cpu } from "lucide-react";

export default function Categories() {
  const categories = [
    { name: "Programming", icon: Code, color: "text-indigo-400" },
    { name: "Mathematics", icon: Binary, color: "text-violet-400" },
    { name: "Science", icon: FlaskConical, color: "text-emerald-400" },
    { name: "General Knowledge", icon: Globe, color: "text-fuchsia-400" },
    { name: "Aptitude", icon: BrainCircuit, color: "text-amber-400" },
    { name: "Technology", icon: Cpu, color: "text-cyan-400" }
  ];

  return (
    <section className="py-24 px-8 bg-slate-900/30 border-y border-slate-900">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">
            Quiz Categories
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto font-medium text-sm">
            Select a specialized knowledge stream to begin evaluating your performance.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {categories.map((category, index) => (
            <div
              key={index}
              className="bg-slate-900/60 border border-slate-800/80 p-8 rounded-2xl text-center hover:border-slate-700/80 hover:bg-slate-900/90 transition-all duration-300 hover:scale-[1.02] flex flex-col items-center justify-center group cursor-pointer"
            >
              <div className="w-14 h-14 rounded-full bg-slate-950 flex items-center justify-center mb-4 group-hover:scale-110 transition duration-300">
                <category.icon className={`w-6 h-6 ${category.color}`} />
              </div>
              <h3 className="text-lg font-bold text-slate-200 group-hover:text-white transition">
                {category.name}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}