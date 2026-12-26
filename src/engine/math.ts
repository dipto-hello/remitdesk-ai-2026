import type {
  AgingBucket,
  LateFeeInput,
  LateFeeResult,
  PayoutError,
  PayoutInput,
  PayoutResult,
  RailComparisonRow,
  RailName,
  RuleId,
} from '../types/domain';
import { formatBps } from './format';

export const RAIL_PRESETS: Array<{
  rail: RailName;
  label: string;
  rail_fee_bps: number;
  flat_wire_cents: number;
  fx_spread_bps: number;
}> = [
  { rail: 'Payoneer', label: 'Payoneer (3.00% + 2.50% FX)', rail_fee_bps: 300, flat_wire_cents: 0, fx_spread_bps: 250 },
  { rail: 'Wise', label: 'Wise (0.60% + 0.45% FX)', rail_fee_bps: 60, flat_wire_cents: 0, fx_spread_bps: 45 },
  { rail: 'SWIFT', label: 'SWIFT (US$35 flat + 1.20% FX)', rail_fee_bps: 0, flat_wire_cents: 3500, fx_spread_bps: 120 },
];

export function calculatePayout(
  input: PayoutInput,
  fxCapBps = 350,
  r03Enabled = true
): PayoutResult | PayoutError {
  const {
    gross_usd_cents,
    rail_fee_bps,
    flat_wire_cents,
    mid_market_paisa_per_usd,
    fx_spread_bps,
  } = input;

  if (
    !Number.isInteger(gross_usd_cents) ||
    !Number.isInteger(rail_fee_bps) ||
    !Number.isInteger(flat_wire_cents) ||
    !Number.isInteger(mid_market_paisa_per_usd) ||
    !Number.isInteger(fx_spread_bps)
  ) {
    return {
      ok: false,
      error: 'R-06 Bounds: All payout inputs must be integer minor units (cents, paisa, bps).',
      rule_ids: ['R-06'],
    };
  }

  if (gross_usd_cents <= 0) {
    return {
      ok: false,
      error: 'R-06 Bounds: Gross USD amount must be greater than 0 cents.',
      rule_ids: ['R-06'],
    };
  }

  if (mid_market_paisa_per_usd <= 0) {
    return {
      ok: false,
      error: 'R-06 Bounds: Mid-market FX rate must be greater than 0 paisa/USD.',
      rule_ids: ['R-06'],
    };
  }

  if (rail_fee_bps < 0 || rail_fee_bps >= 5000) {
    return {
      ok: false,
      error: 'R-06 Bounds: Rail fee must be between 0 and 4,999 bps (<50%).',
      rule_ids: ['R-06'],
    };
  }

  if (fx_spread_bps < 0 || fx_spread_bps >= 5000) {
    return {
      ok: false,
      error: 'R-06 Bounds: FX spread must be between 0 and 4,999 bps (<50%).',
      rule_ids: ['R-06'],
    };
  }

  if (flat_wire_cents < 0) {
    return {
      ok: false,
      error: 'R-06 Bounds: Flat wire fee cannot be negative.',
      rule_ids: ['R-06'],
    };
  }

  // Rule 1 exact deterministic integer formulas
  const rail_fee_cents = Math.round((gross_usd_cents * rail_fee_bps) / 10000);
  const net_before_flat = gross_usd_cents - rail_fee_cents;

  if (flat_wire_cents >= net_before_flat) {
    return {
      ok: false,
      error: 'R-06 Bounds: Flat wire fee must be strictly less than net USD after rail fee.',
      rule_ids: ['R-06'],
    };
  }

  const net_usd_cents = net_before_flat - flat_wire_cents;
  const effective_rate_paisa = Math.round((mid_market_paisa_per_usd * (10000 - fx_spread_bps)) / 10000);
  const mid_market_bdt_paisa = Math.round((net_usd_cents * mid_market_paisa_per_usd) / 100);
  const net_bdt_paisa = Math.round((net_usd_cents * effective_rate_paisa) / 100);
  const fx_spread_loss_paisa = mid_market_bdt_paisa - net_bdt_paisa;
  const gross_mid_market_bdt_paisa = Math.round((gross_usd_cents * mid_market_paisa_per_usd) / 100);
  const total_leakage_paisa = gross_mid_market_bdt_paisa - net_bdt_paisa;
  const total_leakage_bps =
    gross_mid_market_bdt_paisa > 0
      ? Math.round((total_leakage_paisa * 10000) / gross_mid_market_bdt_paisa)
      : 0;

  const combined_fee_and_spread_bps = rail_fee_bps + fx_spread_bps;
  const fxCapExceeded = r03Enabled && combined_fee_and_spread_bps > fxCapBps;

  const warnings: string[] = [];
  const rule_ids: RuleId[] = [];
  if (fxCapExceeded) {
    rule_ids.push('R-03');
    warnings.push(
      `Combined fee + FX spread (${formatBps(combined_fee_and_spread_bps)}) exceeds admin cap (${formatBps(fxCapBps)}). Compare Wise/SWIFT before encashment.`
    );
  }

  return {
    ok: true,
    gross_usd_cents,
    rail_fee_cents,
    flat_wire_cents,
    net_usd_cents,
    mid_market_paisa_per_usd,
    effective_rate_paisa,
    mid_market_bdt_paisa,
    gross_mid_market_bdt_paisa,
    net_bdt_paisa,
    fx_spread_loss_paisa,
    total_leakage_paisa,
    total_leakage_bps,
    combined_fee_and_spread_bps,
    fxCapExceeded,
    warnings,
    rule_ids,
  };
}

export function compareRails(
  gross_usd_cents: number,
  mid_market_paisa_per_usd: number,
  fxCapBps = 350,
  r03Enabled = true
): RailComparisonRow[] {
  const rows: RailComparisonRow[] = [];
  for (const preset of RAIL_PRESETS) {
    const result = calculatePayout(
      {
        gross_usd_cents,
        rail_fee_bps: preset.rail_fee_bps,
        flat_wire_cents: preset.flat_wire_cents,
        mid_market_paisa_per_usd,
        fx_spread_bps: preset.fx_spread_bps,
      },
      fxCapBps,
      r03Enabled
    );
    if (result.ok) {
      rows.push({
        rail: preset.rail,
        label: preset.label,
        rail_fee_bps: preset.rail_fee_bps,
        flat_wire_cents: preset.flat_wire_cents,
        fx_spread_bps: preset.fx_spread_bps,
        result,
      });
    }
  }
  // Neutral ranking strictly by highest deterministic net BDT credit
  return rows.sort((a, b) => b.result.net_bdt_paisa - a.result.net_bdt_paisa);
}

export function getAgingBucket(days_overdue: number): AgingBucket {
  if (days_overdue <= 0) return 'Current';
  if (days_overdue <= 15) return '1-15d';
  if (days_overdue <= 30) return '16-30d';
  if (days_overdue <= 60) return '31-60d';
  return '60+d';
}

export function calculateLateFee(input: LateFeeInput): LateFeeResult | PayoutError {
  const grace_days = input.grace_days ?? 5;
  const monthly_rate_bps = input.monthly_rate_bps ?? 150;
  const max_cap_bps = input.max_cap_bps ?? 1000;
  const { invoice_cents, days_overdue } = input;

  if (
    !Number.isInteger(invoice_cents) ||
    !Number.isInteger(days_overdue) ||
    !Number.isInteger(grace_days) ||
    !Number.isInteger(monthly_rate_bps) ||
    !Number.isInteger(max_cap_bps) ||
    invoice_cents <= 0 ||
    days_overdue < 0 ||
    grace_days < 0 ||
    monthly_rate_bps < 0 ||
    max_cap_bps < 0
  ) {
    return {
      ok: false,
      error: 'R-06 Bounds: Late fee inputs must be valid non-negative integers with invoice_cents > 0.',
      rule_ids: ['R-06'],
    };
  }

  const billable_days = Math.max(0, days_overdue - grace_days);
  const months = billable_days > 0 ? Math.ceil(billable_days / 30) : 0;
  const late_fee_cents =
    billable_days > 0
      ? Math.min(
          Math.round((invoice_cents * monthly_rate_bps * months) / 10000),
          Math.round((invoice_cents * max_cap_bps) / 10000)
        )
      : 0;

  return {
    ok: true,
    invoice_cents,
    days_overdue,
    grace_days,
    billable_days,
    months,
    monthly_rate_bps,
    max_cap_bps,
    late_fee_cents,
    aging_bucket: getAgingBucket(days_overdue),
  };
}

export interface DeductibleInput {
  amount_paisa: number;
  business_use_bps: number;
  annual_claim_bps: number;
  has_proof: boolean;
  deductible_eligible: boolean;
}

export function calculateDeductibleExpense(input: DeductibleInput): number {
  const { amount_paisa, business_use_bps, annual_claim_bps, has_proof, deductible_eligible } = input;

  if (!Number.isInteger(amount_paisa) || amount_paisa <= 0) {
    throw new RangeError('R-06 Bounds: Expense amount_paisa must be a positive integer.');
  }
  if (
    !Number.isInteger(business_use_bps) ||
    business_use_bps < 0 ||
    business_use_bps > 10000 ||
    !Number.isInteger(annual_claim_bps) ||
    annual_claim_bps < 0 ||
    annual_claim_bps > 10000
  ) {
    throw new RangeError('R-06 Bounds: Expense bps values must be integers between 0 and 10000.');
  }

  return deductible_eligible && has_proof
    ? Math.round((amount_paisa * business_use_bps * annual_claim_bps) / 1e8)
    : 0;
}
