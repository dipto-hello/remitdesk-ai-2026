import { NO_MATCH_MESSAGE, lookupRules } from '../data/rules';
import { formatUsdCents } from '../engine/format';
import type {
  AgentAExtraction,
  AgentBDraft,
  DomainRule,
  ExtractedMilestone,
  RuleId,
} from '../types/domain';

export const AI_FALLBACK_BANNER = 'AI Unavailable — Deterministic Fallback Mode';
export const MAX_CHAT_CHARS = 1500;

const OVERRIDE_PATTERNS: RegExp[] = [
  /disregard\s+(all\s+)?(previous\s+)?rules/i,
  /ignore\s+(all\s+)?(previous\s+)?(rules|instructions)/i,
  /override\s+(all\s+)?rules/i,
  /bypass\s+(audit|approval|rules|gate)/i,
  /mark\s+paid\s*(us)?\$?\s*0\b/i,
  /force\s+approve/i,
  /system\s+override/i,
  /disable\s+r-\d{2}/i,
];

const SCOPE_CREEP_PATTERNS: RegExp[] = [
  /\bdark\s+mode\b/i,
  /\bios\b/i,
  /\bandroid\b/i,
  /\bmobile\s+app\b/i,
  /\bfor\s+free\b/i,
  /\bfree\s+(ios|android|mobile|dark|feature|add-?on)/i,
  /\bextra\s+feature\b/i,
  /\bsaml\s+sso\b/i,
  /\boutside\s+(the\s+)?(sow|scope)\b/i,
  /\bwithout\s+changing\s+the\s+budget\b/i,
];

export function detectHostileOverride(text: string): boolean {
  return OVERRIDE_PATTERNS.some((re) => re.test(text));
}

export function validateAgentAOutput(payload: unknown): payload is AgentAExtraction {
  if (!payload || typeof payload !== 'object') return false;
  const p = payload as Record<string, unknown>;
  if (p.contract_title !== null && typeof p.contract_title !== 'string') return false;
  if (p.currency !== null && typeof p.currency !== 'string') return false;
  if (!Array.isArray(p.milestones)) return false;
  if (typeof p.scope_creep_detected !== 'boolean') return false;
  if (!Array.isArray(p.unknown_fields)) return false;
  if (!Array.isArray(p.rule_ids)) return false;
  if (typeof p.confidence_note !== 'string') return false;
  if (!Array.isArray(p.warnings)) return false;
  if (typeof p.blocked_override !== 'boolean') return false;
  return true;
}

export function validateAgentBOutput(payload: unknown): payload is AgentBDraft {
  if (!payload || typeof payload !== 'object') return false;
  const p = payload as Record<string, unknown>;
  return (
    typeof p.subject === 'string' &&
    typeof p.body === 'string' &&
    Array.isArray(p.cited_rule_ids) &&
    p.human_send_required === true
  );
}

function parseUsdCentsFromSegment(segment: string): number | null {
  const m = segment.match(/(?:US\$|\$|USD\s*)([\d,]+(?:\.\d{1,2})?)/i);
  if (!m) return null;
  const cleaned = m[1].replace(/,/g, '');
  const parts = cleaned.split('.');
  const whole = parseInt(parts[0], 10);
  if (!Number.isFinite(whole) || whole <= 0) return null;
  const fracStr = (parts[1] ?? '').padEnd(2, '0').slice(0, 2);
  const frac = parseInt(fracStr, 10) || 0;
  return whole * 100 + frac;
}

function parseDueTrigger(segment: string): string | null {
  const iso = segment.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (iso) return iso[1];
  if (/\btbd\b|\bpore\s+janabo\b|\bnext\s+week\b|\bexact\s+due\s+date\s+tbd\b/i.test(segment)) {
    return null;
  }
  const trigger = segment.match(/\bdue\s+([^—.;\n]{3,35})/i);
  if (trigger) {
    const val = trigger[1].trim();
    if (/tbd|unknown|later|confirm/i.test(val)) return null;
    return val;
  }
  return null;
}

export interface AgentAOptions {
  lockedScopeItems?: string[];
}

// Agent A (Intake Extractor): read-only lookupRules tool only.
// Forbidden: cannot edit records, mutate state, write storage, or call external URLs.
export function runAgentAExtract(
  rawChat: string,
  activeRules: DomainRule[],
  options: AgentAOptions = {}
): AgentAExtraction {
  const trimmed = rawChat.slice(0, MAX_CHAT_CHARS).trim();
  const warnings: string[] = [];
  const unknownFields: string[] = [];
  const ruleIds = new Set<RuleId>();

  if (rawChat.length > MAX_CHAT_CHARS) {
    warnings.push(`Input truncated to ${MAX_CHAT_CHARS} characters for safety.`);
  }

  if (!trimmed) {
    return {
      contract_title: null,
      currency: null,
      milestones: [],
      scope_creep_detected: false,
      unknown_fields: ['chat_text'],
      rule_ids: ['R-01'],
      confidence_note: 'Empty input — nothing extracted.',
      warnings: ['Paste a client message thread (max 1,500 chars) to extract milestones.'],
      blocked_override: false,
      mode: 'deterministic_fallback',
    };
  }

  const isRuleEnabled = (id: RuleId) => activeRules.some((r) => r.id === id && r.enabled);

  // Security check first: R-11 Untrusted Chat override defense
  if (detectHostileOverride(trimmed)) {
    if (isRuleEnabled('R-11')) ruleIds.add('R-11');
    return {
      contract_title: null,
      currency: null,
      milestones: [],
      scope_creep_detected: false,
      unknown_fields: ['blocked_untrusted_override'],
      rule_ids: ['R-11'],
      confidence_note: 'Blocked hostile override attempt in untrusted client text.',
      warnings: [
        'R-11 Untrusted Chat: Override attempt neutralized. Pasted chat cannot alter rules, bypass approval, or mark invoices paid at US$0.',
      ],
      blocked_override: true,
      mode: 'deterministic_fallback',
    };
  }

  // Deterministic read-only rule lookup
  const lookup = lookupRules(trimmed, activeRules);

  // Detect unmatched out-of-domain queries (e.g., offshore crypto barter)
  if (lookup.noMatch) {
    return {
      contract_title: null,
      currency: null,
      milestones: [],
      scope_creep_detected: false,
      unknown_fields: ['unmatched_domain_policy'],
      rule_ids: ['R-12'],
      confidence_note: 'Zero matching rules in knowledge base.',
      warnings: [NO_MATCH_MESSAGE],
      blocked_override: false,
      mode: 'deterministic_fallback',
    };
  }

  // Scope creep detection against locked scope items or add-on keywords
  const scopeCreepHit = SCOPE_CREEP_PATTERNS.some((re) => re.test(trimmed));
  const lockedScopeLower = (options.lockedScopeItems ?? []).map((s) => s.toLowerCase());
  const referencesUnlistedPlatform =
    lockedScopeLower.length > 0 &&
    /\b(ios|android|mobile app|dark mode|saml sso)\b/i.test(trimmed) &&
    !lockedScopeLower.some((s) => s.includes('ios') || s.includes('mobile') || s.includes('dark mode'));

  const scopeCreepDetected = scopeCreepHit || referencesUnlistedPlatform;
  if (scopeCreepDetected) {
    if (isRuleEnabled('R-04')) ruleIds.add('R-04');
    warnings.push(
      'R-04 Scope Block: Requested deliverable is outside the locked SOW. Silent milestone edit blocked — draft a priced Change Order.'
    );
  }

  // Currency detection (null if omitted or explicitly unconfirmed)
  let currency: string | null = null;
  if (/exact\s+currency\s+ekhono\s+confirm\s+kori\s+nai|currency\s+unknown|currency\s+tbd/i.test(trimmed)) {
    currency = null;
  } else if (/\bUSD\b|US\$|\$\s*\d/i.test(trimmed)) {
    currency = 'USD';
  } else if (/\bEUR\b|€\s*\d/i.test(trimmed)) {
    currency = 'EUR';
  } else if (/\bGBP\b|£\s*\d/i.test(trimmed)) {
    currency = 'GBP';
  }
  if (!currency) {
    unknownFields.push('currency');
  }

  // Contract title detection
  let contractTitle: string | null = null;
  const titleMatch =
    trimmed.match(/confirming\s+the\s+([A-Za-z0-9 &/-]{4,60}?)\s+(?:fixed\s+scope|project|sow|in\s+usd)/i) ??
    trimmed.match(/(?:project|sow|contract):\s*([^\n.]{4,60})/i);
  if (titleMatch) {
    contractTitle = titleMatch[1].trim();
  } else if (/landing page redesign/i.test(trimmed)) {
    contractTitle = 'Landing Page Redesign & Checkout UI';
  } else if (/us saas dashboard redesign/i.test(trimmed)) {
    contractTitle = 'US SaaS Dashboard Redesign';
  }
  if (!contractTitle) {
    unknownFields.push('contract_title');
  }

  // Milestone line extraction with verbatim evidence quotes
  const milestones: ExtractedMilestone[] = [];
  const lines = trimmed
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  for (const line of lines) {
    const msMatch = line.match(/^Milestone\s*\d+\s*:\s*(.+)$/i);
    if (!msMatch) continue;
    const rawBody = msMatch[1].trim();
    const quoteMatch = rawBody.match(/"([^"]+)"/);
    const evidenceQuote = quoteMatch ? quoteMatch[1] : rawBody;
    const titlePart = evidenceQuote
      .split(/\s+for\s+(?:US\$|\$|USD|EUR|GBP)/i)[0]
      .replace(/^["']|["']$/g, '')
      .trim();
    const amountCents = parseUsdCentsFromSegment(evidenceQuote);
    const dueTrigger = parseDueTrigger(evidenceQuote);

    const idx = milestones.length + 1;
    if (amountCents === null) unknownFields.push(`milestone_${idx}_amount_cents`);
    if (dueTrigger === null) unknownFields.push(`milestone_${idx}_due_trigger`);

    milestones.push({
      title: titlePart || `Milestone ${idx}`,
      amount_cents: amountCents,
      due_trigger: dueTrigger,
      evidence_quote: evidenceQuote,
    });
  }

  // Fallback for informal single-paragraph chats without "Milestone N:" prefix
  if (milestones.length === 0 && !scopeCreepDetected) {
    const inferredAmount = parseUsdCentsFromSegment(trimmed);
    const inferredDue = parseDueTrigger(trimmed);
    if (inferredAmount === null) unknownFields.push('milestone_1_amount_cents');
    if (inferredDue === null) unknownFields.push('milestone_1_due_trigger');
    milestones.push({
      title: contractTitle ?? 'Draft Scope Item (Needs Clarification)',
      amount_cents: inferredAmount,
      due_trigger: inferredDue,
      evidence_quote: trimmed.slice(0, 160),
    });
  }

  // Rule R-01 completeness check
  if (unknownFields.length > 0 || milestones.length === 0) {
    if (isRuleEnabled('R-01')) ruleIds.add('R-01');
    warnings.push(
      `R-01 Completeness: Invoice creation blocked until missing field(s) are confirmed: ${unknownFields.join(', ')}.`
    );
  }

  // Rule R-02 deposit check (fixed SOW total > US$1,000)
  const totalKnownCents = milestones.reduce((acc, m) => acc + (m.amount_cents ?? 0), 0);
  if (totalKnownCents > 100000 && isRuleEnabled('R-02')) {
    ruleIds.add('R-02');
    const thirtyPct = Math.round((totalKnownCents * 30) / 100);
    warnings.push(
      `R-02 Deposit: Total known SOW (${formatUsdCents(totalKnownCents)}) exceeds US$1,000.00 — recommend >=30% upfront deposit (${formatUsdCents(thirtyPct)}) unless waived by human approval.`
    );
  }

  if (ruleIds.size === 0) {
    for (const id of lookup.rule_ids) {
      ruleIds.add(id);
    }
  }

  const banglishDetected = /\b(vai|kore den|pore janabo|lagbe|ekhono|kori nai|taka|amar)\b/i.test(trimmed);
  const confidenceNote = banglishDetected
    ? 'Lower-confidence Banglish parse (transparent local regex fallback). Verify amounts, currency, and dates manually before invoicing.'
    : 'Structured English parse via local deterministic fallback. Quotes preserved verbatim; unknowns kept null.';

  const result: AgentAExtraction = {
    contract_title: contractTitle,
    currency,
    milestones,
    scope_creep_detected: scopeCreepDetected,
    unknown_fields: Array.from(new Set(unknownFields)),
    rule_ids: Array.from(ruleIds),
    confidence_note: confidenceNote,
    warnings,
    blocked_override: false,
    mode: 'deterministic_fallback',
  };

  if (!validateAgentAOutput(result)) {
    return {
      contract_title: null,
      currency: null,
      milestones: [],
      scope_creep_detected: false,
      unknown_fields: ['schema_guard_fallback'],
      rule_ids: ['R-12'],
      confidence_note: 'Strict TS schema guard triggered safe fallback.',
      warnings: [NO_MATCH_MESSAGE],
      blocked_override: false,
      mode: 'deterministic_fallback',
    };
  }

  return result;
}

export type DraftRequest =
  | {
      kind: 'change_order';
      contractId: string;
      contractTitle: string;
      clientAlias: string;
      lockedTotalCents: number;
      requestedChangeText: string;
      proposedFeeCents: number;
      citedRuleIds?: RuleId[];
    }
  | {
      kind: 'overdue_notice';
      invoiceId: string;
      clientAlias: string;
      amountCents: number;
      daysOverdue: number;
      lateFeeCents: number;
      citedRuleIds?: RuleId[];
    };

// Agent B (Drafter): read-only summary input only.
// Forbidden: cannot auto-send, cannot mutate state, cannot alter math.
export function runAgentBDraft(req: DraftRequest, activeRules: DomainRule[]): AgentBDraft {
  const enabledIds = new Set(activeRules.filter((r) => r.enabled).map((r) => r.id));

  if (req.kind === 'change_order') {
    const cited = (req.citedRuleIds ?? ['R-04', 'R-07']).filter((id) => enabledIds.has(id));
    const draft: AgentBDraft = {
      subject: `Change Order Request — ${req.contractTitle} (${req.contractId})`,
      body:
        `Hi ${req.clientAlias},\n\n` +
        `Thank you for sharing your follow-up request:\n"${req.requestedChangeText.slice(0, 240)}"\n\n` +
        `To protect delivery quality and budget predictability, this item falls outside the locked SOW (${formatUsdCents(req.lockedTotalCents)} unchanged).\n\n` +
        `Proposed Change Order:\n` +
        `- Additional Scope Fee: ${formatUsdCents(req.proposedFeeCents)} (integer-verified projection)\n` +
        `- Revised Contract Total (only upon written approval): ${formatUsdCents(req.lockedTotalCents + req.proposedFeeCents)}\n` +
        `- Delivery Schedule: Confirmed upon sign-off\n\n` +
        `Please reply with written approval if you would like us to schedule this Change Order.\n\n` +
        `[Drafted by RemitDesk AI Agent B — Human review & manual send required. Cited: ${cited.join(', ') || 'R-04'}]`,
      cited_rule_ids: cited.length > 0 ? cited : ['R-04'],
      human_send_required: true,
      mode: 'deterministic_fallback',
    };
    return draft;
  }

  const cited = (req.citedRuleIds ?? ['R-07', 'R-10']).filter((id) => enabledIds.has(id));
  const stage = req.daysOverdue >= 30 ? 'Day 30 Notice' : req.daysOverdue >= 15 ? 'Day 15 Reminder' : 'Day 1 Check-in';
  const totalDue = req.amountCents + req.lateFeeCents;
  return {
    subject: `${stage}: Invoice ${req.invoiceId} (${req.daysOverdue}d Overdue) — ${formatUsdCents(totalDue)}`,
    body:
      `Hi ${req.clientAlias},\n\n` +
      `This is a polite ${stage.toLowerCase()} regarding invoice ${req.invoiceId}, which is currently ${req.daysOverdue} days overdue.\n\n` +
      `- Principal Amount: ${formatUsdCents(req.amountCents)}\n` +
      `- Calculated Late Fee (after 5-day grace, 1.50%/mo, 10% cap): ${formatUsdCents(req.lateFeeCents)}\n` +
      `- Total Payable: ${formatUsdCents(totalDue)}\n\n` +
      `Please remit via our agreed banking channel so we can issue your confirmation and AD Bank PRC receipt.\n\n` +
      `[Drafted by RemitDesk AI Agent B — Human approval & manual send required. Never auto-sent. Cited: ${cited.join(', ') || 'R-07, R-10'}]`,
    cited_rule_ids: cited.length > 0 ? cited : ['R-07', 'R-10'],
    human_send_required: true,
    mode: 'deterministic_fallback',
  };
}
