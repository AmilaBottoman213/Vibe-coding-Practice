import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-background text-white flex items-center justify-center px-6 py-16">
      <div className="max-w-xl rounded-[2rem] border border-white/10 bg-white/5 p-10 text-center shadow-glow backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-200/90">Page not found</p>
        <h1 className="mt-6 text-4xl font-semibold text-white">404 - Something went wrong</h1>
        <p className="mt-4 text-base leading-7 text-slate-300">
          The address you visited is not available yet. Return home to see the Lightroom Look Analyzer landing page.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-full bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
