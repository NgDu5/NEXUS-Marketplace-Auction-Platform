import { execFileSync } from 'node:child_process';
import { closeSync, openSync } from 'node:fs';

export function runControl(file, args, { log, timeout = 120000 } = {}) {
  const fd = openSync(log, 'a');
  try {
    execFileSync(file, args, { stdio: ['ignore', fd, fd], windowsHide: true, timeout, killSignal: 'SIGTERM' });
  } catch (e) {
    throw new Error(`${file} ${args.join(' ')} failed (${e.code ?? 'exit ' + e.status}); see ${log}`);
  } finally { closeSync(fd); }
}
