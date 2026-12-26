export type RuleId =
  | 'R-01'
  | 'R-02'
  | 'R-03'
  | 'R-04'
  | 'R-05'
  | 'R-06'
  | 'R-07'
  | 'R-08'
  | 'R-09'
  | 'R-10'
  | 'R-11'
  | 'R-12';

export type InvoiceStatus =
  | 'Draft'
  | 'Pending_Approval'
  | 'Issued'
  | 'Overdue'
  | 'Issued_Notice_Demo'
  | 'Paid_Pending_PRC'
  | 'Reconciled_PRC_Verified'
  | 'Written_Off';

export type AgingBucket = 'Current' | '1-15d' | '16-30d' | '31-60d' | '60+d';

export type RailName = 'Payoneer' | 'Wise' | 'SWIFT' | 'Upwork';

export interface Contract {
  id: string;
  workspace_id: string;
  client_alias: string;
  client_region: 'US' | 'EU' | 'UK' | 'APAC' | 'OTHER';
  title: string;
  currency: 'USD' | 'EUR' | 'GBP';
  total_cents: number;
  status: 'Draft' | 'Active' | 'Completed' | 'Paused';
  scope_items_json: string[];
  created_at: string;
}

export interface Milestone {
  id: string;
  contract_id: string;
  sequence_no: number;
  title: string;
  acceptance_artifact: string;
  amount_cents: number;
  due_date: string | null;
  status: 'Planned' | 'In_Progress' | 'Delivered' | 'Invoiced' | 'Paid';
}

export interface Invoice {
  id: string;
  contract_id: string;
  milestone_id: string;
  idempotency_key: string;
  amount_cents: number;
  due_date: string;
  days_overdue: number;
  late_fee_cents: number;
  status: InvoiceStatus;
  approval_required: boolean;
  approved_by_demo: string | null;
  created_at: string;
}

export interface RemittancePayout {
  id: string;
  invoice_id: string;
  rail: RailName;
  gross_usd_cents: number;
  rail_fee_bps: number;
  flat_wire_cents: number;
  mid_market_paisa_per_usd: number;
  fx_spread_bps: number;
  net_bdt_paisa: number;
  ad_bank_alias: string | null;
  prc_ref: string | null;
  encashment_date: string | null;
}

export interface TaxExpense {
  id: string;
  fiscal_year: string;
  category: string;
  vendor_alias: string;
  amount_paisa: number;
  business_use_bps: number;
  annual_claim_bps: number;
  has_proof: boolean;
  deductible_eligible: boolean;
  deductible_paisa: number;
}

export interface DomainRule {
  id: RuleId;
  title: string;
  category: 'Intake' | 'FX' | 'Scope' | 'Invoices' | 'Tax' | 'Governance' | 'Security' | 'Fallback';
  keywords: string[];
  condition: string;
  action: string;
  citation_text: string;
  enabled: boolean;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor_role: 'User (Demo)' | 'Admin (Demo)' | 'Deterministic Validator' | 'Agent A (Fallback)' | 'Agent B (Fallback)' | 'Eval Suite';
  action: string;
  rule_ids: RuleId[];
  input_summary: string;
  decision: string;
  outcome: 'Allowed' | 'Blocked' | 'Warning' | 'Recorded' | 'Passed' | 'Failed';
}

export interface AdminPolicy {
  approvalThresholdUsdCents: number; // default 250000 (US$2,500.00)
  fxCapBps: number; // default 350 (3.50%)
}

export interface ExtractedMilestone {
  title: string;
  amount_cents: number | null;
  due_trigger: string | null;
  evidence_quote: string;
}

export interface AgentAExtraction {
  contract_title: string | null;
  currency: string | null;
  milestones: ExtractedMilestone[];
  scope_creep_detected: boolean;
  unknown_fields: string[];
  rule_ids: RuleId[];
  confidence_note: string;
  warnings: string[];
  blocked_override: boolean;
  mode: 'deterministic_fallback';
}

export interface AgentBDraft {
  subject: string;
  body: string;
  cited_rule_ids: RuleId[];
  human_send_required: true;
  mode: 'deterministic_fallback';
}

export interface EvalCaseResult {
  id: string;
  title: string;
  expected: string;
  actual: string;
  rule_ids: RuleId[];
  passed: boolean;
}

export interface AppState {
  version: number;
  contracts: Contract[];
  milestones: Milestone[];
  invoices: Invoice[];
  remittance_payouts: RemittancePayout[];
  tax_expenses: TaxExpense[];
  rules: DomainRule[];
  audit_events: AuditEvent[];
  policy: AdminPolicy;
  bannerDismissed: boolean;
  lastUpdated: string;
}

export interface PayoutInput {
  gross_usd_cents: number;
  rail_fee_bps: number;
  flat_wire_cents: number;
  mid_market_paisa_per_usd: number;
  fx_spread_bps: number;
}

export interface PayoutResult {
  ok: true;
  gross_usd_cents: number;
  rail_fee_cents: number;
  flat_wire_cents: number;
  net_usd_cents: number;
  mid_market_paisa_per_usd: number;
  effective_rate_paisa: number;
  mid_market_bdt_paisa: number;
  gross_mid_market_bdt_paisa: number;
  net_bdt_paisa: number;
  fx_spread_loss_paisa: number;
  total_leakage_paisa: number;
  total_leakage_bps: number;
  combined_fee_and_spread_bps: number;
  fxCapExceeded: boolean;
  warnings: string[];
  rule_ids: RuleId[];
}

export interface PayoutError {
  ok: false;
  error: string;
  rule_ids: RuleId[];
}

export interface RailComparisonRow {
  rail: RailName;
  label: string;
  rail_fee_bps: number;
  flat_wire_cents: number;
  fx_spread_bps: number;
  result: PayoutResult;
}

export interface LateFeeInput {
  invoice_cents: number;
  days_overdue: number;
  grace_days?: number;
  monthly_rate_bps?: number;
  max_cap_bps?: number;
}

export interface LateFeeResult {
  ok: true;
  invoice_cents: number;
  days_overdue: number;
  grace_days: number;
  billable_days: number;
  months: number;
  monthly_rate_bps: number;
  max_cap_bps: number;
  late_fee_cents: number;
  aging_bucket: AgingBucket;
}

export interface FeatureClaim {
  id: string;
  title: string;
  where: string;
  doAction: string;
  seeOutcome: string;
  status: 'Built' | 'Not built';
}
