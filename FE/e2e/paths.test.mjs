import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { rootFromModuleUrl, outDir } from './paths.mjs';

describe('R-01 E2E paths', () => {
  it('Windows file URL with drive letter and spaces resolves to a single drive path', () => {
    const root = rootFromModuleUrl('file:///D:/Project%20Fsoft/private-demo/FE/e2e/lib.mjs', path.win32);
    expect(root).toBe('D:\\Project Fsoft\\private-demo');
    expect(root).not.toMatch(/D:\\D:/);
    expect(outDir(root, undefined, path.win32)).toBe('D:\\Project Fsoft\\private-demo\\handoff\\final\\screenshots');
  });
  it('override works with or without trailing separator', () => {
    expect(outDir('D:\\x', 'E:\\shots\\', path.win32)).toBe('E:\\shots');
    expect(outDir('D:\\x', 'E:\\shots', path.win32)).toBe('E:\\shots');
    expect(outDir('/r', '/tmp/o/', path.posix)).toBe('/tmp/o');
  });
  it('POSIX URL resolves', () => {
    expect(rootFromModuleUrl('file:///home/u/my%20dir/private-demo/FE/e2e/lib.mjs', path.posix)).toBe('/home/u/my dir/private-demo');
  });
});
