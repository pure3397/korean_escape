/**
 * passive-suffix 정답 상수 — e2e spec은 여기서만 답을 가져온다 (spec에 답 재기입 금지).
 *
 * 문법 ([9국04-05] 피동 표현의 형성 — 접미사):
 *   능동사 어간에 피동 접미사 '-이-, -히-, -리-, -기-'를 붙여 피동사를 만든다.
 *   결합은 동사마다 관용적으로 정해져 있다 — 교과서 확인2·정리 콕 예문으로 검증됨
 *   (천재교육 계열 중2-1 국어 3단원, 사용자 제공 PDF 대조 2026-08-11).
 *
 * 오답 상수 반영:
 *   - 이중 피동(상수 1): 피동사에 '-아/-어지다'를 또 붙인 "잡혀지다"류를 후보에 섞는다.
 *   - 접미사 오조합(상수 2): 그 동사에 쓰이지 않는 접미사를 붙인 "잡이다"류를 섞는다.
 *   두 함정 다 "정답처럼 보이지만 실재하지 않는 형태"라 국어학적으로 결정적으로
 *   배제된다 — 자유 판단 요소 없음.
 *
 * 수렴 설계: 능동사 8개 × 후보 12개(정답 8 + 함정 4)를 전수 대조해도 유일해가
 *   나온다(아래 스펙의 순수 함수 검산). 개념을 몰라도 "이 카드 12개 중 어느 것이
 *   짝인가"를 하나씩 시행착오로 좁힐 수 있고, 함정은 짝이 하나도 없어 반드시 걸러진다.
 */

export interface SuffixPair {
  active: string;
  passive: string;
  /** 결합한 접미사 — 원리 카드·검수용 표기 */
  suffix: "-이-" | "-히-" | "-리-" | "-기-";
}

/** 정답 8쌍 — 좌측 카드 순서를 겸한다 */
export const PAIRS: readonly SuffixPair[] = [
  { active: "잡다", passive: "잡히다", suffix: "-히-" },
  { active: "팔다", passive: "팔리다", suffix: "-리-" },
  { active: "꺾다", passive: "꺾이다", suffix: "-이-" },
  { active: "찢다", passive: "찢기다", suffix: "-기-" },
  { active: "업다", passive: "업히다", suffix: "-히-" },
  { active: "낚다", passive: "낚이다", suffix: "-이-" },
  { active: "안다", passive: "안기다", suffix: "-기-" },
  { active: "쏘다", passive: "쏘이다", suffix: "-이-" },
] as const;

/**
 * 함정 카드 4장 — 어느 능동사와도 짝이 없다(정답 세트에 없는 문자열).
 * "잡혀지다"·"팔려지다" = 이중 피동(오답 상수 1). "잡이다"·"팔히다" = 접미사
 * 오조합(오답 상수 2, '잡다'는 -히-, '팔다'는 -리-가 관용형이다).
 */
export const DECOYS: readonly string[] = ["잡혀지다", "팔려지다", "잡이다", "팔히다"] as const;

/** 우측 후보 열 표시 순서 — 정답과 함정을 섞은 고정 배열(런타임 셔플 금지). */
export const CANDIDATE_ORDER: readonly string[] = [
  "낚이다",
  "잡혀지다",
  "찢기다",
  "안기다",
  "팔히다",
  "업히다",
  "잡히다",
  "쏘이다",
  "잡이다",
  "꺾이다",
  "팔려지다",
  "팔리다",
] as const;

/** 정답 조회 — 능동사 → 유일한 정답 피동사 */
const ACTIVE_TO_PASSIVE = new Map(PAIRS.map((p) => [p.active, p.passive]));

/** 능동사·후보 카드 하나를 골랐을 때 정답 여부 (결정적 판정 — 자유 판단 없음) */
export function isCorrectPair(active: string, candidate: string): boolean {
  return ACTIVE_TO_PASSIVE.get(active) === candidate;
}

export const TOTAL_PAIRS = PAIRS.length;
