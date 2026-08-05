#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { getCurrentVersion, getNextVersions, updateAllPackageVersions } from './version.js';
import {
  getLatestTag,
  getCommitsSinceTag,
  createReleaseBranch,
  commitAndTag,
  pushBranchAndTag,
} from './git.js';
import { previewChangelog, writeChangelog } from './changelog.js';

const rl = createInterface({ input: process.stdin, output: process.stdout });

function ask(question: string): Promise<string> {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function main() {
  // 1. Read current version
  const current = getCurrentVersion();
  const next = getNextVersions(current);

  console.log(`\n📦 当前版本：${current}\n`);
  console.log('请选择版本号变更：');
  console.log(`  [1] major  ${current} → ${next.major}  不兼容的 API 变更`);
  console.log(`  [2] minor  ${current} → ${next.minor}  向后兼容的新功能`);
  console.log(`  [3] patch  ${current} → ${next.patch}  向后兼容的 bug 修复`);
  console.log('  [4] 手动输入\n');

  // 2. Choose version
  const choice = await ask('> ');
  let targetVersion: string;

  switch (choice.trim()) {
    case '1':
      targetVersion = next.major;
      break;
    case '2':
      targetVersion = next.minor;
      break;
    case '3':
      targetVersion = next.patch;
      break;
    case '4':
      targetVersion = await ask('请输入版本号（不含 v 前缀）：');
      break;
    default:
      console.log('❌ 无效选择');
      process.exit(1);
  }

  if (!targetVersion || !/^\d+\.\d+\.\d+$/.test(targetVersion)) {
    console.log('❌ 无效的版本号格式');
    process.exit(1);
  }

  // 3. Generate CHANGELOG preview
  const tag = await getLatestTag();
  const commits = await getCommitsSinceTag(tag);

  console.log(`\n📝 CHANGELOG 预览：`);
  console.log('───────────────────────');
  console.log(previewChangelog(targetVersion, commits));
  console.log('───────────────────────');

  const confirm = await ask('\n确认写入？(y/n) > ');
  if (confirm.trim().toLowerCase() !== 'y') {
    console.log('❌ 已取消');
    process.exit(0);
  }

  // 4. Create release branch
  const branchName = await createReleaseBranch(targetVersion);
  console.log(`\n✅ 已创建分支 ${branchName}`);

  // 5. Update all package.json versions
  const updated = updateAllPackageVersions(targetVersion);
  console.log(`✅ 已更新 ${updated.length} 个 package.json 版本号`);

  // 6. Write CHANGELOG
  writeChangelog(targetVersion, commits);
  console.log('✅ 已写入 CHANGELOG.md');

  // 7. Commit & tag
  await commitAndTag(targetVersion);
  console.log(`✅ 已提交 chore(root): release v${targetVersion}`);
  console.log(`✅ 已打 tag v${targetVersion}`);

  // 8. Push branch and tag to remote
  await pushBranchAndTag(branchName);
  console.log(`✅ 已推送 ${branchName} 和 tag v${targetVersion} 到远端`);

  rl.close();

  console.log(`\n🎉 Release v${targetVersion} 完成！`);
  console.log(`\n后续操作：`);
  console.log(`  在 GitHub/GitLab 创建 PR：${branchName} → master`);
}

main().catch((err) => {
  console.error('❌', err.message || err);
  process.exit(1);
});
