import { Star } from "lucide-react";

export default function Testimonials() {
  const testimonials = [
    {
      name: "Jonathan Hargreaves",
      role: "Engineering Student",
      review: "QuizNova's AI evaluations helped me narrow down exactly where my microservices concepts were falling short. Exceptional layout.",
      avatar: "JH"
    },
    {
      name: "Sarah Jenkins",
      role: "Computer Science Major",
      review: "The custom dashboard is beautiful and intuitive. Tracking test metrics helped me boost my test preparation efficiently.",
      avatar: "SJ"
    },
    {
      name: "David Chen",
      role: "Self-taught Developer",
      review: "Timed quiz practice gave me the precision and pacing I needed for technical coding rounds. Can't recommend this enough.",
      avatar: "DC"
    }
  ];

  return (
    <section className="py-24 px-8 bg-slate-900/30 border-t border-slate-900">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight">
            What Our Students Say
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto font-medium text-sm">
            Hear from developers and students who optimized their learning parameters.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((item, index) => (
            <div
              key={index}
              className="bg-slate-900/60 border border-slate-800/80 p-8 rounded-2xl shadow-2xl flex flex-col justify-between"
            >
              <div>
                <div className="flex gap-1 mb-5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-300 mb-6 font-medium italic text-sm leading-relaxed">
                  "{item.review}"
                </p>
              </div>

              <div className="flex items-center gap-4 mt-4 border-t border-slate-850 pt-4">
                <div className="w-10 h-10 rounded-full bg-indigo-600/30 text-indigo-400 border border-indigo-500/20 font-bold flex items-center justify-center text-sm shrink-0">
                  {item.avatar}
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-400 font-semibold">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}