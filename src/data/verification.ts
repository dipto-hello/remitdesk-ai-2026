export const VERIFICATION_SNAPSHOT = {
  liveUrl: 'https://remitdesk-ai-2026.vercel.app',
  repoUrl: 'https://github.com/dipto-hello/remitdesk-ai-2026',
  unitTestsPassed: 15,
  evalCasesPassed: '10/10 (E1–E10)',
  loggedOutRoutesChecked: '18/18 HTTP 200 (zero auth wall)',
  buildCommand: 'tsc --noEmit && vite build',
  buildWarningsNote: '0 TS/Vite errors; 3 harmless Vercel npm env/esbuild notices',
} as const;
