// CHANGELOG.md is the sole version ledger. Only --write edits that file.
import {execFileSync} from 'node:child_process'
import {readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const file = new URL('../CHANGELOG.md', import.meta.url)
const repo = 'https://github.com/haviolin21/SEOUL-BETWEEN'
const git = (...args) => execFileSync('git', args, {
  cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']
}).trim()

function run([level, write, ...extra]) {
  const levels = ['major', 'minor', 'patch']
  if ((level !== undefined && !levels.includes(level)) || (write !== undefined && write !== '--write') || extra.length) {
    throw Error('사용법은 npm run versions 또는 npm run versions -- patch|minor|major [--write] 입니다.')
  }
  const log = readFileSync(file, 'utf8')
  const latest = /^## \[v(\d+\.\d+\.\d+)\]\(([^)]+)\) · (\d{4}-\d\d-\d\d)$/m.exec(log)
  if (!latest || log.indexOf('\n## ') + 1 !== latest.index) throw Error('첫 버전 제목의 번호, 링크, 날짜를 확인하세요.')
  const [, number, url, date] = latest
  const base = url.split('/').at(-1)
  if (!/^[a-f0-9]{40}$/.test(base) || url !== repo + '/tree/' + base) throw Error('기준 코드 링크를 확인하세요.')
  console.log(`기록 기준  v${number} · ${date} · ${base.slice(0, 8)}\n${url}`)
  const pending = log.slice(latest.index).split('\n## ')[0].includes('[작성 중]')
  if (pending) console.log('최신 항목의 [작성 중] 표시와 내용을 검토하세요.')
  if (git('rev-parse', '--show-prefix') !== '') throw Error('서울 비트윈 Git 저장소에서 실행하세요.')
  try {
    git('merge-base', '--is-ancestor', base, 'HEAD')
  } catch {
    throw Error('기준 커밋을 현재 이력에서 찾지 못했습니다. 브랜치와 복제 깊이를 확인하세요.')
  }
  const dirty = git('status', '--short', '--untracked-files=normal', '--', 'dist')
  if (dirty) console.log('커밋되지 않은 체험 파일\n' + dirty)
  const head = git('log', '-1', '--format=%H', 'HEAD', '--', 'dist')
  const changed = head && git('rev-parse', head + ':dist') !== git('rev-parse', base + ':dist')
  if (!changed) {
    if (level) throw Error('기록할 새 체험 커밋이 없습니다.')
    console.log('커밋된 dist는 기준과 같습니다.')
    return
  }
  const range = base + '..' + head
  console.log('기록 이후의 변경\n' + git('log', '--reverse', '--format=%h %s', range, '--', 'dist'))
  console.log(git('diff', '--stat', range, '--', 'dist'))
  if (!level) return
  if (dirty || pending) throw Error('커밋되지 않은 체험 파일이나 작성 중인 항목을 먼저 확인하세요.')
  if (write && git('status', '--short', '--', 'CHANGELOG.md')) throw Error('편집 중인 CHANGELOG.md를 그대로 두었습니다.')

  const index = levels.indexOf(level)
  const next = number.split('.').map((x, i) => i < index ? x : i === index ? Number(x) + 1 : 0).join('.')
  const today = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Seoul'}).format(new Date())
  const block = [
    `## [v${next}](${repo}/tree/${head}) · ${today}`,
    '',
    '**[작성 중] 체험을 한 줄로 요약**',
    '',
    '- **이유** — 어떤 장면이나 조작이 아쉬웠는가?',
    '- **체험** — 어떤 상황에서 무엇이 달라졌는가?',
    `- **코드** — [${head.slice(0, 8)}](${repo}/commit/${head}) · [v${number}부터 비교](${repo}/compare/${base}...${head})`,
    '- **확인** — 자동 테스트 결과와 직접 확인한 장면, 기기, 조작을 기록한다.',
    '- **공개** — Pages 미확인 · Workers 미확인',
    '- **미확인** — 남은 문제와 다음 확인 방법을 적는다.',
    '', ''
  ].join('\n')
  if (!write) return console.log('\n미리보기 · 파일은 그대로입니다.\n\n' + block)
  writeFileSync(file, log.slice(0, latest.index) + block + log.slice(latest.index))
  console.log(`CHANGELOG.md에 v${next} 초안을 추가했습니다. 내용을 채우고 [작성 중]을 지우세요.`)
}

try {
  run(process.argv.slice(2))
} catch (error) {
  console.error(error.stderr ? 'Git 저장소와 커밋 이력을 확인하세요. ' + error.stderr.trim() : error.message)
  process.exitCode = 1
}
