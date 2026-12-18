import type { Language } from '@/lib/language'

/** Every word the Glossary's two routes say, read by the index and by an entry. */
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
    back: 'The whole Glossary',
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
    back: '용어집 전체 보기',
    languageName: { en: 'English', ko: '한국어' },
  },
}
