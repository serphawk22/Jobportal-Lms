'use client';

import { Search, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/courses?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <section className="relative overflow-hidden bg-white py-16 sm:py-18 lg:py-24">
      <div className="absolute inset-x-0 top-0 h-64 bg-[radial-gradient(circle_at_top,_rgba(37,99,235,0.12),_transparent_45%)]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:px-8">
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm">
            <Sparkles className="h-4 w-4" />
            AI-powered learning • Live mentorship • Career-ready outcomes
          </span>

          <h1 className="mt-6 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl md:text-6xl lg:text-7xl">
            Learn Job-Ready Skills from Industry Experts
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl lg:mx-0">
            Master AI, Data Science, Web Development, Cloud Computing, Cyber Security and more with expert-led courses built for real-world roles.
          </p>

          <form className="mx-auto mt-8 max-w-2xl lg:mx-0" onSubmit={handleSearch}>
            <label htmlFor="hero-search" className="sr-only">What do you want to learn?</label>
            <div className="flex items-center rounded-full border border-slate-200 bg-white px-4 py-3 shadow-lg shadow-slate-200/70 ring-1 ring-slate-100">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                id="hero-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What do you want to learn?"
                className="w-full bg-transparent px-4 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </form>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:items-start lg:justify-start">
            <a href="/courses" className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700">Explore Courses</a>
            <a href="/courses" className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">Start Learning</a>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-slate-600 lg:justify-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-700"><ShieldCheck className="h-4 w-4" /> Trusted by 100,000+ learners</span>
            <span className="rounded-full bg-slate-100 px-3 py-2">4.9/5 average rating</span>
          </div>
        </div>

        <div className="rounded-[32px] border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-200/80">
          <div className="rounded-[28px] bg-slate-950 p-4 text-white sm:p-6">
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80"
              alt="Students learning online"
              className="h-56 w-full rounded-3xl object-cover sm:h-72"
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <article className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-blue-100">Live cohorts</p>
                <p className="mt-2 text-xl font-semibold">Mentor-led sessions</p>
                <p className="mt-1 text-sm text-slate-200">Weekly live classes, Q&A, and practice labs.</p>
              </article>
              <article className="rounded-2xl border border-white/10 bg-white/8 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-blue-100">Career path</p>
                <p className="mt-2 text-xl font-semibold">Job-ready roadmap</p>
                <p className="mt-1 text-sm text-slate-200">Project-based learning aligned to in-demand roles.</p>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
