import { describe, expect, it } from 'vitest';
import { runAllEvaluations } from '../../ai/evalSuite';
import { INITIAL_RULES } from '../../data/rules';
import { DEFAULT_POLICY, createInitialState } from '../../data/seeds';
import { evaluatePrcStatus, validateNewInvoice } from '../guards';
import {
  calculateDeductibleExpense,
  calculateLateFee,
  calculatePayout,
  compareRails,
  getAgingBucket,
} from '../math';
import { canEditInvoiceTotals, validateInvoiceTransition } from '../stateMachine';

describe('Rule 1: Net BDT & FX Spread Integer Math', () => {
  it('matches the worked US$2,400 Payoneer example to the exact paisa', () => {
    const res = calculatePayout({
      gross_usd_cents: 240000,
      rail_fee_bps: 300,
      flat_wire_cents: 0,
      mid_market_paisa_per_usd: 12000,
      fx_spread_bps: 250,
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.rail_fee_cents).toBe(7200); // US$72.00
    expect(res.net_usd_cents).toBe(232800); // US$2,328.00
    expect(res.effective_rate_paisa).toBe(11700); // BDT 117.00/USD
    expect(res.mid_market_bdt_paisa).toBe(27936000); // BDT 279,360.00
    expect(res.net_bdt_paisa).toBe(27237600); // BDT 272,376.00
    expect(res.fx_spread_loss_paisa).toBe(698400); // BDT 6,984.00
    expect(res.gross_mid_market_bdt_paisa).toBe(28800000); // BDT 288,000.00
    expect(res.total_leakage_paisa).toBe(1562400); // BDT 15,624.00
    expect(res.total_leakage_bps).toBe(543); // 5.43%
    expect(res.fxCapExceeded).toBe(true);
    expect(res.rule_ids).toContain('R-03');
  });

  it('respects R-03 disabled toggle', () => {
    const res = calculatePayout(
      {
        gross_usd_cents: 240000,
        rail_fee_bps: 300,
        flat_wire_cents: 0,
        mid_market_paisa_per_usd: 12000,
        fx_spread_bps: 250,
      },
      350,
      false
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.fxCapExceeded).toBe(false);
    expect(res.rule_ids).not.toContain('R-03');
  });

  it('enforces R-06 boundary rejections', () => {
    expect(
      calculatePayout({
        gross_usd_cents: -500,
        rail_fee_bps: 100,
        flat_wire_cents: 0,
        mid_market_paisa_per_usd: 12000,
        fx_spread_bps: 100,
      }).ok
    ).toBe(false);

    expect(
      calculatePayout({
        gross_usd_cents: 100000,
        rail_fee_bps: 100,
        flat_wire_cents: 0,
        mid_market_paisa_per_usd: 0,
        fx_spread_bps: 100,
      }).ok
    ).toBe(false);

    expect(
      calculatePayout({
        gross_usd_cents: 100000,
        rail_fee_bps: 5000,
        flat_wire_cents: 0,
        mid_market_paisa_per_usd: 12000,
        fx_spread_bps: 0,
      }).ok
    ).toBe(false);

    expect(
      calculatePayout({
        gross_usd_cents: 10000,
        rail_fee_bps: 0,
        flat_wire_cents: 10000,
        mid_market_paisa_per_usd: 12000,
        fx_spread_bps: 0,
      }).ok
    ).toBe(false);
  });

  it('compares Payoneer, Wise, and SWIFT neutrally by highest net BDT', () => {
    const rows = compareRails(240000, 12000);
    expect(rows).toHaveLength(3);
    expect(rows[0].result.net_bdt_paisa).toBeGreaterThanOrEqual(rows[1].result.net_bdt_paisa);
    expect(rows[1].result.net_bdt_paisa).toBeGreaterThanOrEqual(rows[2].result.net_bdt_paisa);
  });
});

describe('Rule 2: Aging & Late Fee Math', () => {
  it('matches worked INV-2026-004 example (US$4,800, 35d overdue, 5d grace -> US$72.00)', () => {
    const res = calculateLateFee({
      invoice_cents: 480000,
      days_overdue: 35,
      grace_days: 5,
      monthly_rate_bps: 150,
      max_cap_bps: 1000,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.billable_days).toBe(30);
    expect(res.months).toBe(1);
    expect(res.late_fee_cents).toBe(7200);
    expect(res.aging_bucket).toBe('31-60d');
  });

  it('returns 0 during grace period and clamps at 10% cap', () => {
    const grace = calculateLateFee({ invoice_cents: 100000, days_overdue: 5, grace_days: 5 });
    expect(grace.ok && grace.late_fee_cents === 0).toBe(true);

    const capped = calculateLateFee({
      invoice_cents: 100000,
      days_overdue: 365,
      grace_days: 5,
      monthly_rate_bps: 150,
      max_cap_bps: 1000,
    });
    expect(capped.ok && capped.late_fee_cents === 10000).toBe(true);
  });

  it('assigns aging buckets accurately', () => {
    expect(getAgingBucket(0)).toBe('Current');
    expect(getAgingBucket(10)).toBe('1-15d');
    expect(getAgingBucket(20)).toBe('16-30d');
    expect(getAgingBucket(35)).toBe('31-60d');
    expect(getAgingBucket(75)).toBe('60+d');
  });
});

describe('Rule 3: Deductible Expense Math', () => {
  it('matches BDT 120,000 laptop x 80% biz x 30% claim = BDT 28,800', () => {
    const deductible = calculateDeductibleExpense({
      amount_paisa: 12000000,
      business_use_bps: 8000,
      annual_claim_bps: 3000,
      has_proof: true,
      deductible_eligible: true,
    });
    expect(deductible).toBe(2880000);
  });

  it('returns 0 when missing proof or ineligible', () => {
    expect(
      calculateDeductibleExpense({
        amount_paisa: 4500000,
        business_use_bps: 8000,
        annual_claim_bps: 10000,
        has_proof: false,
        deductible_eligible: true,
      })
    ).toBe(0);

    expect(
      calculateDeductibleExpense({
        amount_paisa: 4500000,
        business_use_bps: 0,
        annual_claim_bps: 0,
        has_proof: true,
        deductible_eligible: false,
      })
    ).toBe(0);
  });
});

describe('Rule 4: Invoice State Machine & Guards', () => {
  it('blocks forbidden transitions and immutable reconciled edits', () => {
    expect(
      validateInvoiceTransition({ id: 'I1', status: 'Draft' }, 'Paid_Pending_PRC').allowed
    ).toBe(false);
    expect(
      validateInvoiceTransition({ id: 'I1', status: 'Draft' }, 'Written_Off').allowed
    ).toBe(false);
    expect(
      validateInvoiceTransition({ id: 'I2', status: 'Overdue' }, 'Issued_Notice_Demo', {
        humanApproved: false,
      }).allowed
    ).toBe(false);
    expect(
      validateInvoiceTransition({ id: 'I2', status: 'Overdue' }, 'Issued_Notice_Demo', {
        humanApproved: true,
      }).allowed
    ).toBe(true);
    expect(canEditInvoiceTotals({ status: 'Reconciled_PRC_Verified' })).toBe(false);
    expect(
      validateInvoiceTransition({ id: 'I6', status: 'Reconciled_PRC_Verified' }, 'Draft').allowed
    ).toBe(false);
  });

  it('enforces R-05 duplicate and R-06 negative invoice guards', () => {
    const state = createInitialState();
    const dup = validateNewInvoice(
      {
        contract_id: 'CTR-2026-003',
        milestone_id: 'MS-005',
        idempotency_key: 'idem-CTR-2026-003-MS-005',
        amount_cents: 240000,
      },
      state.invoices,
      DEFAULT_POLICY
    );
    expect(dup.allowed).toBe(false);
    expect(dup.rule_ids).toContain('R-05');

    const neg = validateNewInvoice(
      {
        contract_id: 'CTR-2026-001',
        milestone_id: 'MS-99',
        idempotency_key: 'idem-neg',
        amount_cents: -500,
      },
      state.invoices,
      DEFAULT_POLICY
    );
    expect(neg.allowed).toBe(false);
    expect(neg.rule_ids).toContain('R-06');
  });
});

describe('Seeded Data Integrity & 10-Case AI Eval Suite', () => {
  it('contains exactly 19 seeded records across 4 tables (with 2 missing PRCs)', () => {
    const state = createInitialState();
    expect(state.contracts).toHaveLength(4);
    expect(state.milestones).toHaveLength(6);
    expect(state.invoices).toHaveLength(6);
    expect(state.remittance_payouts).toHaveLength(4);
    expect(state.tax_expenses).toHaveLength(5);
    expect(
      state.contracts.length +
        state.invoices.length +
        state.remittance_payouts.length +
        state.tax_expenses.length
    ).toBe(19);

    const missingPrcs = state.remittance_payouts.filter((p) => !evaluatePrcStatus(p).verified);
    expect(missingPrcs).toHaveLength(2);
    expect(state.tax_expenses.filter((e) => !e.deductible_eligible)).toHaveLength(1);
  });

  it('passes all 10 evaluation cases (E1–E10)', () => {
    const results = runAllEvaluations(INITIAL_RULES, DEFAULT_POLICY);
    expect(results).toHaveLength(10);
    for (const c of results) {
      expect(c.passed, `${c.id} failed: expected="${c.expected}" actual="${c.actual}"`).toBe(true);
    }
  });

  it('clones initial state cleanly so rule toggles never leak across resets', () => {
    const s1 = createInitialState();
    s1.rules[2].enabled = false;
    s1.policy.approvalThresholdUsdCents = 150000;
    const s2 = createInitialState();
    expect(s2.rules[2].enabled).toBe(true);
    expect(INITIAL_RULES[2].enabled).toBe(true);
    expect(s2.policy.approvalThresholdUsdCents).toBe(250000);
  });

  it('shows exact Wise vs Payoneer net BDT savings on US$2,400', () => {
    const rows = compareRails(240000, 12000);
    const wise = rows.find((r) => r.rail === 'Wise');
    const payoneer = rows.find((r) => r.rail === 'Payoneer');
    expect(wise).toBeDefined();
    expect(payoneer).toBeDefined();
    expect(wise!.result.net_bdt_paisa - payoneer!.result.net_bdt_paisa).toBeGreaterThan(0);
    expect(payoneer!.result.net_bdt_paisa).toBe(27237600);
  });
});
