"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();

  const isDashboardPage =
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/instructor/") ||
    pathname.startsWith("/student/");
  if (isDashboardPage) return null;

  return (
    <footer className="border-t bg-muted/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-5">
          <div>
            <Link href="/" className="text-lg font-semibold tracking-tight text-slate-900">LMS</Link>
            <p className="mt-2 text-sm text-muted-foreground">Learn without limits. Build skills with expert instructors.</p>
          </div>
          <div>
            <h3 className="mb-3 font-semibold text-slate-900">Product</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="#courses" className="transition hover:text-slate-900">Courses</Link></li>
              <li><Link href="#pricing" className="transition hover:text-slate-900">Pricing</Link></li>
              <li><Link href="#about" className="transition hover:text-slate-900">Features</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-3 font-semibold text-slate-900">Resources</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/courses" className="transition hover:text-slate-900">Blog</Link></li>
              <li><Link href="/faq" className="transition hover:text-slate-900">Help Center</Link></li>
              <li><Link href="/courses" className="transition hover:text-slate-900">Community</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-3 font-semibold text-slate-900">Company</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="#about" className="transition hover:text-slate-900">About</Link></li>
              <li><Link href="/contact" className="transition hover:text-slate-900">Careers</Link></li>
              <li><Link href="/contact" className="transition hover:text-slate-900">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-3 font-semibold text-slate-900">Newsletter</h3>
            <p className="text-sm text-muted-foreground">Get learning updates and new course releases.</p>
            <div className="mt-3 space-y-2">
              <input type="email" placeholder="Email address" className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              <button className="w-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5">Subscribe</button>
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-700">
              <Link href="https://x.com" className="hover:text-blue-700">Twitter</Link>
              <Link href="https://linkedin.com" className="hover:text-blue-700">LinkedIn</Link>
              <Link href="https://github.com" className="hover:text-blue-700">GitHub</Link>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">© {new Date().getFullYear()} LMS. All rights reserved.</div>
      </div>
    </footer>
  );
}
