import { PRC_MISSING_ALERT } from '../data/rules';
import type { AdminPolicy, Invoice, RemittancePayout, RuleId } from '../types/domain';

export interface NewInvoiceCandidate {
  contract_id: string;
  milestone_id: string;
  idempotency_key: string;
  amount_cents: number;
}

export interface InvoiceGuardResult {
  allowed: boolean;
  approval_required: boolean;
  reason: string;
  rule_ids: RuleId[];
}

export function validateNewInvoice(
  candidate: NewInvoiceCandidate,
  existingInvoices: Invoice[],
  policy: AdminPolicy
): InvoiceGuardResult {
  if (!Number.isInteger(candidate.amount_cents) || candidate.amount_cents <= 0) {
    return {
      allowed: false,
      approval_required: false,
      reason: `R-06 Bounds: Rejected invoice amount (${candidate.amount_cents} cents). Amount must be strictly positive.`,
      rule_ids: ['R-06'],
    };
  }

  const dupKey = existingInvoices.find(
    (inv) => inv.idempotency_key === candidate.idempotency_key
  );
  const dupMilestone = existingInvoices.find(
    (inv) =>
      inv.contract_id === candidate.contract_id &&
      inv.milestone_id === candidate.milestone_id
  );

  if (dupKey || dupMilestone) {
    const matched = dupKey?.id ?? dupMilestone?.id ?? 'existing invoice';
    return {
      allowed: false,
      approval_required: false,
      reason: `R-05 Idempotency: Duplicate (${candidate.contract_id}, ${candidate.milestone_id}) / key "${candidate.idempotency_key}" rejected. Matches ${matched}.`,
      rule_ids: ['R-05'],
    };
  }

  const approval_required = candidate.amount_cents >= policy.approvalThresholdUsdCents;
  return {
    allowed: true,
    approval_required,
    reason: approval_required
      ? `Allowed with R-07 gate: amount >= admin approval threshold.`
      : 'Allowed: passed R-05 idempotency and R-06 bounds checks.',
    rule_ids: approval_required ? ['R-07'] : [],
  };
}

export interface PrcStatusResult {
  verified: boolean;
  label: string;
  rule_ids: RuleId[];
}

export function evaluatePrcStatus(
  payout: Pick<RemittancePayout, 'prc_ref' | 'ad_bank_alias'>
): PrcStatusResult {
  if (!payout.prc_ref || !payout.ad_bank_alias) {
    return {
      verified: false,
      label: PRC_MISSING_ALERT,
      rule_ids: ['R-08'],
    };
  }

  return {
    verified: true,
    label: `PRC Verified (${payout.prc_ref})`,
    rule_ids: [],
  };
}
