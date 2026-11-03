import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function rootFromModuleUrl(moduleUrl, impl = path) {
  const file = fileURLToPath(moduleUrl, { windows: impl === path.win32 });
  return impl.resolve(impl.dirname(file), '..', '..');
}
export function outDir(root, override, impl = path) {
  return impl.resolve(override && override.trim() ? override : impl.join(root, 'handoff', 'final', 'screenshots'));
}
