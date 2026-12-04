import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { EVIDENCE_DIR, FE, RUN_ID, RUN_DIR, writeEvidence } from './lib.mjs';
import { mkdirSync } from 'node:fs';

const suites = [
  ['journey-mvp', 'e2e/journey-mvp.mjs'],
  ['journey-f2-f5-f6', 'e2e/journey-f2-f5-f6.mjs'],
  ['journeys', 'e2e/journeys.mjs'],
  ['bid-form-viewports', 'e2e/bid-form-viewports.mjs'],
  ['fixture-in-delivery', 'e2e/fixture-in-delivery.mjs'],
  ['a11y-drawer', 'e2e/a11y-drawer.mjs'],
  ['layout-sweep', 'e2e/layout-sweep.mjs'],
  ['smoke-routes', 'e2e/smoke-routes.mjs', '--shots'],
  ['preview-sweep', 'e2e/preview-sweep.mjs', '--shots'],
  ['visual-functional', 'e2e/visual-functional.mjs'],
  ['auction-funds', 'e2e/auction-funds.mjs'],
  ...(process.argv.includes('--with-restart') ? [['restart-recovery', 'e2e/restart-recovery.mjs']] : []),
];
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const results = [];
for (const [name, file, ...args] of suites.filter(([n]) => !only || only.includes(n))) {
  const started = Date.now();
  const r = spawnSync(process.execPath, [file, ...args], { encoding: 'utf8', env: { ...process.env, NEXUS_RUN_ID: RUN_ID }, maxBuffer: 64 * 1024 * 1024, timeout: 40 * 60 * 1000, windowsHide: true });
  const out = `# run ${RUN_ID} · ${new Date().toISOString()} · ${process.platform} · FE ${FE}\n` + (r.stdout ?? '') + (r.stderr ?? '');
  writeFileSync(join(EVIDENCE_DIR, 'logs', `e2e-${name}.log`), out);
  mkdirSync(join(RUN_DIR, 'logs'), { recursive: true }); writeFileSync(join(RUN_DIR, 'logs', `e2e-${name}.log`), out);
  const summary = out.trim().split('\n').reverse().find((l) => /\d+\/\d+ .*(PASS|clean)/.test(l)) ?? '(no summary line)';
  results.push({ suite: name, status: r.status === 0 ? 'PASS' : 'FAIL', exit: r.status ?? (r.error ? 'TIMEOUT ' + r.error.code : r.signal), summary, seconds: Math.round((Date.now() - started) / 1000) });
  console.log(`${r.status === 0 ? 'PASS' : 'FAIL'}  ${name}: ${summary}`);
}
const file = join(EVIDENCE_DIR, 'e2e-summary.json');
const previous = only && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).results ?? [] : [];
const at = new Date().toISOString();
const merged = [...previous.filter((p) => !results.some((r) => r.suite === p.suite)), ...results.map((r) => ({ ...r, run: RUN_ID, at, fe: FE }))];
writeEvidence('e2e-summary.json', { at, platform: process.platform, results: merged.map((x) => ({ run: x.run ?? RUN_ID, ...x })) });
console.log(`evidence: ${RUN_DIR}`);
process.exit(results.some((r) => r.status !== 'PASS') ? 1 : 0);
