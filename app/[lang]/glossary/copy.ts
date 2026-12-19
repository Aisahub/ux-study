import type { Language } from '@/lib/language'

/**
 * The words of an entry's own page. `heading` names the Principle Glossary,
 * whose entries those pages are; the index at `/<lang>/glossary` is the term
 * table since 2026-12-20 and says its own words in `TABLE` below.
 */
export const COPY: Record<
  Language,
  {
    heading: string
    explanation: string
    count: (n: number) => string
    definition: string
    justification: string
    source: string
    open: string
    back: string
    languageName: Record<Language, string>
  }
> = {
  en: {
    heading: 'Principle Glossary',
    explanation:
      'Every UX Principle this programme teaches, named in both languages, with its definition and a justification sentence you can say as it stands in a review. Fill in the bracketed parts for your case. Each Principle has an address of its own, so a pull request can link to it.',
    count: (n) => `${n} Principles`,
    definition: 'Definition',
    justification: 'Justification sentence',
    source: 'Source',
    open: 'Open this Principle',
    back: 'The whole glossary',
    languageName: { en: 'English', ko: '한국어' },
  },
  ko: {
    heading: '원칙 용어집',
    explanation:
      '이 프로그램에서 배우는 UX 원칙을 두 언어 이름, 정의, 근거 문장과 함께 모았습니다. 근거 문장은 리뷰에서 그대로 말할 수 있는 문장이며, 대괄호 안만 상황에 맞게 바꾸면 됩니다. 원칙마다 주소가 따로 있어 PR에 링크로 붙일 수 있습니다.',
    count: (n) => `원칙 ${n}개`,
    definition: '정의',
    justification: '근거 문장',
    source: '출처',
    open: '원칙 페이지 열기',
    back: '용어표 전체 보기',
    languageName: { en: 'English', ko: '한국어' },
  },
}

/**
 * The term table's words (ADR-0013, ADR-0014). The psychology terms and the
 * group names are Korean data whatever the page language; these are the frame.
 */
export const TABLE: Record<
  Language,
  {
    title: string
    heading: string
    intro: string
    toc: string
    tocLabel: string
    search: string
    placeholder: string
    count: (n: number | string) => string
    empty: string
    columns: [string, string, string, string]
    sectionPrefix: (n: number | string) => string
    answerSection: string
    course: string
    competency: string
    nng: string
    principle: string
    footer: [string, string, string]
  }
> = {
  ko: {
    title: '용어표',
    heading: '심리학과 UX 용어표',
    intro:
      'UX 심리학 과정의 9개 섹션에 나오는 핵심 용어와 원칙 용어집의 UX 원칙 31개를 주제별로 한곳에 모았습니다. 앞의 9개 주제는 UX 심리학 섹션과 같고, 뒤의 3개 주제는 과정에 없는 UX 원칙을 묶었습니다. UX 원칙은 이름을 누르면 근거 문장이 있는 원칙 페이지가 열리며, 그 주소를 PR에 링크로 붙일 수 있습니다.',
    toc: '목차',
    tocLabel: '주제 목차',
    search: '용어 검색 (한국어 또는 영어)',
    placeholder: '용어 검색',
    count: (n) => `${n}개`,
    empty: '검색어와 맞는 용어가 없습니다. 다른 낱말로 다시 검색해 주세요.',
    columns: ['용어', '정의', '관련', '출처'],
    sectionPrefix: (n) => `섹션 ${n}, `,
    answerSection: '이 섹션 문항 풀기',
    course: 'UX 심리학',
    competency: '역량',
    nng: 'NN/g 아티클',
    principle: '원칙 용어집',
    footer: [
      'NN/g 아티클 출처 정의는 원문을 읽고 새로 쓴 한국어 문장이며, 원문 표현을 옮기지 않았습니다. 아티클 원문과 저작권은 ',
      'Nielsen Norman Group',
      '에 있습니다. 원칙 용어집 출처 정의는 이 프로그램의 원칙 용어집 문장입니다.',
    ],
  },
  en: {
    title: 'Glossary',
    heading: 'Psychology and UX glossary',
    intro:
      'The key terms from the nine sections of the UX Psychology course and the 31 UX Principles of the Principle Glossary, gathered by topic. The first nine topics are the course sections; the last three hold Principles the course does not cover. A Principle\'s name opens its own page, with its justification sentence and an address you can link from a pull request. The psychology terms and the topic names are in Korean only for now.',
    toc: 'Contents',
    tocLabel: 'Topics',
    search: 'Search terms (English or Korean)',
    placeholder: 'Search terms',
    count: (n) => `${n} terms`,
    empty: 'No term matches. Try another word.',
    columns: ['Term', 'Definition', 'Related', 'Source'],
    sectionPrefix: (n) => `Section ${n}, `,
    answerSection: "Answer this section's questions",
    course: 'UX Psychology',
    competency: 'Competency',
    nng: 'NN/g article',
    principle: 'Principle Glossary',
    footer: [
      'Definitions sourced to an NN/g article were written in Korean after reading it; no wording is copied from it. The articles and their copyright belong to ',
      'Nielsen Norman Group',
      '. Definitions sourced to the Principle Glossary are its own.',
    ],
  },
}
