import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getProjectRoot } from './config.js';

export function getCurrentVersion(): string {
  const pkg = JSON.parse(readFileSync(join(getProjectRoot(), 'package.json'), 'utf-8'));
  return pkg.version;
}

export function getNextVersions(current: string) {
  const parts = current.split('.').map(Number);
  const major = parts[0]!;
  const minor = parts[1]!;
  const patch = parts[2]!;
  return {
    major: `${major + 1}.0.0`,
    minor: `${major}.${minor + 1}.0`,
    patch: `${major}.${minor}.${patch + 1}`,
  };
}

export function updateAllPackageVersions(newVersion: string): string[] {
  const updated: string[] = [];

  // root package.json
  const rootPkgPath = join(getProjectRoot(), 'package.json');
  const rootPkg = JSON.parse(readFileSync(rootPkgPath, 'utf-8'));
  rootPkg.version = newVersion;
  writeFileSync(rootPkgPath, JSON.stringify(rootPkg, null, 2) + '\n');
  updated.push(rootPkgPath);

  // all workspace package.json files
  const pkgPaths = collectPkgPaths(join(getProjectRoot(), 'packages'));
  pkgPaths.push(...collectPkgPaths(join(getProjectRoot(), 'apps')));

  for (const pkgPath of pkgPaths) {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
    pkg.version = newVersion;
    writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
    updated.push(pkgPath);
  }

  return updated;
}

function collectPkgPaths(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => join(dir, d.name, 'package.json'))
    .filter((p) => existsSync(p));
}
