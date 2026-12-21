#!/usr/bin/env node
/*
  UX 감사 근거 수집 프로브입니다.

  Chromium 에서 화면을 열고, 평가자가 눈대중으로 볼 것을 숫자로 돌려줍니다. 대비 값, 글자 크기 순위,
  레이블 간격, 줄 길이, 링크의 시그니파이어, 컨트롤 목록입니다. 무엇이 결함인지는 정하지 않습니다.
  읽는 사람이 반박할 수 있는 숫자를 건넬 뿐입니다.

    node probe.mjs <url> [--out DIR] [--mobile] [--act FILE] [--wait MS]
    node probe.mjs <url> --save-session auth.json   # 한 번, 직접 로그인
    node probe.mjs <url> --session auth.json        # 이후 로그인 상태로 감사

  측정값마다 그 값을 쓰는 원칙 slug 를 붙여 두었으므로, evidence.json 을 읽는 에이전트가
  점검 목록을 순서대로 따라갈 수 있습니다.
*/

import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

const argv = process.argv.slice(2);
if (!argv.length || argv[0].startsWith('-')) {
  console.error([
    '사용법: node probe.mjs <url|파일> [옵션]',
    '  --out DIR            evidence.json 과 스크린숏을 저장할 폴더',
    '  --mobile             1280x900 대신 390x844 로 실행',
    '  --wait MS            로드 후 대기 시간 (기본 600)',
    '  --act FILE           조작 점검용 JSON 단계 목록',
    '  --save-session FILE  보이는 브라우저를 열어 직접 로그인한 뒤 세션 저장',
    '  --session FILE       저장한 세션을 다시 써서 로그인 상태로 감사',
    '  --cookie "a=1; b=2"   프로젝트가 테스트용으로 만든 세션 쿠키 주입',
  ].join('\n'));
  process.exit(2);
}
const flag = (n, d) => { const i = argv.indexOf(n); return i === -1 ? d : argv[i + 1]; };
const has = (n) => argv.includes(n);

let target = argv[0];
if (!/^https?:|^file:/.test(target)) target = 'file://' + resolve(target);
const outDir = resolve(flag('--out', './ux-audit-out'));
const settle = Number(flag('--wait', 600));
const viewport = has('--mobile') ? { width: 390, height: 844 } : { width: 1280, height: 900 };
mkdirSync(outDir, { recursive: true });

// ---------------------------------------------------------------- 페이지 안 ---
// 문서 안에서 실행, 측정만 하고 판정 없음
const COLLECT_SRC = readFileSync(new URL('./collect.js', import.meta.url), 'utf8');

// ------------------------------------------------------------------ 구동 ---
/*
  실제 화면은 대부분 로그인 뒤에 있습니다. 언제나 로그아웃 상태로 시작하는 프로브는 로그인 페이지를
  감사하고 엉뚱한 화면을 자신 있게 보고합니다.

  --save-session 은 보이는 브라우저를 열고 기다립니다. 사람이 직접 로그인하고 Enter 를 누르면
  쿠키와 localStorage 를 파일에 씁니다. 이 스크립트는 누구의 비밀번호도 입력하거나 전달받거나 보지
  않습니다. 로그인으로 생긴 세션만 옮깁니다. --session 은 그 파일을 다시 읽어 이후 실행을 로그인
  상태로 시작합니다.
*/
const sessionFile = flag('--session', null);
const saveSession = flag('--save-session', null);

const browser = await chromium.launch({ headless: !saveSession });
const ctx = await browser.newContext({
  viewport, deviceScaleFactor: 2, reducedMotion: 'no-preference',
  ...(sessionFile && existsSync(resolve(sessionFile)) ? { storageState: resolve(sessionFile) } : {}),
});
/*
  프로젝트의 테스트 코드에는 거의 언제나 일회용 신원으로 로그인 세션을 만드는 방법이 있습니다.
  시드 스크립트, 픽스처 도우미, `sessionCookieFor(email)` 같은 것입니다. 가장 싸고 안전한 길입니다.
  비밀번호가 필요 없고, 계정을 새로 만들지 않으며, 누군가의 실제 데이터베이스가 아니라 테스트
  데이터베이스를 가리킵니다. --cookie 는 그 도우미가 돌려준 값을 Cookie 헤더 형식으로 받습니다
  ("session=abc" 또는 "a=1; b=2").
*/
const cookieArg = flag('--cookie', null);
if (cookieArg) {
  const origin = new URL(target).origin;
  await ctx.addCookies(cookieArg.split(';').map((pair) => {
    const i = pair.indexOf('=');
    if (i === -1) throw new Error(`--cookie 값은 name=value 형식이어야 합니다. 받은 값: ${pair.trim()}`);
    return { name: pair.slice(0, i).trim(), value: pair.slice(i + 1).trim(), url: origin };
  }));
}

const page = await ctx.newPage();

if (saveSession) {
  await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 45000 });
  console.error(`\n  브라우저 창을 열었습니다: ${target}`);
  console.error('  그 창에서 직접 로그인하고 감사할 화면으로 이동해 주세요.');
  console.error('  이동했으면 여기서 Enter 를 눌러 세션을 저장합니다.\n');
  await new Promise((r) => { process.stdin.resume(); process.stdin.once('data', r); });
  await ctx.storageState({ path: resolve(saveSession) });
  console.error(`세션을 저장했습니다: ${resolve(saveSession)}`);
  console.error('--session <파일> 로 다시 실행하면 로그인 상태로 감사합니다. 이 파일은 살아 있는');
  console.error('로그인입니다. 저장소에 넣지 말고 감사가 끝나면 지워 주세요.');
  await browser.close();
  process.exit(0);
}

const console_ = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console_.push(`${m.type()}: ${m.text()}`.slice(0, 300)); });
page.on('pageerror', (e) => console_.push('pageerror: ' + String(e).slice(0, 300)));

await page.goto(target, { waitUntil: 'networkidle', timeout: 45000 }).catch(async () => {
  await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 45000 });
});
await page.waitForTimeout(settle);

const evidence = await page.evaluate(`${COLLECT_SRC}; collectUxEvidence()`);
evidence.consoleMessages = console_;
evidence.capturedAs = has('--mobile') ? 'mobile' : 'desktop';

const shot = join(outDir, `${evidence.capturedAs}.png`);
await page.screenshot({ path: shot, fullPage: true });

// 흐림 테스트 (시각적 위계 역량): 세부를 흐리고 남는 것이 페이지의 목적과 같은지 확인
await page.addStyleTag({ content: 'html{filter:blur(4px)!important}' });
const squint = join(outDir, `${evidence.capturedAs}-squint.png`);
await page.screenshot({ path: squint, fullPage: false });
await page.addStyleTag({ content: 'html{filter:none!important}' });

// --- 조작 점검: 가만히 보면 보이지 않는 2단계 원칙 ---
// --act 형식: [{"do":"click|fill|type|press|wait|back|forward","selector":"...","value":"...","label":"..."}]
evidence.interactions = [];
const actFile = flag('--act', null);
if (actFile) {
  const steps = JSON.parse(readFileSync(resolve(actFile), 'utf8'));
  for (const [i, s] of steps.entries()) {
    const before = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    const t0 = Date.now();
    let error = null;
    try {
      if (s.do === 'click') await page.click(s.selector, { timeout: 5000 });
      else if (s.do === 'fill') await page.fill(s.selector, s.value ?? '', { timeout: 5000 });
      else if (s.do === 'type') await page.type(s.selector, s.value ?? '', { delay: 60, timeout: 5000 });
      else if (s.do === 'press') await page.press(s.selector, s.value ?? 'Enter', { timeout: 5000 });
      else if (s.do === 'wait') await page.waitForTimeout(Number(s.value ?? 500));
      // 되돌아갈 길 점검은 브라우저 자체 뒤로 가기만 사용 (이전 화면 링크 클릭은 이동이라 URL 상태가 사라짐)
      else if (s.do === 'back') await page.goBack({ waitUntil: 'domcontentloaded' });
      else if (s.do === 'forward') await page.goForward({ waitUntil: 'domcontentloaded' });
    } catch (e) { error = String(e).split('\n')[0].slice(0, 200); }

    // 300ms 안의 반응은 시스템 상태의 답, 대기 후 결과는 별개의 질문
    await page.waitForTimeout(300);
    const at300 = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    await page.waitForTimeout(Math.max(0, (s.settle ?? 1200) - 300));
    const after = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));

    const diff = (a, b) => { const A = new Set(a.split(/(?<=[.!?])\s|\s{2,}/)); return b.split(/(?<=[.!?])\s|\s{2,}/).filter((x) => x.trim() && !A.has(x)).slice(0, 8); };
    const shotPath = join(outDir, `act-${String(i + 1).padStart(2, '0')}.png`);
    await page.screenshot({ path: shotPath, fullPage: false });

    evidence.interactions.push({
      step: i + 1, label: s.label || `${s.do} ${s.selector}`, action: s, error,
      elapsedMs: Date.now() - t0,
      acknowledgedWithin300ms: at300 !== before,          // system-status / appropriate-feedback
      newTextAt300ms: diff(before, at300),
      newTextAfterSettle: diff(before, after),
      textDisappeared: diff(after, before),
      screenshot: shotPath,
      // 지금 보이는 영역만 수집 (숨은 노드의 지난 오류 문구는 아무도 보지 못한 메시지)
      liveRegions: await page.evaluate(() => [...document.querySelectorAll('[aria-live],[role=status],[role=alert]')]
        .filter((el) => {
          const r = el.getBoundingClientRect(), s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && parseFloat(s.opacity) > 0.05;
        })
        .map((el) => ({ role: el.getAttribute('role') || el.getAttribute('aria-live'), text: (el.innerText || '').trim().slice(0, 200) })).filter((x) => x.text)),
      invalidFields: await page.evaluate(() => [...document.querySelectorAll('[aria-invalid=true],:invalid')]
        .filter((el) => el.matches('input,select,textarea')).map((el) => el.id || el.name || el.tagName)),
    });
  }
  const final = join(outDir, 'after-interaction.png');
  await page.screenshot({ path: final, fullPage: true });
  evidence.finalScreenshot = final;
}

writeFileSync(join(outDir, 'evidence.json'), JSON.stringify(evidence, null, 2));
await browser.close();

const p = evidence.byPrinciple;
console.log(`점검 대상  ${evidence.url}`);
console.log(`저장 위치  ${outDir}`);
console.log(`스크린숏   ${shot}\n           ${squint}${evidence.finalScreenshot ? '\n           ' + evidence.finalScreenshot : ''}`);
console.log(`개수       조작 요소 ${p['cognitive-load'].interactiveCount}, 입력 칸 ${p['smart-defaults'].length}, 글 덩어리 ${p.readability.length}, 글자 크기 ${p['cognitive-load'].distinctFontSizes.length}단계`);
console.log(`가장 큰 글자:       "${(p.scale[0] || {}).text}" @ ${(p.scale[0] || {}).fontSize}px`);
console.log(`가장 흐린 컨트롤:   "${(p.contrast[0] || {}).text}" @ 대비 ${(p.contrast[0] || {}).textContrast}`);
