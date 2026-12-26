import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center shadow-xs max-w-xl mx-auto my-8 space-y-4">
      <p className="text-xs font-mono font-bold text-[#D97706]">404 — ROUTE NOT FOUND</p>
      <h1 className="text-2xl font-bold text-[#0F172A]">Page not found</h1>
      <p className="text-sm text-slate-600">
        That path does not exist in RemitDesk AI. Head back home or open the F1–F10 feature matrix.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-sm font-semibold hover:bg-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <Link
          to="/features"
          className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
        >
          View F1–F10 Features
        </Link>
      </div>
    </div>
  );
}
