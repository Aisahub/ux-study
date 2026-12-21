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
    /** The first paragraph says what the course is for; the second how to use it. */
    intro: (articles: number, sections: number) => string[]
    notice: string | null
    /** Under a section heading: the UX Practice Stage it supports, then its Competencies. */
    supports: (stage: number) => string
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
    intro: (articles, sections) => [
      'UX 원칙이 왜 통하는지, 그 바탕에 있는 사람의 지각과 기억, 판단 방식을 이해합니다. UX 실무에서 배운 원칙을 근거를 들어 설명할 수 있게 되는 것이 목적입니다. 진도와 수료에는 반영되지 않습니다.',
      `NN/g 아티클 ${articles}편을 ${sections}개 섹션으로 나눴고, 섹션 제목 아래에는 그 섹션이 뒷받침하는 UX 실무 단계를 적었습니다. 아티클을 읽은 뒤 아래 두 문항으로 이해를 확인합니다. 답을 고르면 해설과 근거가 된 원문 절이 나타납니다. 섹션 1부터는 끝에 복습 3문항이 나옵니다. 답은 저장하지 않습니다.`,
    ],
    notice: null,
    supports: (stage) => `UX 실무 ${stage}단계`,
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
    evidence: (section) => `근거: 원문의 ${section}`,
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
    intro: (articles, sections) => [
      'Understand why UX Principles work: the ways people perceive, remember and decide that they rest on. The aim is to explain the Principles you learn in Practice with their grounds; nothing here counts toward progress or Completion.',
      `${articles} NN/g articles in ${sections} sections, each marked under its heading with the Practice Stage it supports. Read an article, then check yourself with the two questions under it; answering shows the explanation and the article section it rests on. From section 1, each section ends with three review questions. Nothing is saved.`,
    ],
    notice:
      'This course is in Korean only for now. The questions, summaries and explanations below are Korean; the articles they link to are in English. An English version will follow.',
    supports: (stage) => `Practice Stage ${stage}`,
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
