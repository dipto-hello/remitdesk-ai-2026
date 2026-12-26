import { NavLink } from 'react-router-dom';
import { Calculator, FileSpreadsheet, FileText, Landmark, MessageSquareText } from 'lucide-react';

const TABS = [
  { to: '/app', end: true, label: 'F1 Intake & SOW', icon: MessageSquareText },
  { to: '/app/payout', end: false, label: 'F2 Net BDT & FX', icon: Calculator },
  { to: '/app/contracts', end: false, label: 'F3 Scope Guard', icon: FileText },
  { to: '/app/invoices', end: false, label: 'F4/F5 Invoices', icon: FileSpreadsheet },
  { to: '/app/tax', end: false, label: 'F6 PRC & Tax', icon: Landmark },
];

export function WorkspaceSubnav() {
  return (
    <div className="mb-6 overflow-x-auto pb-1">
      <div className="inline-flex min-w-full sm:min-w-0 bg-white border border-slate-200 rounded-xl p-1 gap-1 shadow-xs">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {tab.label}
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}
