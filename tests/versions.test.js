import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync, spawnSync} from 'node:child_process'
import {copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'

// Isolate version checks from the developer's checkout, Git config and hooks.
function sample(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'seoul-between-'))
  t.after(() => rmSync(cwd, {recursive: true, force: true}))
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')))
  Object.assign(env, {GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(cwd, 'empty-config')})
  const opts = {cwd, env, encoding: 'utf8'}
  const git = (...args) => execFileSync('git', args, opts).trim()
  const run = (...args) => spawnSync(process.execPath, ['tools/versions.mjs', ...args], opts)
  const write = (name, data) => writeFileSync(join(cwd, name), data)
  const read = () => readFileSync(join(cwd, 'CHANGELOG.md'), 'utf8')
  const commit = (name, data) => {
    write(name, data)
    git('add', name)
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', name)
    return git('rev-parse', 'HEAD')
  }
  git('init', '-q', '--object-format=sha1')
  for (const dir of ['dist', 'tools']) mkdirSync(join(cwd, dir))
  copyFileSync(new URL('../tools/versions.mjs', import.meta.url), join(cwd, 'tools/versions.mjs'))
  const base = commit('dist/index.html', 'first')
  commit('CHANGELOG.md', `# History\n\n## [v1.2.3](https://github.com/haviolin21/SEOUL-BETWEEN/tree/${base}) · 2026-12-14\n\n기존 기록\n`)
  return {run, read, write, commit, git, base}
}

test('Documentation-only commits and identical restored assets leave the version unchanged', t => {
  const {run, read, commit} = sample(t)
  const original = read()
  assert.equal(run().status, 0)
  assert.notEqual(run('patch', '--write').status, 0)
  commit('dist/index.html', 'second')
  commit('dist/index.html', 'first')
  assert.notEqual(run('minor', '--write').status, 0)
  assert.equal(read(), original)
})

test('Previews use the last scene commit and writing a draft preserves history without committing', t => {
  const {run, read, commit, git, base} = sample(t)
  const original = read()
  const scene = commit('dist/index.html', 'second')
  const head = commit('README.md', 'updated')
  for (const [kind, next] of [['patch', '1.2.4'], ['minor', '1.3.0'], ['major', '2.0.0']]) {
    const result = run(kind)
    assert.equal(result.status, 0, result.stderr)
    assert.ok(result.stdout.includes(`## [v${next}](https://github.com/haviolin21/SEOUL-BETWEEN/tree/${scene})`))
    assert.ok(result.stdout.includes(`${base}...${scene}`))
    assert.equal(read(), original)
  }
  assert.equal(run('minor', '--write').status, 0)
  assert.ok(read().endsWith(original.slice(original.indexOf('## '))))
  assert.equal(git('rev-parse', 'HEAD'), head)
  assert.match(run().stdout, /v1\.3\.0/)
  assert.notEqual(run('patch', '--write').status, 0)
})

test('A pending scene, an unfinished draft or a manual changelog edit cannot be overwritten', t => {
  const {run, read, write, commit} = sample(t)
  commit('dist/main.js', 'first')
  write('dist/main.js', 'pending')
  assert.notEqual(run('patch', '--write').status, 0)
  commit('dist/main.js', 'second')
  const manual = read() + '수동 변경\n'
  write('CHANGELOG.md', manual)
  assert.notEqual(run('patch', '--write').status, 0)
  assert.equal(read(), manual)
  commit('CHANGELOG.md', manual + '[작성 중]')
  assert.notEqual(run('patch', '--write').status, 0)
  assert.notEqual(run('typo', '--write').status, 0)
})
