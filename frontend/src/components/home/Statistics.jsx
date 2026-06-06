export default function Statistics() {
  const stats = [
    {
      number: "500+",
      title: "Active Students",
      desc: "Growing daily",
      color: "from-indigo-500/20 to-indigo-900/10 text-indigo-400"
    },
    {
      number: "1000+",
      title: "Quizzes Taken",
      desc: "Dynamic question sets",
      color: "from-violet-500/20 to-violet-900/10 text-violet-400"
    },
    {
      number: "95%",
      title: "Success Rate",
      desc: "Measured score improvement",
      color: "from-emerald-500/20 to-emerald-900/10 text-emerald-400"
    },
    {
      number: "24/7",
      title: "Availability",
      desc: "Cloud infrastructure",
      color: "from-fuchsia-500/20 to-fuchsia-900/10 text-fuchsia-400"
    },
  ];

  return (
    <section className="py-24 px-8 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">
          System Metrics
        </h2>
        <p className="text-slate-400 max-w-xl mx-auto font-medium text-sm">
          A high-level glance at the metrics and uptime driving our student portal.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className={`bg-gradient-to-br ${stat.color} border border-slate-800/80 p-8 rounded-2xl text-center shadow-2xl hover:scale-[1.02] transition`}
          >
            <h3 className="text-4xl md:text-5xl font-black mb-2 tracking-tight">
              {stat.number}
            </h3>
            <p className="text-slate-200 font-bold text-sm mb-1">{stat.title}</p>
            <p className="text-slate-450 text-xs font-semibold">{stat.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}