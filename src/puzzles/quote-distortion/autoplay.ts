/**
 * quote-distortion 정답 상수 — e2e spec은 여기서만 답을 가져온다 (spec에 답 재기입 금지).
 *
 * 문법 ([9국04-05] 인용 표현의 종류·변환 규칙·사용 윤리):
 *   직접 인용(큰따옴표+'(이)라고') ↔ 간접 인용(요약+'고') 전환 시
 *   조사·종결어미(평서 -다고/의문 -냐고/명령 -라고/청유 -자고)·시간·높임·지시·인칭
 *   표현이 함께 바뀌어야 한다. 다른 사람의 말을 왜곡·발췌해 취지를 반대로
 *   바꾸는 것은 형식이 맞아도 인용 윤리 위반이다.
 *
 * 오답 상수 반영: 6(조사 반대 사용), 7(종결어미 변환 오류), 8(시간·높임·지시·
 *   인칭 미변환), 9(발췌 왜곡). 각 상수를 대표하는 사례 하나 + 정상 사례 하나,
 *   총 5장을 5개 태그와 정확히 1:1 대응시킨다 — 판정은 결정적 매핑이다.
 */

export type QuoteTag = "정상" | "조사 오류" | "종결어미 오류" | "시간·높임·지시·인칭 오류" | "발췌 왜곡";

export interface QuoteCase {
  id: string;
  /** 원문(직접 인용) */
  original: string;
  /** 기사(간접 인용으로 옮긴 결과 — 정상이거나 특정 오류 하나를 포함) */
  article: string;
  tag: QuoteTag;
}

export const CASES: readonly QuoteCase[] = [
  {
    id: "c1",
    original: '유리가 어제 선생님께 "내일 경주로 여행을 가요."라고 말했다.',
    article: "유리는 어제 선생님께 오늘 경주로 여행을 간다고 말했다.",
    tag: "정상",
  },
  {
    id: "c2",
    original: '기상청 관계자가 "내일 전국에 비가 옵니다."라고 밝혔다.',
    article: "기상청 관계자는 내일 전국에 비가 온다라고 밝혔다.",
    tag: "조사 오류",
  },
  {
    id: "c3",
    original: '경찰이 "차를 여기 세우지 마세요."라고 말했다.',
    article: "경찰이 차를 여기 세우지 말다고 말했다.",
    tag: "종결어미 오류",
  },
  {
    id: "c4",
    original: '반장이 어제 학급 회의에서 "내일 저와 함께 청소해요."라고 말했다.',
    article: "반장은 어제 학급 회의에서 내일 저와 함께 청소한다고 말했다.",
    tag: "시간·높임·지시·인칭 오류",
  },
  {
    id: "c5",
    original:
      '한 작가가 자신의 책에 "모든 사람에게 사랑받는다면 성공할 수 있다. 하지만 이런 일은 사실 불가능하며, 모든 사람과 잘 지내는 것은 때로 자신을 속이는 일이 되기도 한다."라고 썼다.',
    article: '그 작가는 "모든 사람에게 사랑받는다면 성공할 수 있다."라고 썼다.',
    tag: "발췌 왜곡",
  },
] as const;

export const CASE_ORDER: readonly string[] = ["c3", "c1", "c5", "c2", "c4"] as const;

export const TAG_ORDER: readonly QuoteTag[] = [
  "종결어미 오류",
  "정상",
  "시간·높임·지시·인칭 오류",
  "발췌 왜곡",
  "조사 오류",
] as const;

const ID_TO_TAG = new Map(CASES.map((c) => [c.id, c.tag]));
const ID_TO_CASE = new Map(CASES.map((c) => [c.id, c]));

export function caseOf(id: string): QuoteCase {
  const c = ID_TO_CASE.get(id);
  if (!c) throw new Error(`알 수 없는 사례 id: ${id}`);
  return c;
}

/** 결정적 판정 — 5장과 5개 태그가 정확히 1:1 대응(자유 판단 요소 없음) */
export function isCorrectQuoteTag(caseId: string, tag: QuoteTag): boolean {
  return ID_TO_TAG.get(caseId) === tag;
}

export const TOTAL_CASES = CASES.length;
