import type { ReactNode } from 'react';

type Tone = 'slate' | 'emerald' | 'amber' | 'red' | 'ink';

const TONE_CLASSES: Record<Tone, string> = {
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  emerald: 'bg-emerald-50 text-[#059669] border-emerald-200',
  amber: 'bg-amber-50 text-[#D97706] border-amber-200',
  red: 'bg-red-50 text-[#DC2626] border-red-200',
  ink: 'bg-[#0F172A] text-white border-[#0F172A]',
};

export function Badge({
  children,
  tone = 'slate',
  className = '',
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function SyntheticDemoBadge() {
  return <Badge tone="amber">Synthetic Demo Data</Badge>;
}

export function ProjectionBadge() {
  return <Badge tone="slate">Projection</Badge>;
}

export function FallbackModeBadge() {
  return <Badge tone="amber">AI Unavailable — Deterministic Fallback Mode</Badge>;
}

export function RuleTag({ id }: { id: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-slate-100 text-[#0F172A] border border-slate-300">
      {id}
    </span>
  );
}
