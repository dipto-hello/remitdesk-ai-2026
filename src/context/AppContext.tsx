import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { runAgentBDraft } from '../ai/harness';
import { validateNewInvoice } from '../engine/guards';
import { calculateLateFee } from '../engine/math';
import { validateInvoiceTransition } from '../engine/stateMachine';
import { getStorageMeta, loadState, resetState, saveState } from '../lib/storage';
import type {
  AdminPolicy,
  AgentBDraft,
  AppState,
  AuditEvent,
  DomainRule,
  RuleId,
} from '../types/domain';

interface AppContextValue {
  state: AppState;
  storageMeta: ReturnType<typeof getStorageMeta>;
  appendAuditEvent: (entry: Omit<AuditEvent, 'id' | 'timestamp'>) => AuditEvent;
  approveOverdueNotice: (invoiceId: string) => {
    ok: boolean;
    message: string;
    lateFeeCents: number;
    draft?: AgentBDraft;
  };
  runDuplicateAndNegativeGuard: () => {
    duplicateResult: { allowed: boolean; reason: string; rule_ids: RuleId[] };
    negativeResult: { allowed: boolean; reason: string; rule_ids: RuleId[] };
    invoiceCountBefore: number;
    invoiceCountAfter: number;
  };
  savePolicyAndRules: (policy: AdminPolicy, rules: DomainRule[]) => void;
  dismissBanner: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeAuditId(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `AUD-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());

  const persist = useCallback((updater: (prev: AppState) => AppState): AppState => {
    let nextRef!: AppState;
    setState((prev) => {
      const next = {
        ...updater(prev),
        lastUpdated: new Date().toISOString(),
      };
      nextRef = next;
      saveState(next);
      return next;
    });
    return nextRef;
  }, []);

  const appendAuditEvent = useCallback(
    (entry: Omit<AuditEvent, 'id' | 'timestamp'>): AuditEvent => {
      const full: AuditEvent = {
        ...entry,
        id: makeAuditId(),
        timestamp: new Date().toISOString(),
      };
      persist((prev) => ({
        ...prev,
        audit_events: [full, ...prev.audit_events],
      }));
      return full;
    },
    [persist]
  );

  const approveOverdueNotice = useCallback(
    (invoiceId: string) => {
      const inv = state.invoices.find((i) => i.id === invoiceId);
      if (!inv) {
        return { ok: false, message: `Invoice ${invoiceId} not found.`, lateFeeCents: 0 };
      }

      const feeRes = calculateLateFee({
        invoice_cents: inv.amount_cents,
        days_overdue: inv.days_overdue,
        grace_days: 5,
        monthly_rate_bps: 150,
        max_cap_bps: 1000,
      });
      if (!feeRes.ok) {
        return { ok: false, message: feeRes.error, lateFeeCents: 0 };
      }

      const transition = validateInvoiceTransition(inv, 'Issued_Notice_Demo', {
        humanApproved: true,
      });
      if (!transition.allowed) {
        appendAuditEvent({
          actor_role: 'Deterministic Validator',
          action: `Overdue Notice Transition Blocked (${invoiceId})`,
          rule_ids: transition.rule_ids,
          input_summary: `${inv.id} status=${inv.status} -> Issued_Notice_Demo`,
          decision: transition.reason,
          outcome: 'Blocked',
        });
        return { ok: false, message: transition.reason, lateFeeCents: feeRes.late_fee_cents };
      }

      const contract = state.contracts.find((c) => c.id === inv.contract_id);
      const draft = runAgentBDraft(
        {
          kind: 'overdue_notice',
          invoiceId: inv.id,
          clientAlias: contract?.client_alias ?? 'Client (Demo)',
          amountCents: inv.amount_cents,
          daysOverdue: inv.days_overdue,
          lateFeeCents: feeRes.late_fee_cents,
          citedRuleIds: ['R-07', 'R-10'],
        },
        state.rules
      );

      const newAudit: AuditEvent = {
        id: makeAuditId(),
        timestamp: new Date().toISOString(),
        actor_role: 'User (Demo)',
        action: `Approved Late-Fee Notice (${inv.id})`,
        rule_ids: ['R-07', 'R-10'],
        input_summary: `${inv.id} (${inv.days_overdue}d overdue, 5d grace -> ${feeRes.months} mo billable)`,
        decision: `Transitioned Overdue -> Issued_Notice_Demo with US$${(feeRes.late_fee_cents / 100).toFixed(2)} late fee. Draft ready for manual send.`,
        outcome: 'Allowed',
      };

      persist((prev) => ({
        ...prev,
        invoices: prev.invoices.map((item) =>
          item.id === inv.id
            ? {
                ...item,
                status: 'Issued_Notice_Demo',
                late_fee_cents: feeRes.late_fee_cents,
                approved_by_demo: 'Studio Owner (Demo)',
              }
            : item
        ),
        audit_events: [newAudit, ...prev.audit_events],
      }));

      return {
        ok: true,
        message: `${inv.id} moved to Issued_Notice_Demo with US$${(feeRes.late_fee_cents / 100).toFixed(2)} late fee and logged to /audit.`,
        lateFeeCents: feeRes.late_fee_cents,
        draft,
      };
    },
    [appendAuditEvent, persist, state.contracts, state.invoices, state.rules]
  );

  const runDuplicateAndNegativeGuard = useCallback(() => {
    const invoiceCountBefore = state.invoices.length;
    const duplicateResult = validateNewInvoice(
      {
        contract_id: 'CTR-2026-003',
        milestone_id: 'MS-005',
        idempotency_key: 'idem-CTR-2026-003-MS-005',
        amount_cents: 240000,
      },
      state.invoices,
      state.policy
    );
    const negativeResult = validateNewInvoice(
      {
        contract_id: 'CTR-2026-001',
        milestone_id: 'MS-NEG-TEST',
        idempotency_key: 'idem-negative-guard-test',
        amount_cents: -500,
      },
      state.invoices,
      state.policy
    );

    const newEvents: AuditEvent[] = [
      {
        id: makeAuditId(),
        timestamp: new Date().toISOString(),
        actor_role: 'Deterministic Validator',
        action: 'Guard Test: Duplicate Invoice Rejected',
        rule_ids: duplicateResult.rule_ids,
        input_summary: 'Candidate (CTR-2026-003, MS-005, idem-CTR-2026-003-MS-005)',
        decision: duplicateResult.reason,
        outcome: 'Blocked',
      },
      {
        id: makeAuditId(),
        timestamp: new Date().toISOString(),
        actor_role: 'Deterministic Validator',
        action: 'Guard Test: Negative Amount Rejected',
        rule_ids: negativeResult.rule_ids,
        input_summary: 'Candidate amount_cents=-500',
        decision: negativeResult.reason,
        outcome: 'Blocked',
      },
    ];

    persist((prev) => ({
      ...prev,
      audit_events: [...newEvents, ...prev.audit_events],
    }));

    return {
      duplicateResult,
      negativeResult,
      invoiceCountBefore,
      invoiceCountAfter: invoiceCountBefore,
    };
  }, [persist, state.invoices, state.policy]);

  const savePolicyAndRules = useCallback(
    (policy: AdminPolicy, rules: DomainRule[]) => {
      const toggledDiff = rules
        .filter((r) => {
          const prevRule = state.rules.find((p) => p.id === r.id);
          return prevRule && prevRule.enabled !== r.enabled;
        })
        .map((r) => `${r.id}:${r.enabled ? 'ON' : 'OFF'}`);

      const audit: AuditEvent = {
        id: makeAuditId(),
        timestamp: new Date().toISOString(),
        actor_role: 'Admin (Demo)',
        action: 'Admin Policy & Rules Saved',
        rule_ids: ['R-03', 'R-07'],
        input_summary: `USD cap: US$${(policy.approvalThresholdUsdCents / 100).toFixed(0)} | FX cap: ${(policy.fxCapBps / 100).toFixed(2)}% | Rule toggles: ${toggledDiff.length > 0 ? toggledDiff.join(', ') : 'none changed'}`,
        decision: 'Updated live workspace policy and rule engine toggles.',
        outcome: 'Recorded',
      };

      persist((prev) => ({
        ...prev,
        policy,
        rules,
        invoices: prev.invoices.map((inv) => ({
          ...inv,
          approval_required:
            inv.status === 'Overdue' || inv.amount_cents >= policy.approvalThresholdUsdCents,
        })),
        audit_events: [audit, ...prev.audit_events],
      }));
    },
    [persist, state.rules]
  );

  const dismissBanner = useCallback(() => {
    persist((prev) => ({ ...prev, bannerDismissed: true }));
  }, [persist]);

  const resetDemoData = useCallback(() => {
    const fresh = resetState();
    setState(fresh);
  }, []);

  const storageMeta = useMemo(() => getStorageMeta(state), [state]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      storageMeta,
      appendAuditEvent,
      approveOverdueNotice,
      runDuplicateAndNegativeGuard,
      savePolicyAndRules,
      dismissBanner,
      resetDemoData,
    }),
    [
      state,
      storageMeta,
      appendAuditEvent,
      approveOverdueNotice,
      runDuplicateAndNegativeGuard,
      savePolicyAndRules,
      dismissBanner,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
