-- =============================================================================
-- RemitDesk AI — PostgreSQL Schema & Row-Level Security (RLS) Blueprint
-- STATUS: PRODUCTION BLUEPRINT ONLY — NOT AN ACTIVE CLOUD DATABASE.
-- The open browser demo uses src/lib/storage.ts (localStorage + in-memory
-- fallback) with Synthetic Demo Data. Zero real PII, NID, TIN, or bank numbers.
-- Monetary values use integer minor units ONLY (USD cents, BDT paisa).
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. contracts
CREATE TABLE IF NOT EXISTS contracts (
  id              TEXT PRIMARY KEY,
  workspace_id    TEXT NOT NULL,
  client_alias    TEXT NOT NULL,
  client_region   TEXT NOT NULL CHECK (client_region IN ('US', 'EU', 'UK', 'APAC', 'OTHER')),
  title           TEXT NOT NULL,
  currency        TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'EUR', 'GBP')),
  total_cents     BIGINT NOT NULL CHECK (total_cents > 0),
  status          TEXT NOT NULL CHECK (status IN ('Draft', 'Active', 'Completed', 'Paused')),
  scope_items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contracts_workspace ON contracts (workspace_id);

-- 2. milestones
CREATE TABLE IF NOT EXISTS milestones (
  id                  TEXT PRIMARY KEY,
  contract_id         TEXT NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  workspace_id        TEXT NOT NULL,
  sequence_no         INTEGER NOT NULL CHECK (sequence_no > 0),
  title               TEXT NOT NULL,
  acceptance_artifact TEXT NOT NULL,
  amount_cents        BIGINT NOT NULL CHECK (amount_cents > 0),
  due_date            DATE,
  status              TEXT NOT NULL CHECK (status IN ('Planned', 'In_Progress', 'Delivered', 'Invoiced', 'Paid')),
  UNIQUE (contract_id, sequence_no)
);

CREATE INDEX IF NOT EXISTS idx_milestones_workspace ON milestones (workspace_id);

-- 3. invoices
CREATE TABLE IF NOT EXISTS invoices (
  id                TEXT PRIMARY KEY,
  contract_id       TEXT NOT NULL REFERENCES contracts(id) ON DELETE RESTRICT,
  milestone_id      TEXT NOT NULL REFERENCES milestones(id) ON DELETE RESTRICT,
  workspace_id      TEXT NOT NULL,
  idempotency_key   TEXT NOT NULL UNIQUE,
  amount_cents      BIGINT NOT NULL CHECK (amount_cents > 0),
  due_date          DATE NOT NULL,
  days_overdue      INTEGER NOT NULL DEFAULT 0 CHECK (days_overdue >= 0),
  late_fee_cents    BIGINT NOT NULL DEFAULT 0 CHECK (late_fee_cents >= 0),
  status            TEXT NOT NULL CHECK (status IN (
                      'Draft',
                      'Pending_Approval',
                      'Issued',
                      'Overdue',
                      'Issued_Notice_Demo',
                      'Paid_Pending_PRC',
                      'Reconciled_PRC_Verified',
                      'Written_Off'
                    )),
  approval_required BOOLEAN NOT NULL DEFAULT false,
  approved_by_demo  TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (contract_id, milestone_id)
);

CREATE INDEX IF NOT EXISTS idx_invoices_workspace_status ON invoices (workspace_id, status);

-- 4. remittance_payouts
CREATE TABLE IF NOT EXISTS remittance_payouts (
  id                      TEXT PRIMARY KEY,
  invoice_id              TEXT NOT NULL REFERENCES invoices(id) ON DELETE RESTRICT,
  workspace_id            TEXT NOT NULL,
  rail                    TEXT NOT NULL CHECK (rail IN ('Payoneer', 'Wise', 'SWIFT', 'Upwork')),
  gross_usd_cents         BIGINT NOT NULL CHECK (gross_usd_cents > 0),
  rail_fee_bps            INTEGER NOT NULL CHECK (rail_fee_bps >= 0 AND rail_fee_bps < 5000),
  mid_market_paisa_per_usd BIGINT NOT NULL CHECK (mid_market_paisa_per_usd > 0),
  fx_spread_bps           INTEGER NOT NULL CHECK (fx_spread_bps >= 0 AND fx_spread_bps < 5000),
  net_bdt_paisa           BIGINT NOT NULL CHECK (net_bdt_paisa > 0),
  ad_bank_alias           TEXT,
  prc_ref                 TEXT,
  encashment_date         DATE
);

CREATE INDEX IF NOT EXISTS idx_payouts_workspace ON remittance_payouts (workspace_id);

-- 5. tax_expenses
CREATE TABLE IF NOT EXISTS tax_expenses (
  id                  TEXT PRIMARY KEY,
  workspace_id        TEXT NOT NULL,
  fiscal_year         TEXT NOT NULL,
  category            TEXT NOT NULL,
  vendor_alias        TEXT NOT NULL,
  amount_paisa        BIGINT NOT NULL CHECK (amount_paisa > 0),
  business_use_bps    INTEGER NOT NULL CHECK (business_use_bps BETWEEN 0 AND 10000),
  annual_claim_bps    INTEGER NOT NULL CHECK (annual_claim_bps BETWEEN 0 AND 10000),
  has_proof           BOOLEAN NOT NULL DEFAULT false,
  deductible_eligible BOOLEAN NOT NULL DEFAULT false,
  deductible_paisa    BIGINT NOT NULL CHECK (deductible_paisa >= 0)
);

CREATE INDEX IF NOT EXISTS idx_expenses_workspace_fy ON tax_expenses (workspace_id, fiscal_year);

-- 6. domain_rules (R-01..R-12)
CREATE TABLE IF NOT EXISTS domain_rules (
  id            TEXT PRIMARY KEY CHECK (id ~ '^R-(0[1-9]|1[0-2])$'),
  workspace_id  TEXT NOT NULL,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,
  keywords      TEXT[] NOT NULL DEFAULT '{}',
  condition     TEXT NOT NULL,
  action        TEXT NOT NULL,
  citation_text TEXT NOT NULL,
  enabled       BOOLEAN NOT NULL DEFAULT true
);

-- 7. audit_events (append-only in production)
CREATE TABLE IF NOT EXISTS audit_events (
  id            TEXT PRIMARY KEY,
  workspace_id  TEXT NOT NULL,
  timestamp     TIMESTAMPTZ NOT NULL DEFAULT now(),
  actor_role    TEXT NOT NULL,
  action        TEXT NOT NULL,
  rule_ids      TEXT[] NOT NULL DEFAULT '{}',
  input_summary TEXT NOT NULL,
  decision      TEXT NOT NULL,
  outcome       TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_workspace_ts ON audit_events (workspace_id, timestamp DESC);

-- =============================================================================
-- ROW-LEVEL SECURITY (RLS) TENANT ISOLATION BY workspace_id
-- Planned runtime sets: SELECT set_config('app.workspace_id', '<tenant>', true);
-- =============================================================================

ALTER TABLE contracts          ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones         ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices           ENABLE ROW LEVEL SECURITY;
ALTER TABLE remittance_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_expenses       ENABLE ROW LEVEL SECURITY;
ALTER TABLE domain_rules       ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events       ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_contracts ON contracts
  USING (workspace_id = current_setting('app.workspace_id', true))
  WITH CHECK (workspace_id = current_setting('app.workspace_id', true));

CREATE POLICY tenant_isolation_milestones ON milestones
  USING (workspace_id = current_setting('app.workspace_id', true))
  WITH CHECK (workspace_id = current_setting('app.workspace_id', true));

CREATE POLICY tenant_isolation_invoices ON invoices
  USING (workspace_id = current_setting('app.workspace_id', true))
  WITH CHECK (workspace_id = current_setting('app.workspace_id', true));

CREATE POLICY tenant_isolation_payouts ON remittance_payouts
  USING (workspace_id = current_setting('app.workspace_id', true))
  WITH CHECK (workspace_id = current_setting('app.workspace_id', true));

CREATE POLICY tenant_isolation_expenses ON tax_expenses
  USING (workspace_id = current_setting('app.workspace_id', true))
  WITH CHECK (workspace_id = current_setting('app.workspace_id', true));

CREATE POLICY tenant_isolation_rules ON domain_rules
  USING (workspace_id = current_setting('app.workspace_id', true))
  WITH CHECK (workspace_id = current_setting('app.workspace_id', true));

CREATE POLICY tenant_isolation_audit ON audit_events
  FOR SELECT USING (workspace_id = current_setting('app.workspace_id', true));

CREATE POLICY tenant_insert_audit ON audit_events
  FOR INSERT WITH CHECK (workspace_id = current_setting('app.workspace_id', true));

-- Prevent silent tampering with verified invoice totals in production
CREATE OR REPLACE FUNCTION prevent_reconciled_total_edit()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status = 'Reconciled_PRC_Verified'
     AND (NEW.amount_cents <> OLD.amount_cents OR NEW.late_fee_cents <> OLD.late_fee_cents) THEN
    RAISE EXCEPTION 'Rule 4 violation: Reconciled_PRC_Verified invoice totals are immutable.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_immutable_reconciled_invoice ON invoices;
CREATE TRIGGER trg_immutable_reconciled_invoice
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION prevent_reconciled_total_edit();
