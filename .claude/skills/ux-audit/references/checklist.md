# 원칙 점검 목록

새 화면을 볼 때마다 처음부터 끝까지 한 번씩 훑습니다. **데스크톱과 390px 휴대폰에서 각각 한 번씩 실행합니다.** `--mobile` 실행은 선택이 아닙니다. 주요 동작이 화면 밖으로 밀려나는 일은 좁은 폭에서만 일어납니다.

**체크 표시는 점검했고 결함을 찾지 못했다는 뜻입니다.** 그 원칙이 있다는 뜻이 아닙니다.

## 이 목록의 출처

ux-study 과정이 가르치는 내용을 그대로 옮겼습니다. 과정에 없는 것은 스킬 측정 보조로 따로 표시했습니다.

- 원칙 이름, 정의, 근거 문장: 원칙 용어집 `content/glossary/<slug>.md` 의 한국어 원문 그대로
- 역량과 단계: `content/competencies/` 와 `content/config.md` 의 단계 구성
- NN/g 출처: 용어집 항목의 `source`
- 심리학 근거: UX 심리학 과정 `content/psychology/course.json` 의 섹션과 아티클 번호, 용어표 `terms.json` 의 연결. 선택 항목이며 결함 판정에는 쓰지 않습니다.

용어집이 바뀌면 이 목록도 따라 바꿉니다. 근거 문장을 손으로 다듬지 않습니다. 과정에서 학습자가 쓰는 문장과 이 스킬이 보고서에 쓰는 문장이 같아야 읽는 사람이 원문을 찾아 확인할 수 있습니다.

## 표기 규칙

- **evidence**: `evidence.json` 의 `byPrinciple.<slug>` 위치
- **[판단]**: 프로브가 측정하지 못하는 원칙. 스크린숏이나 텍스트를 보고 직접 판단합니다.
- **[스킬 측정 기준]**: 과정이 수치를 주지 않아 스킬이 정한 기준. 근거로 인용할 때는 과정의 원칙이 아니라 측정 보조라고 밝힙니다.
- **근거 문장**: 용어집의 `justification`. 그대로 붙여 넣는 문장이 아니라 문장의 틀입니다. 원칙의 논지(무엇이 왜 문제인지)와 문장 구조는 유지하되, 대괄호 밖의 서술도 실제 관찰과 맞게 고쳐 씁니다. 예를 들어 메시지가 전혀 없는 화면에 무엇이 잘못됐는지는 말한다는 구절을 남기거나, 스크롤 영역을 클릭이 된다고 쓰면 관찰과 어긋난 보고가 됩니다. 보고 전에 맨 끝의 근거 문장 대조로 한 번 더 확인합니다.

## 화면 요소 이름

발견 사항의 요소는 화면이 부르는 이름, 곧 사용자가 보는 글자 그대로 적습니다. CSS 클래스 이름은 쓰지 않습니다.

그 뒤에 용어표 화면 요소 분류의 표준 이름을 붙입니다. 화면 글자가 `저장` 인 버튼이면 `저장 버튼(button)` 으로 적습니다. 발견 하나에서 처음 나올 때는 `한국어 이름(English name)` 으로, 그다음부터는 한국어 이름만 씁니다. 목록에 없는 요소(표, 카드 등)는 지어낸 이름 대신 일반적인 한국어 낱말로 적습니다.

출처는 용어표 `content/psychology/terms.json` 의 화면 요소 분류이며, 각 항목의 정의는 NN/g UI 요소 용어집(https://www.nngroup.com/articles/ui-elements-glossary/)을 따릅니다. 용어표가 바뀌면 이 목록도 따라 바꿉니다.

- **입력(Input)**: 버튼(button), 체크박스(checkbox), 라디오 버튼(radio button), 토글 스위치(toggle switch), 텍스트 필드(text field), 드롭다운 리스트(dropdown list), 콤보 박스(combo box), 리스트 박스(listbox), 슬라이더(slider), 스테퍼(input stepper), 데이트 피커(date picker), 세그먼트 컨트롤(segmented control), 스플릿 버튼(split button)
- **탐색(Navigation)**: 링크(link), 앵커 링크(anchor link), 브레드크럼(breadcrumbs), 탭(tabs), 아코디언(accordion), 드롭다운 메뉴(dropdown menu), 메가 메뉴(megamenu), 드로어 메뉴(drawer menu), 컨텍스트 메뉴(contextual menu)
- **피드백(Feedback)**: 프로그레스 바(progress bar), 스피너(spinner), 스켈레톤 UI(skeleton screen), 토스트(snackbar, toast), 배지(badge)
- **오버레이(Overlays)**: 모달 대화상자(modal dialog), 비모달 대화상자(nonmodal dialog), 팝오버(popup, popover), 툴팁(tooltip), 바텀 시트(bottom sheet), 사이드 시트(side sheet)

## 세 그룹과 단계

세 그룹의 순서는 결함을 얼마나 찾기 어려운지에 따릅니다. 과정의 세 단계와 같은 기준입니다.

- **A 그룹, 가만히 보면 보이는 것**: 1단계 역량. 시각적 위계, 가독성, 일관성, 클릭 가능성 인지
- **B 그룹, 직접 조작해야 보이는 것**: 2단계 역량. 시스템 상태, 오류 처리, 폼 부담, 되돌아갈 길과 통제권
- **C 그룹, 읽는 사람을 먼저 정해야 보이는 것**: 3단계 역량. 전문 용어, 멘탈 모델 불일치

3단계의 나머지 두 역량인 휴리스틱 평가와 실제 사용자 검증은 화면이 아니라 평가하는 방법을 다룹니다. 그래서 맨 끝의 품질 점검에 들어갑니다.

---

## A 그룹 · 가만히 보면 보이는 것 (11개)

### 1. visual-hierarchy · 시각적 위계(Visual hierarchy)
- 정의: 페이지의 요소들이 시선을 끄는 순서, 그리고 그 순서가 실제 중요도와 일치하는지를 말합니다.
- 역량: 1단계 시각적 위계
- 출처: https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- 심리학 근거: 신뢰와 첫인상 섹션 3번 First Impressions Matter, 4번 Prominence-Interpretation Theory
- evidence: `scale[0..3]`, `desktop-squint.png`, `offscreen.offscreenActions`
- 불통과 조건
  - 흐림 이미지에서 살아남는 것이 이 페이지가 있는 이유와 다름
  - `offscreenActions` 가운데 `reason: "inside-horizontal-scroller"` 항목에 주요 동작 포함 [스킬 측정 기준]. 화면에 나오지 않는 컨트롤은 아무리 중요해도 시각적 비중이 0입니다. `reason: "off-canvas"` 는 대개 드로어(drawer) 내비게이션이므로 제외합니다.
- 근거 문장: 이 화면에서 시선이 먼저 가는 곳은 [요소]인데, 여기서 가장 중요한 건 [요소]입니다. 시각적 위계가 실제 우선순위와 어긋나 있습니다.

### 2. contrast · 대비(Contrast)
- 정의: 어떤 요소의 명도와 채도가 배경이나 주변 요소와 얼마나 차이 나는지를 말합니다. 위계를 만드는 것은 색 자체가 아니라 대비이며, 같은 색이라도 주변에 따라 튀어 보이기도 하고 묻히기도 합니다.
- 역량: 1단계 시각적 위계
- 출처: https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- 심리학 근거: 신뢰와 첫인상 섹션 4번 Prominence-Interpretation Theory
- evidence: `filledControls[]` (채운 컨트롤, 채운 면과 주변의 차이 순), `flatControls[]` (글자나 테두리만 있는 컨트롤, 글자 대비 순)
- 주의: **두 목록을 서로 순위 매기지 않습니다.** 서로 다른 양입니다. 흰 바탕 검은 글자는 17.7이 나와도 평범한 글자일 뿐이고, 파란 바탕 흰 글자는 5.2여도 화면 전체를 누릅니다. 한 줄로 세우면 가장 눈에 띄는 버튼이 22위가 되고, 다른 숫자로 세우면 같은 버튼이 64위가 됩니다. 두 숫자는 모두 맞고 두 순위는 모두 허구입니다.
- 불통과 조건
  - 주요 동작이 **자기 목록 안에서** 맨 앞쪽에 들지 못함
  - 본문 글자 대비 4.5 미만, 큰 글자 3.0 미만 [스킬 측정 기준, WCAG 2.2 AA]
- 판정은 흐림 이미지로 합니다. 충분히 눈에 띄는지는 그 페이지 안의 상대적 문제라서 고정 기준이 없습니다. 같은 종류끼리 비교하고 이미지를 봅니다.
- `textContrast: "unmeasurable-image-background"` 는 뒤에 그라디언트나 사진이 있어 숫자를 낼 수 없다는 뜻입니다. 스크린숏을 봅니다.
- 근거 문장: [요소], 이건 주요 동작이어야 하는데 배경과의 대비가 주변 요소들의 대비보다 강하지 않아서 주요 동작으로 읽히지 않습니다. 명도나 채도 차이를 키우면 해결됩니다.

### 3. scale · 스케일(Scale)
- 정의: 크기로 중요도를 알리는 것입니다. 가장 큰 요소가 가장 중요한 것으로 읽힙니다. 보통 세 단계면 충분하고, 큰 요소는 두 개를 넘지 않는 것이 좋습니다.
- 역량: 1단계 시각적 위계
- 출처: https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- 심리학 근거: 신뢰와 첫인상 섹션 4번 Prominence-Interpretation Theory
- evidence: `scale[]` (큰 순), `cognitive-load.distinctFontSizes`
- 불통과 조건
  - `scale[0]` 이 아무도 보고 행동하지 않는 정보 (시각, ID, 버전 번호)
  - 큰 글자가 세 곳 이상
  - 글자 크기 단계 6개 이상 [스킬 측정 기준]
- 근거 문장: 이 화면에서 가장 큰 것은 [요소]인데, 실제로 가장 중요한 건 그게 아닙니다. 스케일이 사용자에게 의도와 반대되는 신호를 주고 있습니다.

### 4. proximity · 근접성(Proximity)
- 정의: 가까이 놓인 것들은 한 덩어리로 읽힙니다. 제목과 그 내용 사이의 간격은 그룹과 그룹 사이의 간격보다 좁아야 합니다.
- 역량: 1단계 시각적 위계
- 출처: https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- 심리학 근거: 지각 섹션 8번 Proximity Principle in Visual Design
- evidence: `proximity[]` 에서 `readsAsCaptionForFieldAbove: true`
- 불통과 조건
  - 위 값이 `true` 인 항목 존재. 레이블이 자기가 맡지 않은 입력 칸에 붙어 있습니다.
  - 제목과 위 블록 사이 간격이 제목과 자기 블록 사이 간격 이하 (스크린숏으로 확인)
- 근거 문장: [제목], 이건 위아래 블록과 같은 간격으로 떨어져 있어서 어느 쪽 제목인지 모호합니다. 제목과 그 제목이 가리키는 블록 사이 간격을 좁히면 정리됩니다.

### 5. common-region · 공통 영역(Common region) [판단]
- 정의: 같은 테두리나 배경 안에 있으면 그 안의 요소들이 한 그룹으로 읽힙니다. 간격만으로 부족할 때 쓰되, 시각적 복잡도를 늘리므로 아껴 씁니다.
- 역량: 1단계 시각적 위계
- 출처: https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- 심리학 근거: 지각 섹션 10번 The Principle of Common Region
- evidence: `desktop.png`
- 불통과 조건
  - 한 그룹인 요소들이 간격으로도 구분되지 않고 묶어 주는 것도 없음
  - 테두리 상자가 겹겹이 쌓여 어느 상자가 어느 그룹인지 읽히지 않음. 용어표의 거짓 바닥(false floors)도 여기서 봅니다. 구획이 끝난 것처럼 보여 아래 내용을 놓치는 지점입니다.
- 근거 문장: [요소들], 이 요소들은 한 그룹이어야 하는데 지금은 묶어 주는 것이 아무것도 없습니다. 테두리 하나로 감싸면 위치를 옮기지 않고도 관계가 드러납니다.

### 6. readability · 가독성(Readability)
- 정의: 글 덩어리를 처음부터 끝까지 편하게 읽어나갈 수 있는지를 말합니다. 행간, 한 줄의 길이, 자간, 크기가 이를 결정합니다. 글자 하나하나는 또렷해도(판독성이 높아도) 양이 많으면 읽기 힘들 수 있습니다.
- 역량: 1단계 가독성
- 출처: https://www.nngroup.com/articles/legibility-readability-comprehension/
- 심리학 근거: 기억과 인지 부하 섹션 22번 How Chunking Helps Content Processing
- evidence: `readability[]`
- 불통과 조건 [스킬 측정 기준]
  - `charsPerLine > 90`
  - `lineHeightRatio < 1.4`
  - `longestSentence > 40` 단어
  - 문단 나눔 없는 큰 덩어리
- 근거 문장: [요소], 이건 글자 하나하나는 읽히지만 덩어리로 읽으면 금세 지칩니다. 줄이 길고 행간이 좁습니다. 서체를 바꾸지 않고 행간만 넓혀도 나아집니다.

### 7. legibility · 판독성(Legibility)
- 정의: 개별 글자를 한눈에 구별할 수 있는지를 말합니다. 획의 굵기, 글자 모양, 크기, 배경과의 대비가 이를 결정합니다.
- 역량: 1단계 가독성
- 출처: https://www.nngroup.com/articles/legibility-readability-comprehension/
- 심리학 근거: 기억과 인지 부하 섹션 19번 Minimize Cognitive Load (꾸밈 글꼴은 외재적 인지 부하)
- evidence: `readability[].fontSize`, `readability[].contrast`, `contrast[].fontSize`
- 불통과 조건 [스킬 측정 기준]
  - 본문 14px 미만
  - 대비 4.5 미만인 작은 글자
- 근거 문장: [요소]의 글자가 이 크기와 이 배경에서는 서로 구별하기 어렵습니다. 취향의 문제가 아니라 판독성 문제이며, 대비나 획 굵기를 올리면 해결됩니다.

### 8. cognitive-load · 인지 부하(Cognitive load)
- 정의: 화면을 보고 행동하기까지 필요한 정신적 노력입니다. 선택지 하나, 설명 없는 용어 하나, 기억해 두어야 할 것 하나가 늘어날 때마다 함께 늘어납니다.
- 역량: 1단계 가독성, 2단계 폼 부담
- 출처: https://www.nngroup.com/articles/legibility-readability-comprehension/
- 심리학 근거: 기억과 인지 부하 섹션 19번 Minimize Cognitive Load, 20번 Working Memory and External Memory, 21번 Memory Recognition and Recall
- evidence: `cognitive-load`
- 불통과 조건 (모두 스크린숏으로 확인)
  - 한 화면의 조작 가능한 요소가 할 일에 비해 지나치게 많음
  - 글자 크기 단계나 글자 색 종류가 지나치게 많음
  - 앞 화면에서 본 값을 기억해 두었다가 다음 화면에 다시 입력해야 함 (재인 대신 회상 요구)
- 근거 문장: [화면], 이건 읽는 사람에게 행동하기 전에 한꺼번에 너무 많은 것을 기억하게 만듭니다. 여기서 덜어낼 것은 [무엇]입니다. 그러면 필요한 정보는 그대로 두고 인지 부하만 낮출 수 있습니다.

### 9. consistency · 일관성(Consistency)
- 정의: 제품 안에서 같은 일은 어디서나 같은 방식으로 처리한다는 것입니다. 같은 동작을 하는 두 곳은 이름도, 위치도, 모양도 같아야 합니다.
- 역량: 1단계 일관성
- 출처: https://www.nngroup.com/articles/ten-usability-heuristics/
- 심리학 근거: 학습과 숙련 섹션 23번 The Power Law of Learning, 24번 Variations on Practiced Patterns Cause Mistakes, 지각 섹션 9번 Similarity Principle
- evidence: `consistency.synonymCandidates`, `consistency.sameTargetDifferentLabel`, `consistency.sameLabelDifferentStyle`
- 주의: `synonymCandidates` 는 **일부러 넓게 잡습니다.** 주문 확인과 설정 저장은 같은 동사 계열이지만 같은 일이 아닙니다. 두 요소가 정말 같은 일을 하는지 확인한 뒤에 보고합니다.
- 불통과 조건
  - 같은 일에 두 가지 이름이나 두 가지 모양이 있음을 확인
- 근거 문장: [요소 A], 그리고 [요소 B]. 이 둘은 같은 일을 하는데 이름이나 모양이 다릅니다. 둘 중 하나로 통일해야 하며, 제품의 나머지 부분과 맞는 쪽은 [어느 쪽]입니다.

### 10. signifier · 시그니파이어(Signifier)
- 정의: 어떤 요소를 조작할 수 있다고 알려 주는 시각적 단서입니다. 밑줄, 테두리, 그림자, 둥근 사각형 같은 것입니다. 클릭이 되는데도 시그니파이어가 없으면 사용자는 그 요소를 찾아내지 못합니다.
- 역량: 1단계 클릭 가능성 인지
- 출처: https://www.nngroup.com/articles/button-states-communicate-interaction/
- 심리학 근거: 지각 섹션 12번 Flat UI Elements Attract Less Attention and Cause Uncertainty (클릭 불확실성)
- 판단은 마우스를 올리거나 누르기 전, 가만히 있을 때의 모습으로 합니다.
- evidence: `signifier[]` (`visualCueCount` 적은 순), `offscreen.scrollers`
- 불통과 조건
  - `visualCueCount === 0`
  - `cursorPointer` 만 있고 시각 단서 없음
  - `scrollers` 에서 `hiddenPx` 가 큰데 `scrollbarAlwaysVisible: false` [스킬 측정 기준]. 가로 스크롤 영역이 내용을 감추고도 스크롤된다고 알리지 않습니다. 터치 화면은 스크롤바를 기본으로 보여 주지 않으므로 그림자, 화살표, 반쯤 보이는 열이 있어야 합니다.
- 근거 문장: [요소], 이건 클릭이 되지만 시그니파이어가 없습니다. 조작할 수 있다는 신호가 전혀 없습니다. [밑줄 / 테두리] 가운데 하나를 더하면 레이아웃을 바꾸지 않고도 눈에 띄게 됩니다.
- 가로 스크롤 영역에 쓸 때는 클릭이 된다는 서술을 스크롤된다는 서술로, 밑줄이나 테두리를 그림자나 반쯤 보이는 열로 바꿔 씁니다.

### 11. disabled-state · 비활성 상태(Disabled state)
- 정의: 화면에 있지만 지금은 사용할 수 없는 요소입니다. 사용할 수 없다는 것이 보여야 하고, 가능하면 무엇을 해야 사용할 수 있는지도 알려야 합니다. 눌러도 될 것처럼 보이는데 아무 반응이 없으면 사용자는 제품이 고장 났다고 판단합니다.
- 역량: 1단계 클릭 가능성 인지
- 출처: https://www.nngroup.com/articles/button-states-communicate-interaction/
- evidence: `disabled-state[]`
- 불통과 조건
  - `opacity ≥ 0.9` 이고 `contrast` 가 활성 상태와 비슷함 (비활성인데 그렇게 보이지 않음)
  - `hasHint: false` (쓸 수 있게 되는 조건 안내 없음)
- 근거 문장: [요소], 이건 비활성 상태인데 그렇게 보이지 않아서, 사용자는 눌러본 뒤 제품이 고장 났다고 판단하게 됩니다. 흐리게 처리하면 비활성이라는 것이 보이고, 어떤 조건에서 쓸 수 있는지 함께 알려 주면 사용자가 고장으로 오해하지 않습니다.

---

## B 그룹 · 직접 조작해야 보이는 것 (10개)

이 그룹은 반드시 `--act` 로 실행합니다. 가만히 찍은 스크린숏으로는 **아무것도 증명하지 못합니다.**

### 12. system-status · 시스템 상태 가시성(Visibility of system status)
- 정의: 인터페이스가 지금 무슨 일이 벌어지고 있는지를 그때그때 말해 주는 것입니다. 모든 동작에는 반응이 있고, 모든 대기에는 진행 중이라는 신호가 있으며, 상태가 바뀌면 사용자가 알아채기 전에 먼저 알려 줍니다.
- 역량: 2단계 시스템 상태
- 출처: https://www.nngroup.com/articles/visibility-system-status/
- 심리학 근거: 주의 섹션 14번 Change Blindness in UX, 조작 비용과 응답 시간 섹션 47번 Response Times: The 3 Important Limits
- evidence: `interactions[].acknowledgedWithin300ms`, `interactions[].liveRegions`
- 불통과 조건
  - `acknowledgedWithin300ms: false` 이고 `newTextAfterSettle` 도 비어 있음. 눌렀는데 아무 일도 일어나지 않았습니다.
  - 입력을 바꾼 뒤에도 이전 결과 문구가 화면에 남아 있음 (지난 상태 표시)
  - 결과가 누른 자리에서 멀리 떨어진 곳에만 나타나 알아채기 어려움 (변화맹, 스크린숏으로 확인)
- 근거 문장: [동작] 이후 [얼마 동안] 화면에 아무 변화가 없어서, 사용자는 이게 된 건지 안 된 건지 알 수 없습니다. 진행되는 동안 [무엇] 하나를 보여 주면, 사용자는 짐작할 필요 없이, 기다리는 동안 무슨 일이 벌어지는지 알 수 있습니다.

### 13. appropriate-feedback · 알맞은 피드백(Appropriate feedback)
- 정의: 피드백의 크기를 그 피드백이 답하는 동작에 맞추는 것입니다. 작고 즉시 끝나는 동작에는 작은 반응이면 되고, 오래 걸리는 동작에는 아직 진행 중이라고 계속 알려 주어야 합니다. 너무 요란한 피드백은 흐름을 끊고, 너무 조용한 피드백은 눈에 띄지 않습니다.
- 역량: 2단계 시스템 상태
- 출처: https://www.nngroup.com/articles/visibility-system-status/
- 심리학 근거: 정보 탐색과 의사 결정 섹션 30번 The Anchoring Principle (소요 시간 안내가 기대를 정함), 조작 비용과 응답 시간 섹션 47번 Response Times: The 3 Important Limits (0.1초, 1초, 10초)
- evidence: `interactions[].elapsedMs`, `interactions[].acknowledgedWithin300ms`
- 불통과 조건
  - 1초 넘는 대기에 진행 중 신호 없음 [스킬 측정 기준]
  - 즉시 끝나는 작은 동작에 모달 창
- 근거 문장: [동작], 이건 걸리는 시간이 [얼마]인데 돌아오는 반응은 [무엇]입니다. 반응의 크기가 그 동작에 맞지 않습니다. 사용자는 [흐름이 끊깁니다 / 확신하지 못합니다]. 피드백을 동작에 걸리는 시간에 맞추면 해결됩니다.

### 14. error-recovery · 오류 복구(Error recovery)
- 정의: 오류 메시지의 두 번째 역할입니다. 무엇이 잘못됐는지 짚은 다음, 그래서 어떻게 하면 되는지까지 말해 주는 것입니다. 문제만 알려 주는 메시지는 사용자를 막혔던 자리에 그대로 둡니다. 달라진 것은 칸에 둘린 빨간 테두리 하나뿐입니다.
- 역량: 2단계 오류 처리
- 출처: https://www.nngroup.com/articles/error-message-guidelines/
- 심리학 근거: 실수와 착오 섹션 48번 Avoiding Unconscious Slips, 49번 Avoiding Conscious Mistakes
- evidence: `interactions[].liveRegions`, `interactions[].newTextAfterSettle`
- 불통과 조건
  - 메시지가 코드나 상태만 알림 (예: `(code 422)`)
  - 어느 칸의 문제인지 밝히지 않음
  - 다음에 할 일을 말하지 않음
- 근거 문장: [메시지], 이건 무엇이 잘못됐는지는 말하지만 다음에 무엇을 하라는 말이 없어서, 사용자가 짐작해야 하는 것은 [무엇]입니다. 메시지 안에서 해결 방법까지 알려 주면 페이지를 떠나지 않고도 다시 나아갈 수 있습니다.
- 메시지가 아예 없을 때는 무엇이 잘못됐는지는 말한다는 앞부분을 아무것도 말하지 않는다는 관찰로 바꿔 씁니다. 결과가 보이지 않는 것이 핵심이면 시스템 상태 가시성(Visibility of system status) 쪽이 맞는 원칙인지 먼저 따집니다.

### 15. inline-validation · 인라인 검증(Inline validation)
- 정의: 사용자가 아직 고칠 수 있는 자리에서 칸을 검사하는 것입니다. 제출한 뒤 위쪽에 문제 목록을 모아 보여 주지 않고, 사용자가 그 칸에 머물러 있는 동안 바로 옆에 알려 줍니다.
- 역량: 2단계 오류 처리
- 출처: https://www.nngroup.com/articles/errors-forms-design-guidelines/
- 심리학 근거: 주의 섹션 13번 Tunnel Vision and Selective Attention (사용자는 작업 중인 영역만 봄), 실수와 착오 섹션 48번 Avoiding Unconscious Slips
- evidence: `interactions[].invalidFields`, 그리고 다음 단계가 그대로 진행됐는지
- 불통과 조건
  - `invalidFields` 가 비어 있지 않은데 다음 단계가 그대로 진행됨 (**오류가 아무것도 막지 못함**)
  - 제출한 뒤 페이지 위쪽에서만 오류를 알림
- 근거 문장: [칸], 이건 제출한 뒤에야 페이지 맨 위에서 문제를 알려 주기 때문에, 사용자는 그게 어느 칸 얘기인지 찾아다녀야 합니다. 인라인으로 검증하면 입력하는 바로 그 자리에 오류가 표시됩니다.

### 16. premature-error · 때 이른 오류(Premature error)
- 정의: 사용자가 입력을 다 마치기도 전에 띄우는 오류입니다. 아직 입력 중인 칸에 벌써 틀렸다고 표시하는 것입니다. 미리 돕는 것이 아니라, 아직 하고 있는 일을 두고 실패했다고 말하는 것입니다.
- 역량: 2단계 오류 처리
- 출처: https://www.nngroup.com/articles/hostile-error-messages/
- evidence: `{"do":"type"}` 으로 값을 절반만 입력한 단계의 `invalidFields`
- 불통과 조건
  - 아직 입력 중인데 `aria-invalid=true` 이거나 오류 문구 표시
- 근거 문장: [칸], 이건 사용자가 아직 입력하는 중에 빨갛게 바뀌어서, 절반쯤 쓴 값을 벌써 틀린 값으로 취급합니다. 사용자가 다른 칸으로 넘어갈 때까지 기다리면 검사는 그대로 두고 나무라는 부분만 없앨 수 있습니다.

### 17. control-fit · 컨트롤 적합성(Control fit)
- 정의: 사용자가 할 선택에 맞는 입력 컨트롤을 쓰는 것입니다. 드롭다운은 선택지를 한 번 눌러야 보이도록 감추고 서로 견주어 볼 수 없게 만듭니다. 나라 쉰 개 중에서 고를 때라면 감수할 만하지만, 배송 속도 세 가지 중에서 고를 때는 잃는 것만 있습니다.
- 역량: 2단계 폼 부담
- 출처: https://www.nngroup.com/articles/dropdown-list/
- 심리학 근거: 기억과 인지 부하 섹션 21번 Memory Recognition and Recall, 학습과 숙련 섹션 25번 User Expertise Stagnates (상호작용 비용), 조작 비용과 응답 시간 섹션 45번 Fitts’s Law, 46번 Interaction Cost
- evidence: `control-fit[]` 에서 `hidesFewOptions: true`
- 불통과 조건
  - `optionCount ≤ 4` 인데 드롭다운 사용 [스킬 측정 기준]. 라디오 버튼이 맞습니다.
- 근거 문장: [컨트롤], 이건 사용자가 서로 견주어 봐야 하는 선택지를 감추고 있습니다. 감춰 둔 선택지는 [몇 개]이고, 그래서 한 번의 선택이 [몇] 단계가 됩니다. 전부 펼쳐 보여 주면 열어 보는 대신 눈으로 보고 고를 수 있습니다.

### 18. smart-defaults · 스마트 기본값(Smart defaults)
- 정의: 시스템이 스스로 알아낼 수 있는 값을 미리 채워 둔 채로 폼을 보여 주는 것입니다. 오늘 날짜, 사용자가 있는 나라, 지난번에 저장해 둔 주소 같은 것입니다. 제품이 이미 아는 것을 다시 묻는 것은 제품이 할 일을 사용자에게 떠넘기는 셈입니다.
- 역량: 2단계 폼 부담
- 출처: https://www.nngroup.com/articles/4-principles-reduce-cognitive-load/
- 심리학 근거: 정보 탐색과 의사 결정 섹션 30번 The Anchoring Principle, 기억과 인지 부하 섹션 20번 Working Memory and External Memory
- evidence: `smart-defaults[]` (`empty: true` 이고 `autocomplete: null`), 단계 사이에 같은 값을 다시 묻는지 비교
- 불통과 조건
  - 칸이 비어 있는데 제품이 그 값을 이미 받은 적 있음
- 근거 문장: 제품이 이미 알고 있는 값이 [무엇]인데도 [칸] 쪽은 빈 채로 시작해서, 채워 둘 수 있었던 값을 사용자마다 매번 입력하고 있습니다. 기본값을 넣어 두면 선택권은 그대로 두고 단계만 없앨 수 있습니다.

### 19. emergency-exit · 비상구(Emergency exit)
- 정의: 들어올 생각이 없었던 상태에서 빠져나갈 수 있도록 분명히 표시해 둔 길입니다. 시작한 일을 끝내야 나갈 수 있어서는 안 됩니다. 모든 단계에 하나씩 필요하고, 밖에서 미리 알고 있어야 하는 것이 아니라 그 단계 안에서 찾을 수 있어야 합니다.
- 역량: 2단계 되돌아갈 길과 통제권
- 출처: https://www.nngroup.com/articles/user-control-and-freedom/
- 심리학 근거: 감정과 동기 섹션 35번 Autonomy, Relatedness, and Competence (자율성)
- evidence: `emergency-exit.exitControls`, `emergency-exit.dialogs[].hasExit`
- 불통과 조건
  - 어떤 단계나 대화상자 안에 취소나 닫기 없음
- 근거 문장: [단계]에 들어가고 나면 빠져나가는 길이 [끝까지 진행하는 것 / 브라우저 뒤로 가기]뿐이라, 잘못 들어온 사용자는 갇힙니다. 취소 버튼을 눈에 보이게 두면 들어온 길로 그대로 나갈 수 있습니다.

### 20. undo · 실행 취소(Undo)
- 정의: 이미 일어난 동작을 되돌릴 수 있게 하는 것입니다. 진짜 값어치는 누른 뒤가 아니라 누르기 전에 있습니다. 되돌릴 수 있다는 걸 아는 사용자는 일단 해 보고, 모르는 사용자는 멈춰 서서 누군가에게 물어봅니다.
- 역량: 2단계 되돌아갈 길과 통제권
- 출처: https://www.nngroup.com/articles/user-control-and-freedom/
- 심리학 근거: 감정과 동기 섹션 35번 Autonomy, Relatedness, and Competence, 정보 탐색과 의사 결정 섹션 29번 Prospect Theory and Loss Aversion, 실수와 착오 섹션 48번 Avoiding Unconscious Slips
- evidence: `emergency-exit.undoMentions`, `{"do":"back"}` 으로 뒤로 간 뒤 입력값이 남았는지 (`textDisappeared`)
- 불통과 조건
  - 뒤로 가기나 취소가 **입력한 내용을 지움**
  - 되돌릴 수 없는 동작을 확인 창 하나로만 막음
- 근거 문장: [동작], 이건 되돌릴 수 없습니다. 지금 잘못 누르는 일을 막아 주는 것은 [확인 대화상자뿐입니다 / 아무것도 없습니다]. 되돌릴 수 있게 만들면, 미리 확신하지 않고도 일단 해 볼 수 있게 됩니다.

### 21. sense-of-place · 현재 위치 감각(Sense of place)
- 정의: 스크롤하거나 짐작하지 않고도 지금 어디에 있는지, 어떻게 여기까지 왔는지 답할 수 있는 상태입니다. 전체 몇 단계 중 지금이 몇 번째인지 말해 주지 않는 플로우에서는 사용자가 끝까지 갈 만한 일인지 판단할 수 없습니다.
- 역량: 2단계 되돌아갈 길과 통제권
- 출처: https://www.nngroup.com/articles/breadcrumbs/
- 심리학 근거: 주의 섹션 16번 Designing for Serial Task Switching (다른 일을 하다 돌아온 사용자)
- evidence: `sense-of-place` (`stepIndicator`, `breadcrumb`, `h1`, `title`)
- 불통과 조건
  - 여러 단계 플로우인데 `stepIndicator: null`
  - `h1` 없음
  - `title` 이 화면과 맞지 않음
- 근거 문장: [단계], 이건 전체 몇 단계 중 몇 번째인지 말해 주지 않아서, 사용자는 거의 끝난 건지 이제 시작인지 알 수 없습니다. 위치를 밝혀 주면 계속할지 말지 스스로 정할 수 있습니다.

---

## C 그룹 · 읽는 사람을 먼저 정해야 보이는 것 (5개)

**전제 조건 (실제 사용자 검증 역량)**: 먼저 읽는 사람이 누구인지 한 줄로 적습니다.

`읽는 사람 = ______ (하는 일 / 이미 아는 것 / 이 페이지를 여는 이유) (출처: ______)`

읽는 사람은 평가자가 기본 목록에서 고르지 않고 **프로젝트 문서에서 가져옵니다.** `PRODUCT.md` 의 사용자 절을 먼저 읽고, 없으면 `README.md`, `CONTEXT.md` 순으로 찾습니다. 문서가 말하지 않는 역할(예: 디자이너 없는 팀에 디자이너)을 덧붙이지 않고, 출처 칸에 문서와 절 이름을 적습니다. 어느 문서에도 없으면 가정한 읽는 사람이라고 밝힙니다.

이 줄이 없으면 아래 다섯 원칙은 **하나도 판정하지 못합니다.** 어떤 말이 전문 용어인지는 그 말을 읽는 사람에 관한 사실이지 말 자체에 관한 사실이 아닙니다. 평가자 자신의 귀를 기준으로 삼지 않습니다. 디자이너 자신의 편향 섹션 37번 You Are Not the User (허위 합의 효과)가 그 이유를 설명합니다.

### 22. plain-language · 쉬운 말(Plain language) [판단]
- 정의: 팀이 이미 쓰고 있는 말 대신, 읽는 사람이 이미 쓰고 있는 말입니다. 쉬운 말이라고 해서 내용을 덜어낸다는 뜻은 아닙니다. 뜻은 온전히 그대로 두고, 어휘만 읽는 사람 쪽으로 옮기는 것입니다.
- 역량: 3단계 전문 용어
- 출처: https://www.nngroup.com/articles/plain-language-experts/
- 심리학 근거: 학습과 숙련 섹션 26번 The Distribution of Users' Computer Skills
- evidence: `corpus.buttons`, `corpus.fieldLabels`, `corpus.headings`
- 불통과 조건
  - 팀 안에서만 뜻이 통하는 말 (데이터베이스 필드 이름, 공급업체만 쓰는 이름)
- 근거 문장: [레이블], 이건 같은 것을 두고 우리끼리 쓰는 말을 그대로 쓴 것입니다. [읽는 사람] 쪽에서는 같은 것을 다른 말로 부를 것입니다. [쉬운 말] 쪽으로 바꾸면 우리가 잃는 것은 없고, 읽는 사람이 행동하기 전에 해독해야 할 단어 하나가 사라집니다.

### 23. paired-term · 병기된 용어(Paired term) [판단]
- 정의: 독자가 다른 곳에서 다시 마주칠 전문 용어를 버리지 않고, 쉬운 말과 나란히 적는 것입니다. 대부분이 그 용어를 모른다면 쉬운 말을 앞에, 대부분이 안다면 전문 용어를 앞에 둡니다.
- 역량: 3단계 전문 용어
- 출처: https://www.nngroup.com/articles/technical-jargon/
- evidence: `corpus`
- 불통과 조건
  - 남겨야 하는 용어(다른 곳에서 다시 마주침)가 쉬운 말 없이 혼자 나옴
  - 순서가 뒤바뀜 (읽는 사람이 모르는 용어가 앞)
- 근거 문장: [용어], 이건 [다시 마주치는 곳]에서 그대로 쓰이므로 남겨야 합니다. 다만 "[쉬운 말]([용어])" 형태로 적으면 용어는 그대로 남고, 그 용어를 모르는 독자도 문장을 이해할 수 있습니다.

### 24. expanded-acronym · 풀어 쓴 약어(Expanded acronym)
- 정의: 약어를 독자가 마주치는 자리에서 온전한 말로 풀어 쓰고, 중간부터 읽기 시작한 독자가 마주칠 자리에서 한 번 더 풀어 쓰는 것입니다. 사람들은 맨 위에서부터 읽지 않으므로, 맨 위에 한 번만 풀어 두면 대부분의 독자는 그 풀이를 끝내 보지 못합니다.
- 역량: 3단계 전문 용어
- 출처: https://www.nngroup.com/articles/technical-jargon/
- evidence: `expanded-acronym[]` 에서 `expandedNearby: false`
- 불통과 조건
  - `expandedNearby: false` 인 항목 존재. 읽는 사람이 이미 아는 약어는 제외합니다 (읽는 사람 한 줄로 판단).
- 근거 문장: [약어], 이건 풀어 쓴 말 없이 나옵니다. 이 페이지를 맨 위부터 읽지 않은 독자는 무엇의 줄임말인지 알 길이 없습니다. 이 자리에 "[온전한 말]([약어])" 형태로 적는 데는 한 줄이면 충분합니다.

### 25. mental-model · 멘탈 모델(Mental model) [판단]
- 정의: 사용자가 제품이 어떻게 작동한다고 믿고 있는 내용입니다. 실제 동작도 아니고 문서에 적힌 설명도 아닙니다. 어떤 컨트롤이 무엇을 할 것이라 기대하는지를 좌우하며, 이 모델이 정확하든 아니든, 인터페이스가 맞춰야 하는 대상은 바로 이 모델입니다.
- 역량: 3단계 멘탈 모델 불일치
- 출처: https://www.nngroup.com/articles/mental-models/
- 심리학 근거: 입문 섹션 2번 Mental Models, 실수와 착오 섹션 49번 Avoiding Conscious Mistakes (실행의 간극과 평가의 간극)
- evidence: `corpus.buttons` (동사), `interactions[].newTextAfterSettle` (실제 결과)
- 불통과 조건
  - 컨트롤 이름이 시스템 내부 구조를 따름
  - 결과가 읽는 사람이 예상할 결과와 다름 (예약 버튼이 실제로는 신청만 접수)
- 근거 문장: [컨트롤], 이건 [읽는 사람] 쪽에서 예상하는 방식이 아니라 시스템 내부 구조대로 동작합니다. 그 사람이 예상하는 것은 [무엇]이므로, 툴팁으로 설명을 덧붙여 넘어가기보다 컨트롤을 그 예상에 맞추는 편이 더 안전합니다.

### 26. model-inertia · 멘탈 모델 관성(Mental-model inertia) [판단]
- 정의: 사용자 머릿속에 이미 자리 잡은 모델이 좀처럼 물러서지 않는 성질입니다. 사용자는 자기 믿음과 어긋나는 것을 만나면, 믿음이 틀렸다고 여기기보다 인터페이스가 고장 났다고 여기는 경우가 많습니다.
- 역량: 3단계 멘탈 모델 불일치
- 출처: https://www.nngroup.com/articles/mental-models/
- 심리학 근거: 입문 섹션 2번 Mental Models, 학습과 숙련 섹션 24번 Variations on Practiced Patterns Cause Mistakes
- evidence: `corpus.bodyText`
- 불통과 조건
  - 사용자가 이미 가진 믿음을 내려놓으라고 요구하면서 아무런 안내 없음
- 근거 문장: [변경], 이건 사용자가 [무엇]에 대해 이미 믿고 있던 것을 내려놓으라고 요구합니다. 그 믿음은 쉽게 움직이지 않으므로, 이 변경이 새로 익힐 거리가 아니라 [화면]의 결함으로 받아들여질 것을 각오해야 합니다.

---

## 스킬 보조 원리 (1개)

원칙 용어집에는 없지만 UX 심리학 과정이 가르치고, 재현할 수 있는 불통과 조건이 있어 점검 항목에 넣었습니다. 근거 문장은 용어집 원문이 아니라 스킬이 쓴 문장이므로, 보고서에 인용할 때 그렇게 밝힙니다.

### 27. information-scent · 정보 향기(Information scent)
- 정의 (용어표 원문): 링크 같은 표상을 보고 사용자가 그 출처가 줄 가치를 미리 어림하는 불완전한 추정입니다. 같은 링크라도 사용자의 정보 요구에 따라 향기가 강하거나 약할 수 있습니다.
- 역량: 없음 (UX 심리학 과정 전용)
- 출처: https://www.nngroup.com/articles/information-scent/ (정보 탐색과 의사 결정 섹션 27번)
- evidence: `information-scent.genericLinks`, `information-scent.sameLabelDifferentTarget`
- 불통과 조건
  - `genericLinks` 에 항목 존재. 더 보기, 자세히, 여기, learn more 처럼 어디로 가는지 말하지 않는 링크 글자이며, 접근 가능한 이름(`aria-label`)으로도 보충하지 않은 경우입니다.
  - `sameLabelDifferentTarget` 에 항목 존재. 같은 글자의 링크가 서로 다른 곳으로 갑니다. 같은 목록 안의 카드 반복처럼 주변 제목이 구분해 주면 제외합니다.
- 근거 문장 (스킬 작성): [링크], 이건 눌렀을 때 무엇이 나오는지 말해 주지 않아서, 사용자는 눌러 보기 전에는 원하는 곳인지 알 수 없습니다. 링크 글자에 도착할 곳의 이름을 넣으면 눌러 보지 않고도 고를 수 있습니다.

---

## 참고 원리

UX 심리학 과정이 가르치지만 재현할 수 있는 불통과 조건이 없는 원리입니다. **발견 사항의 원칙 자리에 쓰지 않습니다.** 위 원칙으로 발견한 결함이 왜 사용자에게 문제인지 설명할 때만 덧붙입니다.

심리학 용어가 취향을 보고하는 통로가 되면 안 됩니다. 예를 들어 보기 좋지 않다는 느낌을 심미적 사용성 효과라는 이름으로 보고하지 않습니다.

- **배너 맹시(banner blindness)**, 주의 섹션 15번: 광고처럼 보이는 요소는 광고가 아니어도 무시됩니다. 대비나 시각적 위계 결함에서 중요한 안내가 광고 같은 띠 모양일 때 덧붙입니다.
- **터널 시야(tunnel vision), 선택적 주의(selective attention)**, 주의 섹션 13번: 인라인 검증과 시스템 상태 결함의 설명
- **변화맹(change blindness)**, 주의 섹션 14번: 시스템 상태 결함의 설명
- **재인(recognition)과 회상(recall)**, 기억과 인지 부하 섹션 21번: 인지 부하, 컨트롤 적합성, 스마트 기본값 결함의 설명
- **작업 기억(working memory), 외부 기억(external memory)**, 기억과 인지 부하 섹션 20번: 인지 부하 결함의 설명
- **청킹(chunking)**, 기억과 인지 부하 섹션 22번: 가독성 결함 가운데 문단 나눔 없는 덩어리의 설명. 매직 넘버 7을 항목 수 제한으로 쓰지 않습니다. 과정이 그렇게 오해하지 말라고 가르칩니다.
- **유사성 원리(similarity)**, 지각 섹션 9번: 일관성 결함 가운데 같은 일 다른 모양의 설명
- **거짓 바닥(false floors)**, 지각 섹션 10번과 11번: 공통 영역 결함의 설명
- **현저성 해석 이론(prominence-interpretation theory)**, 신뢰와 첫인상 섹션 4번: 시각적 위계와 대비 결함의 설명
- **만족화(satisficing)**, 정보 탐색과 의사 결정 섹션 28번: 사용자는 처음 보이는 그럴듯한 선택지를 고릅니다. 시각적 위계와 정보 향기 결함의 설명
- **앵커링 효과(anchoring)**, 정보 탐색과 의사 결정 섹션 30번: 스마트 기본값과 알맞은 피드백 결함의 설명
- **학습의 거듭제곱 법칙(power law of learning)**, 학습과 숙련 섹션 23번: 일관성 결함의 설명
- **상호작용 비용(interaction cost)**, 학습과 숙련 섹션 25번, 조작 비용과 응답 시간 섹션 46번: 컨트롤 적합성과 인지 부하 결함의 설명
- **심미적 사용성 효과(aesthetic-usability effect)**, 감정과 동기 섹션 33번: **발견 사항의 근거로 쓰지 않습니다.** 보기 좋은 화면이 사용성 문제를 가려 평가자가 놓치기 쉽다는 경고로만 씁니다.
- **피크엔드 법칙(peak-end rule)**, 감정과 동기 섹션 34번: 플로우 끝 화면(완료, 제출)의 오류 복구와 시스템 상태 결함이 왜 더 무거운지 설명할 때
- **자율성(autonomy)**, 감정과 동기 섹션 35번: 비상구와 실행 취소 결함의 설명
- **허위 합의 효과(false-consensus effect)**, 디자이너 자신의 편향 섹션 37번: C 그룹 전제 조건의 근거

- **클릭 불확실성(click uncertainty)**, 지각 섹션 12번: 평평한 요소에서 사용자가 눌러도 되는지 망설입니다. 시그니파이어 결함의 설명
- **F자형 패턴(F-shaped pattern), 레이어 케이크 패턴(layer-cake pattern), 스팟 패턴(spotted pattern)**, 주의 섹션 17번과 18번: 사용자가 글을 훑는 방식입니다. 가독성과 시각적 위계 결함 가운데 중요한 말이 문단 중간에 묻힌 경우의 설명. 특정 배치를 정답으로 요구하는 근거로 쓰지 않습니다.
- **피츠의 법칙(Fitts's law)**, 조작 비용과 응답 시간 섹션 45번: 누를 대상이 작고 멀수록 시간이 오래 걸리고 잘못 누르기 쉽습니다. 컨트롤 적합성 결함의 설명. 27개 원칙 가운데 대상 크기를 다루는 원칙이 없으므로 작은 터치 영역만으로 발견을 만들지 않습니다.
- **응답 시간 한계(response-time limits)**, 조작 비용과 응답 시간 섹션 47번: 0.1초 안이면 즉시, 1초 안이면 흐름이 이어지고, 10초를 넘으면 주의가 떠납니다. 알맞은 피드백과 시스템 상태 결함의 설명이며, 이 스킬의 1초, 3초 측정 기준이 여기서 왔습니다.
- **기대 효용(expected utility)**, 조작 비용과 응답 시간 섹션 46번: 사용자는 얻을 것이 들일 수고보다 클 때만 움직입니다. 인지 부하와 컨트롤 적합성 결함의 설명
- **실수(slip)와 착오(mistake)**, 실수와 착오 섹션 48번과 49번: 실수는 목표는 맞는데 손이 잘못 간 것이고, 착오는 목표 자체를 잘못 세운 것입니다. 실수는 실행 취소, 인라인 검증, 오류 복구 결함의 설명이고, 착오는 멘탈 모델 결함의 설명입니다.
- **실행의 간극(gulf of execution)과 평가의 간극(gulf of evaluation)**, 실수와 착오 섹션 49번: 무엇을 하면 되는지 모르는 간극과, 한 일이 어떻게 됐는지 모르는 간극입니다. 각각 시그니파이어, 시스템 상태 결함의 설명
- **기능 과잉(feature creep)**, 정보 탐색과 의사 결정 섹션 31번: 선택지를 늘리면 고르기 어려워집니다. 인지 부하 결함의 설명

과정이 가르치지 않는 원리는 넣지 않습니다. 용어표나 과정이 바뀌면 이 목록도 따라 갱신합니다.

---

## 품질 점검: 보고 전에 발견 사항마다 확인

아래 원칙은 화면마다 체크하지 않습니다. 발견 사항 하나하나가 통과해야 합니다. 3단계 휴리스틱 평가와 실제 사용자 검증 역량에서 왔습니다.

### named-heuristic · 이름을 밝힌 휴리스틱(Named heuristic)
- 정의: 평가자의 취향이 아니라 닐슨의 열 가지 휴리스틱 가운데 하나에 근거하고, 그 휴리스틱의 이름을 밝힌 판단입니다. 그 이름이 있어야 제3자가 그 판단을 믿고 받아들이는 대신 직접 확인해 볼 수 있습니다.
- 역량: 3단계 휴리스틱 평가
- 출처: https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/

발견 사항 하나에는 네 가지가 모두 있어야 합니다.

1. **요소**: 화면이 부르는 이름 (사용자가 보는 글자, CSS 클래스 이름 금지). 화면 요소 표준 이름이 있으면 함께 적습니다.
2. **원칙**: 위 27개 가운데 하나. `한국어 이름(English name)` 형식으로 적고 slug 를 덧붙입니다. 예: 대비(Contrast) `contrast`
3. **관찰**: 무엇이 잘못됐는지, 제3자가 직접 재현할 수 있게
4. **수정**: 바로 손댈 수 있을 만큼 구체적으로

### 네 갈래 분류: 보고 전에 발견 사항마다 레이블 하나

학습자가 평가를 연습하는 견본 보고서 `content/specimen-report.md` 의 분류입니다.

- **sound (타당)**: 맞는 발견이고, 이름을 밝힌 원칙에 비추어 논증했으며, 다른 사람이 그대로 행동할 수 있음. **보고합니다.**
- **wrong-principle (원칙 오류)**: 요소와 관찰은 맞지만, 고른 원칙이 그 요소가 어긴 원칙이 아님. **맞는 원칙으로 바꿔 보고합니다.**
- **taste (취향)**: 원칙 이름을 쓴 선호. **읽는 사람에게 무엇이 잘못되는지 말하지 않아서 아무도 그대로 행동할 수 없음.** 버립니다.
- **not-a-defect (결함 아님)**: 평범한 배치를 결함으로 읽음. 제안한 수정대로 고치면 오히려 그 결함이 생김. 버립니다.

취향인지 가르는 가장 빠른 질문은 **여기서 읽는 사람에게 구체적으로 무엇이 잘못되는가** 입니다. 답하지 못하거나, 답이 내가 써 본 제품은 다르게 한다는 것뿐이면 취향입니다.

> 취향의 예: 검색 칸이 왼쪽에 있는데 내가 써 본 관리자 화면은 모두 오른쪽이라 뒤집힌 느낌입니다. 이 때문에 손해를 보는 읽는 사람은 없습니다. 익숙하지 않을 뿐입니다.
>
> 결함 아님의 예: 저장 버튼이 폼 맨 아래에 있어 휴대폰에서 끝까지 내려야 하므로 화면 아래에 고정해야 합니다. 폼 끝에 저장 버튼을 두는 것은 평범한 배치이고, 고정하면 오히려 마지막 칸을 가립니다.

### 근거 문장 대조: 보고 전에 발견 사항마다
근거 문장을 관찰 칸 옆에 두고 한 구절씩 대조합니다. 이 점검은 과정의 원칙이 아니라 스킬의 보고 절차입니다.

1. 근거 문장이 관찰에 없는 사실을 주장하는지 봅니다. 메시지가 없는데 메시지가 있다고, 스크롤 영역인데 클릭이 된다고 쓰면 고칩니다.
2. 대괄호를 채운 말이 화면 글자와 화면 요소 표준 이름인지 봅니다.
3. 고친 뒤에도 원칙의 논지가 남는지 봅니다. 논지가 관찰과 맞지 않으면 원칙을 잘못 고른 것이므로 네 갈래 분류에서 원칙 오류로 다시 분류합니다.

### independent-evaluation · 독립 평가(Independent evaluation)
- 정의: 평가자가 각자 혼자 인터페이스를 훑고, 다른 사람의 결과를 보기 전에 자기 발견을 적어 두는 것입니다. 두 사람이 따로 같은 발견에 이르렀다면 그것은 근거가 되지만, 한 사람이 먼저 말한 뒤에 나온 동의는 근거가 아닙니다.
- 역량: 3단계 휴리스틱 평가
- 출처: https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/
- 여러 에이전트나 여러 사람이 평가하면 각자 끝까지 적은 뒤에 맞춰 봅니다.

### 실제 사용자 검증의 세 원칙 (화면 점검 대상 아님)

아래 세 원칙은 사용성 테스트를 진행하는 방법에 관한 것이라 화면에서 결함을 찾는 데 쓰지 않습니다. 감사 보고서에서 다음 단계로 사용자 테스트를 권할 때 그 권고가 이 원칙을 따르게 합니다.

- **facilitator-neutrality · 진행자 중립성(Facilitator neutrality)**: 세션 진행자가 참가자에게 무엇을 해야 할지, 무엇을 생각해야 할지 내비치는 말과 반응을 모두 삼가는 것입니다. 출처: https://www.nngroup.com/articles/usability-testing-101/
- **realistic-task · 현실적인 과제(Realistic task)**: 참가자가 이루어야 할 일을, 참가자 자신의 상황에서 나올 법한 말로 적은 것입니다. 그 일을 이루는 절차를 적은 것이 아닙니다. 출처: https://www.nngroup.com/articles/usability-testing-101/
- **five-participants · 참가자 다섯 명(Five participants)**: 한 사용자 집단을 대상으로 한 정성 조사에서 흔한 문제 대부분을 드러내는 데 필요한 인원입니다. 출처: https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/
