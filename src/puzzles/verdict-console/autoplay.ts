/**
 * verdict-console 정답 상수 — e2e spec은 여기서만 답을 가져온다 (spec에 답 재기입 금지).
 *
 * 종합 판정 규칙 ([9국04-05] 피동+인용 신호를 실제 담화에 적용):
 *   이 방 4개 퍼즐에서 배운 신호 중, 자유 판단 없이 결정적으로 검사할 수 있는
 *   것은 딱 둘이다.
 *     (1) 이중 피동 — 접미사(-이-/-히-/-리-/-기-) 또는 '-되다'에 '-어지다'가
 *         또 붙은 형태(오답 상수 1). "삭제되어졌다"(삭제되다+어지다)도 같은
 *         패턴 — '-되다'형 피동에 '-어지다'가 겹친 경우다.
 *     (2) 출처 은폐 — 실명·기관명·직함 없이 "믿을 만한 소식통", "~라고
 *         알려졌다/전해졌다"만으로 인용하는 것(오답 상수 10).
 *   둘 중 하나라도 있으면 가짜, 둘 다 없고 출처가 명확하면 진짜다.
 *
 *   **의도적으로 제외한 것**: 피동으로 책임을 회피하거나 객관화하는 것
 *   자체(P3의 정상적인 사용 의도)는 가짜의 근거가 아니다 — 진짜 카드에도
 *   정상적인 피동이 등장한다(예: "검거되었다"). 이 구분이 이 퍼즐의 핵심
 *   함정이다.
 */

export interface VerdictCard {
  id: string;
  text: string;
  isFake: boolean;
  /** 가짜일 때만 존재 — 근거 신호 */
  reason?: "이중피동" | "출처은폐" | "이중피동+출처은폐";
}

export const CARDS: readonly VerdictCard[] = [
  {
    id: "v1",
    text: '교육부는 2일 보도자료를 통해 "2027학년도부터 자유학기제를 확대한다."라고 밝혔다.',
    isFake: false,
  },
  {
    id: "v2",
    text: "학교 폭력 신고가 조작되었다는 글이 순식간에 다 읽혀졌다.",
    isFake: true,
    reason: "이중피동",
  },
  {
    id: "v3",
    text: '기상청 관계자는 "내일까지 전국에 비가 이어지겠다."라고 예보했다.',
    isFake: false,
  },
  {
    id: "v4",
    text: "믿을 만한 소식통에 따르면 그 사건은 이미 조작된 것이라고 알려졌다.",
    isFake: true,
    reason: "출처은폐",
  },
  {
    id: "v5",
    text: "SNS에는 그 사진이 조작되었다고 알려졌으며, 원본은 이미 삭제되어졌다는 말이 떠돈다.",
    isFake: true,
    reason: "이중피동+출처은폐",
  },
  {
    id: "v6",
    text: '김OO 경찰서장은 기자간담회에서 "용의자는 어제 자정 검거되었다."라고 발표했다.',
    isFake: false,
  },
] as const;

export const CARD_ORDER: readonly string[] = ["v4", "v1", "v5", "v3", "v2", "v6"] as const;

const ID_TO_FAKE = new Map(CARDS.map((c) => [c.id, c.isFake]));

/** 결정적 판정 — 자유 판단 요소 없음 */
export function isCorrectVerdict(cardId: string, verdictIsFake: boolean): boolean {
  return ID_TO_FAKE.get(cardId) === verdictIsFake;
}

export const TOTAL_CARDS = CARDS.length;
export const FAKE_COUNT = CARDS.filter((c) => c.isFake).length;
export const REAL_COUNT = CARDS.filter((c) => !c.isFake).length;
