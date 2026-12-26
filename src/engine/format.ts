// Pure integer-unit formatting utilities — zero floating-point money math.

function formatGroupedInt(value: number): string {
  const abs = Math.abs(Math.trunc(value));
  const str = String(abs);
  const grouped = str.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return value < 0 ? `-${grouped}` : grouped;
}

export function formatUsdCents(cents: number): string {
  if (!Number.isFinite(cents)) return 'US$0.00';
  const rounded = Math.trunc(cents);
  const negative = rounded < 0;
  const abs = Math.abs(rounded);
  const dollars = Math.trunc(abs / 100);
  const rem = String(abs % 100).padStart(2, '0');
  return `${negative ? '-' : ''}US$${formatGroupedInt(dollars)}.${rem}`;
}

export function formatBdtPaisa(paisa: number): string {
  if (!Number.isFinite(paisa)) return 'BDT 0.00';
  const rounded = Math.trunc(paisa);
  const negative = rounded < 0;
  const abs = Math.abs(rounded);
  const taka = Math.trunc(abs / 100);
  const rem = String(abs % 100).padStart(2, '0');
  return `${negative ? '-' : ''}BDT ${formatGroupedInt(taka)}.${rem}`;
}

export function formatBdtWhole(paisa: number): string {
  if (!Number.isFinite(paisa)) return 'BDT 0';
  const taka = Math.round(paisa / 100);
  return `BDT ${formatGroupedInt(taka)}`;
}

export function formatBps(bps: number): string {
  if (!Number.isFinite(bps)) return '0.00%';
  const rounded = Math.trunc(bps);
  const negative = rounded < 0;
  const abs = Math.abs(rounded);
  const whole = Math.trunc(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  return `${negative ? '-' : ''}${whole}.${frac}%`;
}

export function formatRatePaisa(paisaPerUsd: number): string {
  return `${formatBdtPaisa(paisaPerUsd)}/USD`;
}
