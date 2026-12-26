import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PRIMARY_NAV = [
  { to: '/app', label: 'Workspace' },
  { to: '/features', label: 'Features' },
  { to: '/demo-user', label: 'Demo User' },
  { to: '/demo-admin', label: 'Demo Admin' },
  { to: '/admin', label: 'Admin' },
  { to: '/audit', label: 'Audit & Evals' },
  { to: '/pitchdeck', label: 'Pitch Deck' },
];

const FOOTER_NAV = [
  { to: '/data', label: 'Data & Schema' },
  { to: '/security', label: 'Security & AI' },
  { to: '/architecture', label: 'Architecture' },
  { to: '/presentation', label: 'Presentation' },
  { to: '/documentation', label: 'Documentation' },
  { to: '/prompt', label: 'Prompt Summary' },
];

function BrandMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="w-8 h-8 shrink-0"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#0F172A" />
      <rect x="7" y="8.5" width="12" height="3.5" rx="1.5" fill="#059669" />
      <rect x="7" y="14.25" width="18" height="3.5" rx="1.5" fill="#FFFFFF" />
      <rect x="13" y="20" width="12" height="3.5" rx="1.5" fill="#34D399" />
    </svg>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { state, dismissBanner } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Dismissible top tour banner (never a blocking modal) */}
      {!state.bannerDismissed && (
        <div className="bg-[#0F172A] text-slate-200 text-xs">
          <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between gap-3">
            <p className="leading-snug truncate sm:whitespace-normal">
              <strong className="text-emerald-300 font-semibold">Open Interactive Demo:</strong>{' '}
              Zero login wall. Explore{' '}
              <Link to="/features" className="underline underline-offset-2 text-white hover:text-emerald-200">
                F1–F10 workflows
              </Link>{' '}
              in &lt;20s · Running in{' '}
              <span className="font-mono text-amber-300">Deterministic Fallback Mode</span> with Synthetic Demo Data.
            </p>
            <button
              type="button"
              aria-label="Dismiss tour banner"
              onClick={dismissBanner}
              className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Sticky navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <BrandMark />
            <div className="leading-none">
              <span className="block font-extrabold text-[15px] tracking-tight text-[#0F172A]">
                RemitDesk AI
              </span>
              <span className="block text-[11px] text-slate-500 mt-0.5 font-medium">
                SOW, FX &amp; PRC Ledger
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Primary navigation">
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-[#047857]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              Launch Workspace
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
            </Link>
          </div>

          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile slide-out drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative ml-auto w-72 max-w-[85vw] bg-white h-full shadow-xl flex flex-col">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BrandMark />
                <span className="font-bold text-[#0F172A]">RemitDesk AI</span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-1 overflow-y-auto">
              <p className="text-[11px] font-semibold text-slate-400 px-2 pb-1">
                Primary
              </p>
              {PRIMARY_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 rounded-lg text-sm font-semibold ${
                      isActive ? 'bg-emerald-50 text-[#047857]' : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <p className="text-[11px] font-semibold text-slate-400 px-2 pt-4 pb-1">
                Governance &amp; Docs
              </p>
              {FOOTER_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-lg text-sm ${
                      isActive ? 'bg-slate-100 text-[#0F172A] font-semibold' : 'text-slate-600 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full min-w-0 overflow-x-clip mx-auto px-4 py-6 sm:py-8">{children}</main>

      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <BrandMark />
              <div>
                <p className="font-bold text-sm text-[#0F172A]">RemitDesk AI — Challenge C</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  AI Freelance Invoice, Milestone &amp; Cross-Border Tax Readiness Copilot. Not legal, CA, or tax advice.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium">
              {FOOTER_NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="text-slate-600 hover:text-[#059669] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
            <span>All sample records are Synthetic Demo Data. Zero real PII, NID, TIN, or bank numbers.</span>
            <span>All financial forecasts are labeled Projection. Hosting: Configurable BD/SG Regional Deployment.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
