import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { LogResult } from 'simple-git';

const ROOT = join(import.meta.dirname, '..', '..', '..');

interface ParsedCommit {
  type: string;
  scope: string;
  subject: string;
}

const TYPE_LABELS: Record<string, string> = {
  feat: 'Features',
  fix: 'Bug Fixes',
  docs: 'Documentation',
  style: 'Styling',
  refactor: 'Refactoring',
  perf: 'Performance',
  test: 'Tests',
  chore: 'Chores',
  revert: 'Reverts',
  build: 'Build System',
  ci: 'CI',
};

function parseCommit(message: string): ParsedCommit | null {
  const match = message.match(/^(\w+)\(([^)]+)\):\s(.+)/);
  if (!match || !match[1] || !match[2] || !match[3]) return null;
  return { type: match[1], scope: match[2], subject: match[3] };
}

function generateMarkdown(version: string, commits: LogResult['all']) {
  const today = new Date().toISOString().split('T')[0];
  const groups: Record<string, string[]> = {};

  for (const commit of commits) {
    const parsed = parseCommit(commit.message);
    if (!parsed) continue;
    const label = TYPE_LABELS[parsed.type];
    if (!label) continue;
    if (!groups[label]) groups[label] = [];
    groups[label].push(`- ${parsed.type}(${parsed.scope}): ${parsed.subject}`);
  }

  const sections = Object.entries(groups)
    .map(([label, items]) => `### ${label}\n\n${items.join('\n')}`)
    .join('\n\n');

  return `## v${version} (${today})\n\n${sections}`;
}

export function previewChangelog(version: string, commits: LogResult['all']) {
  return generateMarkdown(version, commits);
}

export function writeChangelog(version: string, commits: LogResult['all']) {
  const changelogPath = join(ROOT, 'CHANGELOG.md');
  const entry = generateMarkdown(version, commits);

  let existing = '';
  try {
    existing = readFileSync(changelogPath, 'utf-8');
  } catch {
    existing = '# Changelog\n\n';
  }

  // Insert new entry after the title line
  const lines = existing.split('\n');
  const titleIndex = lines.findIndex((l) => l.startsWith('# '));
  const insertAt = titleIndex >= 0 ? titleIndex + 2 : 1;
  lines.splice(insertAt, 0, entry + '\n');

  writeFileSync(changelogPath, lines.join('\n'));
}
