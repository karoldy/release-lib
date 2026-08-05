import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

let projectRoot = process.cwd();

export function setProjectRoot(path: string): void {
  projectRoot = resolve(path);
}

export function getProjectRoot(): string {
  return projectRoot;
}

// ---- config file ----

interface ReleaseConfig {
  projects: Record<string, string>;
}

function findConfigFile(): string | null {
  let dir = import.meta.dirname;
  for (let i = 0; i < 5; i++) {
    const p = join(dir, 'release.config.json');
    if (existsSync(p)) return p;
    dir = join(dir, '..');
  }
  return null;
}

let cachedConfig: ReleaseConfig | null = null;

function loadConfig(): ReleaseConfig {
  if (cachedConfig) return cachedConfig;
  const cfgPath = findConfigFile();
  if (cfgPath) {
    cachedConfig = JSON.parse(readFileSync(cfgPath, 'utf-8')) as ReleaseConfig;
  }
  return cachedConfig ?? { projects: {} };
}

export function getProjectList(): Array<{ name: string; path: string }> {
  const config = loadConfig();
  return Object.entries(config.projects).map(([name, path]) => ({ name, path }));
}

export function resolveProjectPath(nameOrPath: string): string {
  const config = loadConfig();

  // registered project name
  if (config.projects[nameOrPath]) {
    return resolve(config.projects[nameOrPath]);
  }

  // treat as a filesystem path
  return resolve(nameOrPath);
}
