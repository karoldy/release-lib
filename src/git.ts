import { simpleGit } from 'simple-git';

const git = simpleGit();

export async function getLatestTag(): Promise<string | null> {
  try {
    const tags = await git.tags(['--sort=-creatordate']);
    const tag = tags.latest;
    return tag || null;
  } catch {
    return null;
  }
}

export async function getCommitsSinceTag(tag: string | null) {
  const range = tag ? `${tag}..HEAD` : undefined;
  const log = await git.log(range ? [range] : undefined);
  return log.all;
}

export async function createReleaseBranch(version: string) {
  const branchName = `release/v${version}`;
  await git.checkoutLocalBranch(branchName);
  return branchName;
}

export async function commitAndTag(version: string) {
  await git.add('.');
  await git.commit(`chore(root): release v${version}`);
  await git.addTag(`v${version}`);
}

export async function pushBranchAndTag(branchName: string) {
  await git.push('origin', branchName);
  await git.pushTags('origin');
}
