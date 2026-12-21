import type { Language } from '@/lib/language'

/**
 * The course page's own words. The course itself — sections, articles,
 * questions — is Korean data in `content/psychology/course.json` (ADR-0013);
 * this is the frame around it, in the reader's language.
 */
export const COPY: Record<
  Language,
  {
    title: string
    heading: string
    intro: string[]
    notice: string | null
    toc: string
    tocLabel: string
    sectionPrefix: (n: number) => string
    article: string
    minutes: (n: number) => [string, string, string]
    checks: (n: number) => string
    reviewHeading: string
    reviewIntro: string
    reviewToggle: (n: number) => string
    reviewFrom: string
    concept: string
    application: string
    correct: string
    wrong: string
    picked: string
    answer: string
    evidence: (section: string) => string
    answered: (done: number | string, all: number | string) => string
    allAnswered: string
    footer: [string, string, string]
  }
> = {
  ko: {
    title: 'UX 심리학',
    heading: '심리학과 UX 읽기 과정',
    intro: [
      'NN/g의 Psychology and UX 주제 아티클 36편을 9개 섹션 순서대로 읽는 자습 페이지입니다. 아티클을 먼저 읽고, 바로 아래 두 문항으로 기억을 꺼내 확인합니다.',
      '문항마다 하나만 고를 수 있으며, 고르면 해설과 원문 근거 절이 나타납니다. 섹션 1부터는 끝에 앞 섹션 문항을 섞은 복습 3문항이 나옵니다. 진행 상황은 저장하지 않으며, 단계 진도와 수료에도 반영되지 않습니다.',
    ],
    notice: null,
    toc: '목차',
    tocLabel: '섹션 목차',
    sectionPrefix: (n) => `섹션 ${n}, `,
    article: '아티클',
    minutes: (n) => ['약 ', String(n), '분'],
    checks: (n) => `확인 문항 ${n}개`,
    reviewHeading: '복습',
    reviewIntro: '앞 섹션에서 무작위로 고른 3문항입니다. 선택지 순서도 섞었습니다.',
    reviewToggle: (n) => `복습 문항 ${n}개`,
    reviewFrom: '복습',
    concept: '개념 확인',
    application: '적용 문제',
    correct: '정답',
    wrong: '오답',
    picked: '고른 답',
    answer: '정답',
    evidence: (section) => `근거: 원문 ${section} 절`,
    answered: (done, all) => `${all}개 중 ${done}개 답함`,
    allAnswered: '모두 답함',
    footer: [
      '모든 문항과 요약은 원문을 읽고 새로 쓴 한국어 문장이며, 원문 표현을 옮기지 않았습니다. 아티클 원문과 저작권은 ',
      'Nielsen Norman Group',
      '에 있습니다. 원문에 읽기 시간 표시가 없어, 읽기 시간은 원문 분량으로 어림한 값입니다.',
    ],
  },
  en: {
    title: 'UX Psychology',
    heading: 'Psychology and UX reading course',
    intro: [
      'A self-study page that reads 36 NN/g articles on Psychology and UX in nine sections. Read each article first, then answer the two questions under it to check what you recall.',
      'Each question takes one answer, and answering shows the explanation and the article section it rests on. From section 1, each section ends with three review questions drawn from earlier sections. Nothing is saved, and nothing counts toward Stage progress or Completion.',
    ],
    notice:
      'This course is in Korean only for now. The questions, summaries and explanations below are Korean; the articles they link to are in English. An English version will follow.',
    toc: 'Contents',
    tocLabel: 'Sections',
    sectionPrefix: (n) => `Section ${n}, `,
    article: 'Article',
    minutes: (n) => ['About ', String(n), ' min'],
    checks: (n) => `${n} questions`,
    reviewHeading: 'Review',
    reviewIntro: 'Three questions drawn at random from earlier sections, with their options shuffled.',
    reviewToggle: (n) => `${n} review questions`,
    reviewFrom: 'Review',
    concept: 'Concept check',
    application: 'Application',
    correct: 'Correct',
    wrong: 'Not quite',
    picked: 'Your answer',
    answer: 'Answer',
    evidence: (section) => `Evidence: the article's ${section} section`,
    answered: (done, all) => `${done} of ${all} answered`,
    allAnswered: 'All answered',
    footer: [
      'Every question and summary was written in Korean after reading the article; no wording is copied from it. The articles and their copyright belong to ',
      'Nielsen Norman Group',
      '. The articles print no reading time, so the times are estimated from their length.',
    ],
  },
}
