import type { ReactNode } from 'react';

type Tone = 'slate' | 'emerald' | 'amber' | 'red' | 'ink';

const TONE_CLASSES: Record<Tone, string> = {
  slate: 'bg-slate-50 text-slate-700 border-slate-200',
  emerald: 'bg-emerald-50 text-[#047857] border-emerald-200/80',
  amber: 'bg-amber-50 text-[#B45309] border-amber-200/80',
  red: 'bg-red-50 text-[#B91C1C] border-red-200/80',
  ink: 'bg-[#0F172A] text-white border-[#0F172A]',
};

const DOT_CLASSES: Record<Tone, string> = {
  slate: 'bg-slate-400',
  emerald: 'bg-[#059669]',
  amber: 'bg-[#D97706]',
  red: 'bg-[#DC2626]',
  ink: 'bg-emerald-400',
};

export function Badge({
  children,
  tone = 'slate',
  dot = false,
  className = '',
}: {
  children: ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold tracking-tight border whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_CLASSES[tone]}`} aria-hidden="true" />}
      {children}
    </span>
  );
}

export function SyntheticDemoBadge() {
  return (
    <Badge tone="amber" dot>
      Synthetic Demo Data
    </Badge>
  );
}

export function ProjectionBadge() {
  return <Badge tone="slate">Projection</Badge>;
}

export function FallbackModeBadge() {
  return (
    <Badge tone="amber" dot>
      AI Unavailable — Deterministic Fallback Mode
    </Badge>
  );
}

export function RuleTag({ id }: { id: string }) {
  return (
    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-slate-100 text-[#0F172A] border border-slate-300/80">
      {id}
    </span>
  );
}
