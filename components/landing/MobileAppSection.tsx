'use client';
import { Smartphone, BadgeCheck, Sparkles } from 'lucide-react';

export function MobileAppSection() {
  return (
    <section
      className="py-16 sm:py-20 md:py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto grid max-w-7xl gap-8 rounded-[32px] border border-white/10 bg-[linear-gradient(145deg,#111827_0%,#1f2937_45%,#312e81_100%)] p-8 shadow-2xl shadow-indigo-950/30 lg:grid-cols-[1fr_0.9fr] lg:p-12">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-indigo-200/80">Learn on the go</p>
          <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">A premium mobile learning experience for every moment.</h2>
          <p className="mt-4 max-w-xl text-lg text-slate-300">Watch lessons, review notes, and continue certifications from an elegant app designed for focus and flow.</p>
          <div className="mt-8 space-y-4">
            {[
              'AI-generated study plans',
              'Offline downloads and progress sync',
              'Live cohort reminders and streaks',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/6 p-4 text-slate-100 backdrop-blur-xl">
                <BadgeCheck className="h-5 w-5 text-emerald-300" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/6 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-indigo-100">Today’s focus</p>
              <p className="text-2xl font-semibold text-white">AI Engineer Path</p>
            </div>
            <Sparkles className="h-6 w-6 text-violet-200" />
          </div>
          <div className="mt-6 flex justify-center gap-4">
            <div className="w-40 rounded-[28px] border border-white/10 bg-slate-950 p-3 shadow-xl shadow-black/40">
              <img src="https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=700&q=80" alt="Learning dashboard preview" className="h-72 w-full rounded-[24px] object-cover" />
            </div>
            <div className="w-40 rounded-[28px] border border-white/10 bg-slate-950 p-3 shadow-xl shadow-black/40">
              <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80" alt="Mobile app dashboard" className="h-72 w-full rounded-[24px] object-cover" />
            </div>
          </div>
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/70 p-4 text-sm text-slate-200">
            <Smartphone className="h-5 w-5 text-cyan-200" />
            Sync progress across iOS, Android, and desktop in real time.
          </div>
        </div>
      </div>
    </section>
  );
}
