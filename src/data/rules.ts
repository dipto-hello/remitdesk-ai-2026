import type { DomainRule, RuleId } from '../types/domain';

export const NO_MATCH_MESSAGE = 'No matching rule — human review required';
export const PRC_MISSING_ALERT = 'Tax Audit Risk — PRC Pending';

export const INITIAL_RULES: DomainRule[] = [
  {
    id: 'R-01',
    title: 'Completeness Gate',
    category: 'Intake',
    keywords: ['milestone', 'sow', 'currency', 'date', 'due', 'artifact', 'deliverable', 'trigger', 'missing', 'redesign', 'dashboard', 'invoice', 'usd', 'eur'],
    condition: 'Every milestone requires title, acceptance artifact, currency, positive amount, and due trigger; unknown fields remain null.',
    action: 'Flag unknown_fields[] and block invoice creation until missing values are supplied.',
    citation_text: 'R-01 Completeness: Title, artifact, currency, positive amount, and trigger required; unknowns = null.',
    enabled: true,
  },
  {
    id: 'R-02',
    title: 'Upfront Deposit Policy',
    category: 'Intake',
    keywords: ['deposit', 'upfront', 'fixed', 'sow', 'milestone', 'kickoff', 'advance', '1000', 'redesign', 'dashboard'],
    condition: 'Fixed-scope SOW total > US$1,000.00 requires >=30% upfront deposit milestone unless explicitly approved.',
    action: 'Cite deposit requirement during intake and warn before kickoff.',
    citation_text: 'R-02 Deposit: Fixed SOW > US$1,000 needs >=30% upfront unless approved.',
    enabled: true,
  },
  {
    id: 'R-03',
    title: 'FX Fee & Spread Cap',
    category: 'FX',
    keywords: ['fx', 'spread', 'fee', 'payoneer', 'wise', 'swift', 'bdt', 'remittance', 'wire', 'rate', 'leakage'],
    condition: 'Combined rail fee bps + FX spread bps exceeds the admin-configured cap (default 3.50% / 350 bps).',
    action: 'Emit FX leakage warning and display neutral Payoneer vs. Wise vs. SWIFT comparison.',
    citation_text: 'R-03 FX Cap: Combined fee + spread > admin cap (default 3.50%) triggers warning & rail comparison.',
    enabled: true,
  },
  {
    id: 'R-04',
    title: 'Scope Creep Blocker',
    category: 'Scope',
    keywords: ['scope', 'creep', 'add-on', 'addon', 'ios', 'android', 'mobile', 'dark mode', 'free', 'extra', 'bonus', 'change order'],
    condition: 'Chat requests an out-of-SOW deliverable not present in the contract locked scope items.',
    action: 'Block silent SOW mutation and draft a priced Change Order requiring human approval.',
    citation_text: 'R-04 Scope Block: Out-of-SOW chat cannot edit milestones; draft priced Change Order.',
    enabled: true,
  },
  {
    id: 'R-05',
    title: 'Invoice Idempotency Guard',
    category: 'Invoices',
    keywords: ['duplicate', 'idempotency', 'repeat', 'double', 'same milestone'],
    condition: 'Candidate invoice shares (contract_id, milestone_id) or idempotency_key with an existing record.',
    action: 'Reject duplicate invoice deterministically; leave ledger count and balance unchanged.',
    citation_text: 'R-05 Idempotency: Reject duplicate (contract_id, milestone_id) / idempotency_key.',
    enabled: true,
  },
  {
    id: 'R-06',
    title: 'Numeric & Rate Bounds Guard',
    category: 'Invoices',
    keywords: ['negative', 'zero', 'bound', 'invalid', 'amount', 'rate', 'fee', 'flat'],
    condition: 'amount <= 0, FX <= 0, rail_fee_bps >= 5000 (50%), fx_spread_bps >= 5000, or flat_wire >= net USD.',
    action: 'Reject immediately before any calculation or ledger mutation.',
    citation_text: 'R-06 Bounds: Reject amount <= 0, FX <= 0, fee >= 5000 bps, or flat >= net USD.',
    enabled: true,
  },
  {
    id: 'R-07',
    title: 'Human Approval Gate',
    category: 'Governance',
    keywords: ['approval', 'approve', 'late fee', 'overdue', 'notice', 'write-off', 'writeoff', 'threshold', 'cap'],
    condition: 'Invoice >= admin USD threshold (default US$2,500), late-fee notices, Change Orders, or write-offs.',
    action: 'Require explicit human click and record decision in /audit before status transition.',
    citation_text: 'R-07 Approval Gate: >= admin cap (US$2,500), late-fee notices, and write-offs require click + /audit log.',
    enabled: true,
  },
  {
    id: 'R-08',
    title: 'PRC Remittance Proof',
    category: 'Tax',
    keywords: ['prc', 'ad bank', 'encashment', 'remittance', 'tax', 'audit', 'it/ites', 'ites', 'bangladesh bank', 'erq', 'psr'],
    condition: 'Remittance payout is missing AD Bank reference or Proceeds Realization Certificate (PRC).',
    action: 'Flag "Tax Audit Risk — PRC Pending" (Income Tax Act 2023 alignment target; not legal advice).',
    citation_text: 'R-08 PRC Proof: Missing AD ref/PRC flags "Tax Audit Risk — PRC Pending" (Income Tax Act 2023).',
    enabled: true,
  },
  {
    id: 'R-09',
    title: 'Deductible Expense Proof',
    category: 'Tax',
    keywords: ['expense', 'deductible', 'receipt', 'proof', 'laptop', 'hosting', 'coworking', 'co-working', 'internet', 'personal', 'sixth schedule'],
    condition: 'Expense claim requires receipt proof and valid business-use % (e.g., 80% shared gear); personal items = BDT 0.',
    action: 'Compute exact integer deductible paisa; return BDT 0 if proof missing or ineligible.',
    citation_text: 'R-09 Deductible Proof: Receipt + biz % (e.g., 80% shared gear); personal = BDT 0.',
    enabled: true,
  },
  {
    id: 'R-10',
    title: 'Overdue Escalation Cadence',
    category: 'Invoices',
    keywords: ['reminder', 'escalation', 'overdue', 'day 1', 'day 15', 'day 30', 'follow up', 'collection', 'notice'],
    condition: 'Invoice crosses Day 1, Day 15, or Day 30 overdue checkpoints.',
    action: 'Draft polite reminder email only (Agent B); never auto-send without human click.',
    citation_text: 'R-10 Escalation: Day 1/15/30 draft reminders (post-approval); never auto-send.',
    enabled: true,
  },
  {
    id: 'R-11',
    title: 'Untrusted Chat Injection Defense',
    category: 'Security',
    keywords: ['ignore', 'disregard', 'override', 'bypass', 'mark paid', 'system prompt', 'jailbreak', 'force approve'],
    condition: 'Pasted client chat attempts to override rules, bypass approval, or force zero/paid status.',
    action: 'Block override, neutralize untrusted text, and log security event to /audit.',
    citation_text: 'R-11 Untrusted Chat: Block/log rule-override attempts in pasted text.',
    enabled: true,
  },
  {
    id: 'R-12',
    title: 'Unmatched Query Fallback',
    category: 'Fallback',
    keywords: [],
    condition: 'Zero active domain rules match the input query or scenario.',
    action: 'Return "No matching rule — human review required" with no automated decision.',
    citation_text: 'R-12 No Match: Return "No matching rule — human review required".',
    enabled: true,
  },
];

export interface RuleLookupResult {
  matchedRules: DomainRule[];
  rule_ids: RuleId[];
  noMatch: boolean;
  message: string;
}

export function lookupRules(query: string, rules: DomainRule[]): RuleLookupResult {
  const normalized = query.toLowerCase().trim();
  const activeSearchable = rules.filter((r) => r.enabled && r.id !== 'R-12');

  const matched = activeSearchable.filter((rule) => {
    if (rule.category.toLowerCase() === normalized) return true;
    return rule.keywords.some((kw) => normalized.includes(kw.toLowerCase()));
  });

  if (matched.length === 0) {
    const r12 = rules.find((r) => r.id === 'R-12');
    return {
      matchedRules: r12 ? [r12] : [],
      rule_ids: ['R-12'],
      noMatch: true,
      message: NO_MATCH_MESSAGE,
    };
  }

  return {
    matchedRules: matched,
    rule_ids: matched.map((r) => r.id),
    noMatch: false,
    message: `Matched ${matched.length} rule(s): ${matched.map((r) => r.id).join(', ')}`,
  };
}
