import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '..', 'src');
const API_DIR = join(SRC, 'lib', 'api') + sep;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sourceFiles(path) : /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

describe('API access', () => {
  it('goes through src/lib/api only', () => {
    const offenders = sourceFiles(SRC)
      .filter((file) => !file.startsWith(API_DIR))
      .filter((file) => /\bfetch\(|\/api\/v1|VITE_API_BASE_URL/.test(readFileSync(file, 'utf8')))
      .map((file) => relative(SRC, file));
    expect(offenders).toEqual([]);
  });
});
