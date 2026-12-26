import { createInitialState } from '../data/seeds';
import type { AppState } from '../types/domain';

export const STORAGE_KEY = 'remitdesk_ai_state_v1';

// Safe in-memory fallback when localStorage is unavailable (e.g., strict incognito / SSR / tests)
let memoryFallback: string | null = null;
let usingMemoryFallback = false;

function hasLocalStorage(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const probe = '__remitdesk_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function loadState(): AppState {
  try {
    let raw: string | null = null;
    if (hasLocalStorage()) {
      raw = window.localStorage.getItem(STORAGE_KEY);
      usingMemoryFallback = false;
    } else {
      raw = memoryFallback;
      usingMemoryFallback = true;
    }

    if (!raw) return createInitialState();

    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      !parsed ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.contracts) ||
      !Array.isArray(parsed.invoices) ||
      !Array.isArray(parsed.rules)
    ) {
      return createInitialState();
    }

    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      policy: parsed.policy ?? base.policy,
    };
  } catch {
    usingMemoryFallback = true;
    return createInitialState();
  }
}

export function saveState(state: AppState): { persisted: 'localStorage' | 'memory' } {
  const serialized = JSON.stringify(state);
  try {
    if (hasLocalStorage()) {
      window.localStorage.setItem(STORAGE_KEY, serialized);
      usingMemoryFallback = false;
      return { persisted: 'localStorage' };
    }
  } catch {
    // Fall through to memory fallback
  }
  memoryFallback = serialized;
  usingMemoryFallback = true;
  return { persisted: 'memory' };
}

export function resetState(): AppState {
  const fresh = createInitialState();
  try {
    if (hasLocalStorage()) {
      window.localStorage.removeItem(STORAGE_KEY);
      usingMemoryFallback = false;
    }
  } catch {
    // Ignore
  }
  memoryFallback = null;
  saveState(fresh);
  return fresh;
}

export function getStorageMeta(state: AppState): {
  mode: 'localStorage' | 'in-memory fallback';
  key: string;
  byteSize: number;
  lastUpdated: string;
  rawChatsStoredAsInstructions: false;
} {
  const serialized = JSON.stringify(state);
  return {
    mode: usingMemoryFallback ? 'in-memory fallback' : 'localStorage',
    key: STORAGE_KEY,
    byteSize: serialized.length,
    lastUpdated: state.lastUpdated,
    rawChatsStoredAsInstructions: false,
  };
}

export function exportSyntheticJson(state: AppState): string {
  const payload = {
    meta: {
      app: 'RemitDesk AI',
      data_classification: 'Synthetic Demo Data — Zero real PII / NID / TIN / bank numbers',
      storage_mode: usingMemoryFallback ? 'in-memory fallback' : 'localStorage',
      residency_note: 'Configurable — Planned Bangladesh/Singapore Regional Deployment',
      exported_at: new Date().toISOString(),
    },
    policy: state.policy,
    contracts: state.contracts,
    milestones: state.milestones,
    invoices: state.invoices,
    remittance_payouts: state.remittance_payouts,
    tax_expenses: state.tax_expenses,
    rules: state.rules,
    audit_events: state.audit_events,
  };
  return JSON.stringify(payload, null, 2);
}
