import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShieldCheck, X } from 'lucide-react';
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

export function Layout({ children }: { children: ReactNode }) {
  const { state, dismissBanner } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Dismissible top tour banner (never a blocking modal) */}
      {!state.bannerDismissed && (
        <div className="bg-[#0F172A] text-slate-100 text-xs sm:text-sm">
          <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-3">
            <p className="leading-snug">
              <strong className="text-emerald-300">Open Judge Demo:</strong> Zero login required. Explore{' '}
              <Link to="/features" className="underline text-white hover:text-emerald-200">
                F1–F10 verified flows
              </Link>{' '}
              in &lt;20s. Running in{' '}
              <span className="font-mono text-amber-300">Deterministic Fallback Mode</span> with Synthetic Demo Data.
            </p>
            <button
              type="button"
              aria-label="Dismiss tour banner"
              onClick={dismissBanner}
              className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Sticky navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-xl bg-[#059669] text-white flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div className="leading-tight">
              <span className="block font-bold text-base tracking-tight text-[#0F172A]">
                RemitDesk AI
              </span>
              <span className="block text-[11px] text-slate-500">
                SOW · FX · PRC Tax Copilot
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-[#059669]'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F172A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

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
              <span className="font-bold text-[#0F172A]">RemitDesk AI</span>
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
              <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-2 pb-1">
                Primary
              </p>
              {PRIMARY_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                      isActive ? 'bg-emerald-50 text-[#059669]' : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-2 pt-4 pb-1">
                Governance &amp; Docs
              </p>
              {FOOTER_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded-lg text-sm ${
                      isActive ? 'bg-slate-100 text-[#0F172A] font-medium' : 'text-slate-600 hover:bg-slate-50'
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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 sm:py-8">{children}</main>

      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <p className="font-semibold text-[#0F172A]">RemitDesk AI — Challenge C</p>
              <p className="text-xs text-slate-500 mt-1">
                AI Freelance Invoice, Milestone &amp; Cross-Border Tax Readiness Copilot. Not legal, CA, or tax advice.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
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
