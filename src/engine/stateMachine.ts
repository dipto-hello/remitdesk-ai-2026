import type { Invoice, InvoiceStatus, RuleId } from '../types/domain';

export const ALLOWED_TRANSITIONS: Record<InvoiceStatus, InvoiceStatus[]> = {
  Draft: ['Pending_Approval'],
  Pending_Approval: ['Issued'],
  Issued: ['Overdue', 'Paid_Pending_PRC'],
  Overdue: ['Issued_Notice_Demo', 'Paid_Pending_PRC', 'Written_Off'],
  Issued_Notice_Demo: ['Paid_Pending_PRC', 'Written_Off'],
  Paid_Pending_PRC: ['Reconciled_PRC_Verified'],
  Reconciled_PRC_Verified: [],
  Written_Off: [],
};

export interface TransitionContext {
  humanApproved?: boolean;
  prcRef?: string | null;
}

export interface TransitionDecision {
  allowed: boolean;
  reason: string;
  rule_ids: RuleId[];
}

export function canEditInvoiceTotals(invoice: Pick<Invoice, 'status'>): boolean {
  return invoice.status !== 'Reconciled_PRC_Verified';
}

export function validateInvoiceTransition(
  invoice: Pick<Invoice, 'id' | 'status'>,
  targetStatus: InvoiceStatus,
  ctx: TransitionContext = {}
): TransitionDecision {
  if (invoice.status === 'Reconciled_PRC_Verified') {
    return {
      allowed: false,
      reason: `Rule 4 violation: ${invoice.id} is Reconciled_PRC_Verified and immutable.`,
      rule_ids: ['R-08'],
    };
  }

  const allowedTargets = ALLOWED_TRANSITIONS[invoice.status];
  if (!allowedTargets.includes(targetStatus)) {
    return {
      allowed: false,
      reason: `Rule 4 violation: Transition ${invoice.status} -> ${targetStatus} is forbidden.`,
      rule_ids: ['R-07'],
    };
  }

  if (
    (targetStatus === 'Issued_Notice_Demo' || targetStatus === 'Written_Off') &&
    !ctx.humanApproved
  ) {
    return {
      allowed: false,
      reason: `R-07 Approval Gate: ${invoice.status} -> ${targetStatus} requires explicit human approval and /audit log.`,
      rule_ids: ['R-07'],
    };
  }

  if (targetStatus === 'Reconciled_PRC_Verified' && !ctx.prcRef?.trim()) {
    return {
      allowed: false,
      reason: 'R-08 PRC Proof: Cannot reconcile to Reconciled_PRC_Verified without an AD Bank PRC reference.',
      rule_ids: ['R-08'],
    };
  }

  return {
    allowed: true,
    reason: `Allowed transition: ${invoice.status} -> ${targetStatus}.`,
    rule_ids:
      targetStatus === 'Issued_Notice_Demo' || targetStatus === 'Written_Off'
        ? ['R-07']
        : targetStatus === 'Reconciled_PRC_Verified'
          ? ['R-08']
          : [],
  };
}
