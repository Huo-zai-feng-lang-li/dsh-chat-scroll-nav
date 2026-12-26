/**
 * 发布新版本：升版本号 → 提交发布 → 把新版本写入插件索引 → 提交索引 → 推送 GitHub。
 *
 * 用法：node scripts/release.mjs <patch|minor|major|x.y.z> [--no-push]
 * 前置：在 main 分支、工作区干净、本地 main 与 origin/main 一致。
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const manifestFile = join(root, 'package.json')
const indexFile = join(root, 'index.json')

/** 运行 git 并返回去掉首尾空白的输出。 */
function git(...args) {
  return execFileSync('git', args, {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  }).trim()
}

function fail(message) {
  console.error(`release: ${message}`)
  process.exit(1)
}

/** 把 `x.y.z` 读成 [主, 次, 修订]；不是三段数字时返回 null。 */
function parseVersion(text) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(text)
  return match === null ? null : match.slice(1).map(Number)
}

/** 按请求计算下一版本；请求是 patch / minor / major 或精确版本。 */
function nextVersion(current, request) {
  const [major, minor, patch] = current
  if (request === 'major') return [major + 1, 0, 0]
  if (request === 'minor') return [major, minor + 1, 0]
  if (request === 'patch') return [major, minor, patch + 1]
  return parseVersion(request)
}

/** 比较两个三段版本：左大于右返回正数，相等返回 0。 */
function compare(left, right) {
  for (let i = 0; i < 3; i += 1) {
    if (left[i] !== right[i]) return left[i] - right[i]
  }
  return 0
}

const args = process.argv.slice(2)
const unknown = args.filter(item => item.startsWith('--') && item !== '--no-push')
const request = args.find(item => !item.startsWith('--'))
if (request === undefined || unknown.length > 0) {
  fail('用法：node scripts/release.mjs <patch|minor|major|x.y.z> [--no-push]')
}
const push = !args.includes('--no-push')

// 1. 前置检查：main 分支、工作区干净、与远端同步。
const branch = git('rev-parse', '--abbrev-ref', 'HEAD')
if (branch !== 'main') fail(`请在 main 分支发布（当前：${branch}）`)
if (git('status', '--porcelain') !== '') fail('工作区有未提交的改动，先提交或清理后再发布')
const head = git('rev-parse', 'HEAD')
const remote = git('ls-remote', 'origin', 'refs/heads/main').split(/\s+/)[0]
if (remote !== head) fail('本地 main 与 origin/main 不一致，先 git pull 或 git push 同步')

// 2. 计算并写入新版本号。
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
const current = parseVersion(manifest.version)
if (current === null) fail(`package.json 的版本不是 x.y.z 形式：${manifest.version}`)
const next = nextVersion(current, request)
if (next === null) fail(`无法识别的版本参数：${request}`)
const nextText = next.join('.')
if (compare(next, current) <= 0) fail(`新版本 ${nextText} 必须高于当前版本 ${manifest.version}`)
manifest.version = nextText
writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`)

// 3. 发布提交：这个提交的 SHA 就是索引里固定的 commit。
git('add', 'package.json')
git('commit', '-m', `release: v${nextText}`)
const releaseCommit = git('rev-parse', 'HEAD')

// 4. 把新版本写入插件索引并提交。
if (!existsSync(indexFile)) fail('缺少 index.json，先初始化插件索引')
const index = JSON.parse(readFileSync(indexFile, 'utf8'))
const entry = index.plugins?.find(plugin => plugin.name === manifest.name)
if (entry === undefined) fail(`index.json 中没有 ${manifest.name} 的条目`)
const repository = manifest.repository?.url?.replace(/\.git$/, '').replace(/\/$/, '')
if (typeof repository !== 'string' || repository === '') fail('package.json 缺少 repository.url，无法生成索引的 Git 地址')
const version = {
  version: nextText,
  publishTimestamp: Math.floor(Date.now() / 1000),
  source: { type: 'git', url: repository, commit: releaseCommit },
  ...(typeof manifest.engines?.dsh === 'string' ? { engines: { dsh: manifest.engines.dsh } } : {}),
}
// 新版本一定高于已发布的版本，放在最前面即可保持降序。
entry.versions = [version, ...entry.versions.filter(item => item.version !== nextText)]
writeFileSync(indexFile, `${JSON.stringify(index, null, 2)}\n`)
git('add', 'index.json')
git('commit', '-m', `chore: publish v${nextText} to plugin index`)

// 5. 推送：DSH 的“发现”标签会从 GitHub 读取新的 index.json。
if (push) git('push', 'origin', 'main')
console.log(`v${nextText} 已发布（提交 ${releaseCommit.slice(0, 12)}）${push ? '，已推送到 origin/main' : '（未推送，仅本地提交）'}`)
console.log('打开 DSH：插件 → 发现 → 刷新，在卡片上点「更新」即可升级。')
