import type { Language } from '@/lib/language'
import type { TermType } from '@/lib/psychology'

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
    /** The terms an entry is linked to on the term table. */
    related: string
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
    related: 'Related terms',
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
    related: '관련 용어',
    languageName: { en: 'English', ko: '한국어' },
  },
}

/**
 * The term table's words (ADR-0013, ADR-0014). The psychology terms and the UI
 * element terms are Korean data whatever the page language; these are the
 * frame, and the class names of the taxonomy come from `terms.json` in both
 * languages.
 */
export const TABLE: Record<
  Language,
  {
    title: string
    heading: string
    /** The first sentence says what the page is for; the rest is how to use it. */
    intro: string[]
    /** Only on the English page: which rows are Korean (ADR-0013). */
    notice: string | null
    toc: string
    tocLabel: string
    search: string
    placeholder: string
    count: (n: number | string) => string
    empty: string
    columns: [string, string, string, string]
    filter: string
    all: string
    types: Record<TermType, string>
    justification: string
    related: string
    taught: string
    course: string
    /** The article's number beside its section, in a 배우는 곳 link. */
    articleNo: (n: number) => string
    competency: string
    nng: string
    principle: string
    elements: string
    footer: [string, string, string]
  }
> = {
  ko: {
    title: '용어표',
    heading: '용어표',
    intro: [
      '리뷰와 회의에서 모두가 같은 말을 쓰도록 돕는 도구입니다. 원칙, 심리학 용어, 화면 요소의 정의와 원문 출처를 한곳에 모았고, 원칙에는 근거 문장도 붙였습니다.',
      '검색하거나 종류를 골라 목록을 좁힐 수 있습니다. 원칙 이름을 누르면 PR에 링크로 붙일 수 있는 원칙 페이지가 열립니다.',
    ],
    notice: null,
    toc: '목차',
    tocLabel: '분류 목차',
    search: '용어 검색 (한국어 또는 영어)',
    placeholder: '용어 검색',
    count: (n) => `${n}개`,
    empty: '검색어와 종류에 맞는 용어가 없습니다. 다른 낱말로 검색하거나 종류를 전체로 바꿔 주세요.',
    columns: ['용어', '정의', '관련', '출처'],
    filter: '종류',
    all: '전체',
    types: { principle: '원칙', phenomenon: '현상', bias: '편향', method: '방법', element: '요소' },
    justification: '근거 문장',
    related: '관련 용어',
    taught: '배우는 곳',
    course: 'UX 심리학',
    articleNo: (n) => `아티클 ${n}`,
    competency: 'UX 실무',
    nng: 'NN/g 아티클',
    principle: '원칙 용어집',
    elements: 'NN/g 화면 요소 용어집',
    footer: [
      'NN/g 출처 정의는 원문을 읽고 새로 쓴 한국어 문장이며, 원문 표현을 옮기지 않았습니다. 원문과 저작권은 ',
      'Nielsen Norman Group',
      '에 있습니다. 원칙 용어집 출처 정의는 이 프로그램의 원칙 용어집 문장입니다.',
    ],
  },
  en: {
    title: 'Glossary',
    heading: 'Glossary',
    intro: [
      'A working tool for naming what you see in the same words in reviews and meetings. It gathers the definitions, justification sentences and sources of the Principles, psychology terms and UI elements in one place.',
      "Search, or pick a type to narrow the table. A Principle's name opens its own page, which you can link in a pull request.",
    ],
    notice: 'The psychology terms and the UI element terms are in Korean only for now. The Principles are in both languages.',
    toc: 'Contents',
    tocLabel: 'Classes',
    search: 'Search terms (English or Korean)',
    placeholder: 'Search',
    count: (n) => `${n} terms`,
    empty: 'No term matches this search and type. Try another word, or set the type back to All.',
    columns: ['Term', 'Definition', 'Related', 'Source'],
    filter: 'Type',
    all: 'All',
    types: { principle: 'Principle', phenomenon: 'Phenomenon', bias: 'Bias', method: 'Method', element: 'Element' },
    justification: 'Justification sentence',
    related: 'Related terms',
    taught: 'Taught in',
    course: 'UX Psychology',
    articleNo: (n) => `article ${n}`,
    competency: 'Practice',
    nng: 'NN/g article',
    principle: 'Principle Glossary',
    elements: 'NN/g UI elements glossary',
    footer: [
      'Definitions sourced to NN/g were written in Korean after reading the page; no wording is copied from it. The pages and their copyright belong to ',
      'Nielsen Norman Group',
      '. Definitions sourced to the Principle Glossary are its own.',
    ],
  },
}
