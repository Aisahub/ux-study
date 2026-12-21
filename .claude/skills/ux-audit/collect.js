/*
  측정 단계를 함수 하나로 분리했습니다. 사본이 하나뿐이어야 하기 때문입니다.
  probe.mjs 는 이 파일을 읽어 실행하고, 이미 열린 Playwright MCP 세션(browser-qa)은
  이 함수를 browser_evaluate 에 그대로 붙여 넣을 수 있습니다. 호출하는 곳은 둘이어도
  정의는 하나이므로 두 경로의 숫자가 어긋나지 않습니다.

  문서 안에서 실행됩니다. 여기 있는 것은 모두 측정이며 판정은 하지 않습니다.
*/
function collectUxEvidence() {
  const px = (v) => parseFloat(v) || 0;
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && px(s.opacity) > 0.05;
  };
  const name = (el) => (el.getAttribute('data-element') || el.id ||
    (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '') ||
    el.tagName.toLowerCase());
  const text = (el) => (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 120);
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };

  // --- 색 계산 (WCAG 2.x 상대 휘도) ---
  const parse = (c) => {
    const m = String(c).match(/rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?/);
    return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
  };
  const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
  // 실제로 칠해진 배경이 나올 때까지 조상 요소를 따라 올라감 (투명 배경은 배경 아님)
  const effBg = (el) => {
    let n = el, acc = null;
    while (n && n !== document.documentElement.parentNode) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0) { acc = acc ? over(acc, c) : c; if (acc.a >= 0.999) return acc; }
      n = n.parentElement;
    }
    return acc && acc.a >= 0.999 ? acc : over(acc || { r: 0, g: 0, b: 0, a: 0 }, { r: 255, g: 255, b: 255, a: 1 });
  };
  /*
      뒤에 그라디언트나 사진이 있으면 배경색이 하나로 정해지지 않으므로 어떤 대비 값도 허구입니다.
      거짓 숫자를 내는 대신 측정 불가라고 적습니다. 믿을 수 없는 숫자는 근거의 빈자리보다 나쁩니다.
    */
  const paintedBehind = (el) => {
    let n = el;
    while (n && n !== document.documentElement.parentNode) {
      const s = getComputedStyle(n);
      if (s.backgroundImage && s.backgroundImage !== 'none') return true;
      const c = parse(s.backgroundColor);
      if (c && c.a >= 0.999) return false;
      n = n.parentElement;
    }
    return false;
  };
  const contrastOf = (el, fg, bg) => (!fg ? null : paintedBehind(el) ? 'unmeasurable-image-background' : ratio(over(fg, bg), bg));
  const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

  const all = [...document.querySelectorAll('body *')].filter(vis);
  const INTERACTIVE = 'a[href],button,input,select,textarea,[role=button],[role=link],[onclick],[tabindex]:not([tabindex="-1"])';
  const interactive = all.filter((el) => el.matches(INTERACTIVE));
  const textEls = all.filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));

  // --- scale: 크기로 드러나는 우선순위, 의도했든 아니든 ---
  const sizes = textEls.map((el) => {
    const s = getComputedStyle(el);
    return { element: name(el), tag: el.tagName.toLowerCase(), text: text(el), fontSize: px(s.fontSize), fontWeight: s.fontWeight, box: box(el) };
  }).filter((e) => e.text).sort((a, b) => b.fontSize - a.fontSize);

  // --- contrast: 중요도에 맞게 쓰였는지, 아예 쓰이지 않았는지 ---
  const contrast = interactive.map((el) => {
    const s = getComputedStyle(el);
    const fg = parse(s.color), bg = effBg(el);
    const own = parse(s.backgroundColor);
    const surround = el.parentElement ? effBg(el.parentElement) : bg;
    return {
      element: name(el), tag: el.tagName.toLowerCase(), text: text(el),
      fg: hex(fg || { r: 0, g: 0, b: 0 }), bg: hex(bg),
      textContrast: contrastOf(el, fg, bg),
      // 컨트롤이 놓인 바탕과 얼마나 떨어져 보이는지 (채운 면이 주변과 같으면 경계 없음)
      fillVsSurround: own && own.a > 0 ? ratio(over(own, surround), surround) : 1,
      fontSize: px(s.fontSize), disabled: el.disabled === true || el.getAttribute('aria-disabled') === 'true',
      box: box(el),
      filled: !!(own && own.a > 0.5),
    };
  }).sort((a, b) => (typeof a.textContrast === 'number' ? a.textContrast : 99) - (typeof b.textContrast === 'number' ? b.textContrast : 99));

  /*
      위의 두 숫자는 서로 다른 양이므로 **서로 순위를 매기면 안 됩니다.** 채운 버튼이 눈에 띄는 정도는
      채운 면이 페이지에서 떨어져 보이는 정도(fillVsSurround)이고, 평범한 링크는 글자와 바탕의
      차이(textContrast)입니다. 흰 바탕 검은 글자는 17.7이 나와도 평범한 글자일 뿐이고, 파란 바탕
      흰 글자는 5.2여도 화면을 누릅니다. 한 줄로 세우면 가장 눈에 띄는 컨트롤이 89개 가운데 22위가
      되고, 다른 숫자로 세우면 64위가 됩니다. 두 순위는 모두 허구입니다.

      그래서 같은 종류끼리 비교하고 흐림 이미지로 판정합니다. 아래 두 목록이 비교 그룹이며,
      충분히 눈에 띄는지는 그 페이지 안의 문제라서 어느 쪽에도 고정 기준을 두지 않습니다.
    */
  const filledControls = contrast.filter((c) => c.filled)
    .sort((a, b) => b.fillVsSurround - a.fillVsSurround);
  const flatControls = contrast.filter((c) => !c.filled)
    .sort((a, b) => (typeof b.textContrast === 'number' ? b.textContrast : 0) - (typeof a.textContrast === 'number' ? a.textContrast : 0));

  // --- readability / legibility: 덩어리로 편한지, 글자 하나하나가 또렷한지 ---
  const readability = textEls.filter((el) => text(el).length > 60).map((el) => {
    const s = getComputedStyle(el);
    const fs = px(s.fontSize);
    const lh = s.lineHeight === 'normal' ? fs * 1.2 : px(s.lineHeight);
    const fg = parse(s.color), bg = effBg(el);
    const raw = (el.innerText || '').trim();
    // 대략값이지만 안정적: 라틴 글자 평균 폭 0.5em 가정
    const cpl = Math.round(el.getBoundingClientRect().width / (fs * 0.5));
    return {
      element: name(el), text: raw.slice(0, 160), chars: raw.length,
      fontSize: fs, lineHeightRatio: +(lh / fs).toFixed(2), charsPerLine: cpl,
      contrast: contrastOf(el, fg, bg),
      sentences: (raw.match(/[.!?。！？]/g) || []).length,
      longestSentence: Math.max(0, ...raw.split(/[.!?。！？]/).map((x) => x.trim().split(/\s+/).length)),
    };
  }).sort((a, b) => b.chars - a.chars);

  // --- proximity: 마크업보다 먼저 간격이 소속을 정함 ---
  const labels = [...document.querySelectorAll('label')].filter(vis).map((el) => {
    const r = el.getBoundingClientRect();
    const forId = el.getAttribute('for');
    let own = forId ? document.getElementById(forId) : el.querySelector('input,select,textarea');
    // 대체 규칙: 바로 아래 컨트롤 (읽는 사람이 읽는 방식)
    if (!own) { const c = [...document.querySelectorAll('input,select,textarea')].filter(vis).filter((i) => i.getBoundingClientRect().top >= r.bottom - 1); own = c.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0]; }
    const above = [...document.querySelectorAll('input,select,textarea')].filter(vis)
      .filter((i) => i.getBoundingClientRect().bottom <= r.top + 1)
      .sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0];
    const gapBelow = own ? Math.round(own.getBoundingClientRect().top - r.bottom) : null;
    const gapAbove = above ? Math.round(r.top - above.getBoundingClientRect().bottom) : null;
    return {
      element: name(el), text: text(el), ownField: own ? name(own) : null,
      gapToOwnField: gapBelow, gapToFieldAbove: gapAbove,
      // 과정이 가르치는 신호: 자기가 맡지 않은 칸에 붙은 레이블
      readsAsCaptionForFieldAbove: gapAbove !== null && gapBelow !== null && gapAbove < gapBelow,
    };
  });

  // --- signifier: 클릭되는 요소가 가만히 있을 때도 그렇게 보이는지 ---
  const signifier = interactive.filter((el) => el.matches('a[href],[role=link],[onclick],[role=button]')).map((el) => {
    const s = getComputedStyle(el);
    const p = el.parentElement ? getComputedStyle(el.parentElement) : s;
    const border = ['Top', 'Right', 'Bottom', 'Left'].some((d) => px(s['border' + d + 'Width']) > 0);
    const cues = {
      underline: s.textDecorationLine.includes('underline'),
      border, background: (parse(s.backgroundColor) || { a: 0 }).a > 0.05,
      boxShadow: s.boxShadow !== 'none',
      colourDiffersFromProse: s.color !== p.color,
      weightDiffersFromProse: s.fontWeight !== p.fontWeight,
      cursorPointer: s.cursor === 'pointer',
    };
    const visualCues = ['underline', 'border', 'background', 'boxShadow', 'colourDiffersFromProse', 'weightDiffersFromProse'].filter((k) => cues[k]);
    return { element: name(el), tag: el.tagName.toLowerCase(), text: text(el), cues, visualCueCount: visualCues.length, visualCues };
  }).sort((a, b) => a.visualCueCount - b.visualCueCount);

  // --- disabled-state: 쓸 수 없는 요소는 쓸 수 없어 보여야 함 ---
  const disabled = interactive.filter((el) => el.disabled === true || el.getAttribute('aria-disabled') === 'true').map((el) => {
    const s = getComputedStyle(el);
    const fg = parse(s.color), bg = effBg(el);
    return { element: name(el), text: text(el), opacity: px(s.opacity), contrast: contrastOf(el, fg, bg), cursor: s.cursor, hasHint: !!(el.getAttribute('title') || el.getAttribute('aria-describedby')) };
  });

  // --- consistency: 같은 일, 다른 이름이나 다른 모양 ---
  const actions = interactive.filter((el) => el.matches('a[href],button,[role=button]')).map((el) => {
    const s = getComputedStyle(el);
    return { element: name(el), text: text(el), href: el.getAttribute('href') || null, tag: el.tagName.toLowerCase(), style: `${s.backgroundColor}|${s.color}|${s.borderRadius}|${s.fontSize}`, box: box(el) };
  });
  const sameTargetDifferentLabel = [];
  const seenHref = {};
  for (const a of actions.filter((a) => a.href && a.href !== '#')) { (seenHref[a.href] ||= []).push(a); }
  for (const [href, group] of Object.entries(seenHref)) {
    const labels = [...new Set(group.map((g) => g.text.toLowerCase()))];
    if (labels.length > 1) sameTargetDifferentLabel.push({ href, variants: group.map((g) => ({ element: g.element, text: g.text })) });
  }
  const sameLabelDifferentStyle = [];
  const seenText = {};
  for (const a of actions) { if (a.text) (seenText[a.text.toLowerCase()] ||= []).push(a); }
  for (const [t, group] of Object.entries(seenText)) {
    if (new Set(group.map((g) => g.style)).size > 1) sameLabelDifferentStyle.push({ text: t, variants: group.map((g) => ({ element: g.element, style: g.style })) });
  }
  /*
      한 가지 일을 하는 두 컨트롤이 다른 이름을 쓰는 것이 가장 흔한 일관성 결함이고, 맞춰 볼 href 도
      없습니다. CSV 내보내기와 다운로드는 같은 버튼이 두 번 있는 것입니다. 동사 유의어로 짝을 찾는
      것이 가장 싸며, 정말 같은 일인지는 읽는 사람이 판단합니다.
    */
  const SYNONYMS = [
    ['export', 'download', 'save as', 'get', 'csv', '내보내기', '다운로드', '导出', '下载'],
    ['delete', 'remove', 'discard', 'trash', '삭제', '제거', '删除', '移除'],
    ['edit', 'change', 'modify', 'update', '수정', '편집', '변경', '编辑', '修改'],
    ['add', 'create', 'new', '추가', '만들기', '새', '添加', '新建'],
    ['save', 'apply', 'confirm', 'submit', '저장', '적용', '확인', '保存', '应用', '确认'],
    ['cancel', 'close', 'dismiss', '취소', '닫기', '取消', '关闭'],
  ];
  const synonymCandidates = [];
  for (const family of SYNONYMS) {
    const hits = actions.filter((a) => a.text && family.some((w) => a.text.toLowerCase().includes(w)));
    const distinct = [...new Set(hits.map((h) => h.text.toLowerCase()))];
    if (distinct.length > 1) {
      synonymCandidates.push({
        family: family.slice(0, 4).join('/'),
        variants: hits.map((h) => ({ element: h.element, text: h.text, style: h.style })),
        note: '같은 동사 계열, 다른 표현. 같은 일인지 확인한 뒤 보고',
      });
    }
  }

  // --- information-scent: 눌러 보기 전에 도착할 곳을 말하는 링크인지 ---
  // 근거: UX 심리학 과정 27번 아티클 (Information Scent)
  // 측정 대상: 갈 곳을 말하지 않는 링크 글자, 같은 글자에 다른 도착지
  const GENERIC = /^(more|read more|learn more|see more|view more|details|click here|here|link|this|더\s*보기|더보기|자세히(\s*보기)?|여기|바로\s*가기|이동|보기|링크|更多|详情|点击这里|这里)$/i;
  const links = interactive.filter((el) => el.matches('a[href],[role=link]'));
  const genericLinks = links.filter((el) => GENERIC.test((el.innerText || '').trim().replace(/\s+/g, ' ')))
    // aria-label 이 갈 곳을 보충하면 제외, 시각 사용자 기준 판단은 스크린숏 확인
    .map((el) => ({ element: name(el), text: (el.innerText || '').trim(), href: el.getAttribute('href'), ariaLabel: el.getAttribute('aria-label') || null }))
    .filter((l) => !l.ariaLabel || GENERIC.test(l.ariaLabel.trim()));
  const byLabel = {};
  for (const el of links) {
    const t = text(el).toLowerCase(), href = el.getAttribute('href');
    if (t && href && href !== '#') (byLabel[t] ||= new Set()).add(href);
  }
  const sameLabelDifferentTarget = Object.entries(byLabel).filter(([, hrefs]) => hrefs.size > 1)
    .map(([label, hrefs]) => ({ text: label, targets: [...hrefs].slice(0, 6) }));
  const scent = { genericLinks, sameLabelDifferentTarget };

  // --- control-fit: 선택지 세 개를 감추는 드롭다운은 손해 ---
  const selects = [...document.querySelectorAll('select')].filter(vis).map((el) => ({
    element: name(el), optionCount: el.options.length,
    options: [...el.options].slice(0, 12).map((o) => o.text.trim()),
    hidesFewOptions: el.options.length > 0 && el.options.length <= 4,
  }));

  // --- smart-defaults: 제품이 알 수 있었는데도 묻는 값 ---
  const fields = [...document.querySelectorAll('input,select,textarea')].filter(vis)
    .filter((el) => !['hidden', 'submit', 'button'].includes(el.type)).map((el) => ({
      element: name(el), type: el.type || el.tagName.toLowerCase(),
      label: (el.labels && el.labels[0] ? el.labels[0].innerText : '') || el.getAttribute('aria-label') || el.placeholder || '',
      empty: !el.value, required: el.required, autocomplete: el.getAttribute('autocomplete') || null,
      hasPlaceholderOnly: !!el.placeholder && !(el.labels && el.labels.length),
      describedBy: el.getAttribute('aria-describedby') || null,
      invalidNow: el.getAttribute('aria-invalid') === 'true',
    }));

  // --- sense-of-place: 지금 어디이고 얼마나 왔는지 ---
  const bodyText = document.body.innerText || '';
  const place = {
    title: document.title,
    h1: [...document.querySelectorAll('h1')].filter(vis).map(text),
    headingOutline: [...document.querySelectorAll('h1,h2,h3,h4')].filter(vis).map((el) => `${el.tagName} ${text(el)}`),
    stepIndicator: (bodyText.match(/step\s*\d+\s*(of|\/)\s*\d+|\d+\s*\/\s*\d+\s*단계|第\s*\d+\s*步/i) || [null])[0],
    breadcrumb: !!document.querySelector('[aria-label*=readcrumb i],nav ol,nav ul[class*=crumb i]'),
  };

  // --- emergency-exit / undo: 끝까지 하는 것 말고 나가는 길 ---
  const EXIT = /^(cancel|close|back|exit|dismiss|취소|닫기|뒤로|取消|关闭|返回)$/i;
  const UNDO = /(undo|revert|restore|되돌리|실행\s*취소|撤销|还原)/i;
  const exits = {
    exitControls: interactive.filter((el) => EXIT.test(text(el))).map((el) => ({ element: name(el), text: text(el) })),
    undoMentions: (bodyText.match(new RegExp(UNDO, 'gi')) || []).length,
    dialogs: [...document.querySelectorAll('[role=dialog],dialog[open],[aria-modal=true]')].filter(vis)
      .map((d) => ({ element: name(d), hasExit: [...d.querySelectorAll(INTERACTIVE)].some((el) => EXIT.test(text(el))) })),
  };

  // --- expanded-acronym: 풀어 쓴 말을 본 적 없는 약어 ---
  const acronyms = {};
  for (const m of bodyText.matchAll(/\b([A-Z]{2,6})\b/g)) {
    const a = m[1];
    if (/^(OK|ID|AM|PM|USD|EUR|KRW|CSV|PDF|URL|FAQ)$/.test(a)) continue;
    const around = bodyText.slice(Math.max(0, m.index - 140), m.index + 140);
    const expanded = new RegExp(a.split('').join('[a-z]+\\s+') + '[a-z]*', 'i').test(around) ||
      new RegExp('\\(\\s*' + a + '\\s*\\)').test(around);
    (acronyms[a] ||= { acronym: a, occurrences: 0, expandedNearby: false });
    acronyms[a].occurrences++;
    acronyms[a].expandedNearby ||= expanded;
  }

  // --- 텍스트 모음: 전문 용어와 멘탈 모델은 측정이 아니라 판단 대상 ---
  const corpus = {
    headings: place.headingOutline,
    buttons: [...new Set(interactive.filter((el) => el.matches('button,[role=button],input[type=submit]')).map(text).filter(Boolean))],
    links: [...new Set(interactive.filter((el) => el.matches('a[href]')).map(text).filter(Boolean))],
    fieldLabels: [...new Set(fields.map((f) => f.label).filter(Boolean))],
    bodyText: bodyText.replace(/\s+/g, ' ').slice(0, 6000),
  };

  // --- offscreen: 뷰포트가 닿지 않는 동작 (스킬 측정 보조) ---
  /*
      뷰포트 밖에 놓인 컨트롤은 아무리 중요해도 시각적 비중이 0이고, 가로 스크롤 컨테이너는 그 사실을
      알리지 않고 감춥니다. 눈대중 대신 측정합니다. 문서 자체는 옆으로 스크롤되지 않아 단순 점검은
      통과하는데, 주요 동작은 스크롤 영역 안에서 오른쪽 끝을 400px 넘어 있는 경우가 있기 때문입니다.
    */
  const scrollers = [...document.querySelectorAll('*')].filter((el) => {
    const s = getComputedStyle(el);
    return /auto|scroll/.test(s.overflowX) && el.scrollWidth - el.clientWidth > 8;
  }).map((el) => ({
    element: name(el), hiddenPx: Math.round(el.scrollWidth - el.clientWidth),
    // 더 있다는 신호(그림자, 화살표, 반쯤 보이는 열)는 CSS 로 증명 불가, 감춰진 폭만 기록하고 스크린숏 확인
    scrollbarAlwaysVisible: getComputedStyle(el).overflowX === 'scroll',
  }));
  /*
      화면 밖에 있는 이유는 둘이고 결함은 하나뿐입니다. 화면 밖에 대기하는 drawer(드로어)는 열면 닿습니다.
      가로 스크롤 영역의 오른쪽 끝 너머 컨트롤은, 아무것도 스크롤된다고 알리지 않는 컨테이너를 읽는 사람이
      스스로 스크롤해야만 닿습니다. 둘을 나누지 않으면 드로어의 내비게이션 링크 서른 개가 정말 중요한
      발견 하나를 덮어 버립니다.
    */
  const scrollerOf = (el) => {
    let n = el.parentElement;
    while (n) {
      const s = getComputedStyle(n);
      if (/auto|scroll/.test(s.overflowX) && n.scrollWidth - n.clientWidth > 8) return n;
      n = n.parentElement;
    }
    return null;
  };
  const offCanvas = (el) => {
    let n = el;
    while (n && n !== document.body) {
      const s = getComputedStyle(n);
      if (s.transform !== 'none' || n.getAttribute('aria-hidden') === 'true') return name(n);
      n = n.parentElement;
    }
    return null;
  };
  const offscreenActions = interactive.filter((el) => {
    const r = el.getBoundingClientRect();
    return r.right <= 0 || r.left >= innerWidth;
  }).map((el) => {
    const sc = scrollerOf(el);
    return {
      element: name(el), text: text(el), box: box(el), viewportWidth: innerWidth,
      // 보고 대상은 scroller, off-canvas 는 대개 드로어
      reason: sc ? 'inside-horizontal-scroller' : (offCanvas(el) ? 'off-canvas' : 'unknown'),
      scroller: sc ? name(sc) : null, drawer: sc ? null : offCanvas(el),
    };
  });
  const clippedActions = interactive.filter((el) => {
    const r = el.getBoundingClientRect();
    return r.left < innerWidth && r.right > innerWidth;
  }).map((el) => ({ element: name(el), text: text(el), cutOffPx: Math.round(el.getBoundingClientRect().right - innerWidth) }));

  // --- cognitive-load: 너무 많다는 느낌을 숫자로 ---
  const load = {
    interactiveCount: interactive.length,
    formFieldCount: fields.length,
    distinctFontSizes: [...new Set(sizes.map((s) => s.fontSize))].sort((a, b) => b - a),
    distinctTextColours: [...new Set(textEls.map((el) => getComputedStyle(el).color))].length,
    wordCount: bodyText.trim().split(/\s+/).length,
  };

  return {
    url: location.href, title: document.title,
    viewport: { w: innerWidth, h: innerHeight }, scrollHeight: document.documentElement.scrollHeight,
    byPrinciple: {
      scale: sizes.slice(0, 25),
      contrast, filledControls, flatControls, readability, proximity: labels, signifier, 'disabled-state': disabled,
      consistency: { sameTargetDifferentLabel, sameLabelDifferentStyle, synonymCandidates, actions },
      'control-fit': selects, 'smart-defaults': fields, 'sense-of-place': place,
      'emergency-exit': exits, 'expanded-acronym': Object.values(acronyms),
      'information-scent': scent,
      'cognitive-load': load,
      'offscreen': { scrollers, offscreenActions, clippedActions },
    },
    corpus,
  };
}
