import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runControl } from './control.mjs';

const node = process.execPath;
const script = "require('child_process').spawn(process.execPath, ['-e', 'setTimeout(()=>{}, 8000)'], { stdio: 'inherit', detached: true }).unref(); console.log('started');";

describe('R-01 restart control does not hang on inherited handles', () => {
  it('negative control: piped stdout waits for the background child (would hang the runner)', () => {
    const t0 = Date.now();
    let timedOut = false;
    try { execFileSync(node, ['-e', script], { encoding: 'utf8', timeout: 2000 }); } catch (e) { timedOut = e.code === 'ETIMEDOUT'; }
    expect(timedOut || Date.now() - t0 >= 1900).toBe(true);
  }, 10000);
  it('runControl with a log file returns as soon as the command exits and keeps its output', () => {
    const log = join(mkdtempSync(join(tmpdir(), 'nexus-ctl-')), 'control.log');
    const t0 = Date.now();
    runControl(node, ['-e', script], { log, timeout: 5000 });
    expect(Date.now() - t0).toBeLessThan(1500);
    expect(readFileSync(log, 'utf8')).toContain('started');
  }, 10000);
  it('timeout turns a hang into an error that names the log', () => {
    const log = join(mkdtempSync(join(tmpdir(), 'nexus-ctl-')), 'control.log');
    expect(() => runControl(node, ['-e', 'setTimeout(()=>{}, 5000)'], { log, timeout: 500 })).toThrow(/ETIMEDOUT.*control\.log/);
  }, 10000);
});
