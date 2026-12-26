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
    <div className="mb-6 overflow-x-auto border-b border-slate-200">
      <div className="flex min-w-max gap-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 px-3.5 py-2.5 text-[13px] font-semibold border-b-2 -mb-px whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-[#059669] text-[#0F172A]'
                    : 'border-transparent text-slate-500 hover:text-[#0F172A] hover:border-slate-300'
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
