/**
 * double-passive 정답 상수 — e2e spec은 여기서만 답을 가져온다 (spec에 답 재기입 금지).
 *
 * 문법 ([9국04-05] 피동 표현의 올바른 사용 — 이중 피동):
 *   피동 접미사(-이-/-히-/-리-/-기-)가 이미 붙은 동사에 '-아/-어지다'를 또 붙이면
 *   이중 피동이다(교과서 "참고 자료" 항목, 오답 상수 1). '-되다'형과 단일 '-어지다'형은
 *   그 자체로 정상 — 접미사 뒤에 '-어지다'가 겹칠 때만 문제다.
 *
 * 결정적 예외 처리 (room1-overview.md 경고 + gukeo-reviewer 검수 반영, 2026-08-11):
 *   '밝혀지다'는 접미사가 겹친 것처럼 보이지만 이중 피동이 아니다 — '밝히다'
 *   (진실을 드러내다) 자체가 이미 하나의 온전한 동사이고, 거기에 피동 '-어지다'가
 *   **한 번만** 붙었을 뿐이다("잡히다"에 '-어지다'가 또 붙은 "잡혀지다"와는 다른
 *   구조). 표기가 비슷해도 결합 횟수가 다르므로 정상이다. (초판 주석은 '밝다의
 *   어간+어지다'로 잘못 분석했었다 — 그러면 "밝아지다"가 되어야 하고 '혀'를
 *   설명하지 못한다. 국립국어원 확인 사항.)
 *
 * 게시글 카드 7장 중 정확히 3장이 이중 피동 오류다. 나머지 4장은 각각
 * '-되다'형·단일 '-어지다'형·예외 관용형·단일 접미사형 — 세 형성법이 전부
 * 정상임을 보여주는 균형 잡힌 오답 세트.
 */

export interface CaptureLine {
  id: string;
  before: string;
  token: string;
  after: string;
  erroneous: boolean;
  /** erroneous일 때만 존재 — 올바른 형태 */
  corrected?: string;
}

export const LINES: readonly CaptureLine[] = [
  {
    id: "wr1",
    before: "이 사진, 벌써 다들 ",
    token: "잊혀졌다",
    after: ".",
    erroneous: true,
    corrected: "잊혔다",
  },
  {
    id: "n1",
    before: "문제의 게시물은 이미 ",
    token: "삭제되었다",
    after: ".",
    erroneous: false,
  },
  {
    id: "wr2",
    before: "소문이 반 전체에 순식간에 ",
    token: "읽혀졌다",
    after: ".",
    erroneous: true,
    corrected: "읽혔다",
  },
  {
    id: "n2",
    before: "캡처한 사람의 아이디는 이미 ",
    token: "잡혔다",
    after: ".",
    erroneous: false,
  },
  {
    id: "n3",
    before: "누가 이 글을 처음 썼는지는 아직 ",
    token: "밝혀지지",
    after: " 않았다.",
    erroneous: false,
  },
  {
    id: "wr3",
    before: "단체 채팅방 알림이 어느 순간 ",
    token: "끊겨졌다",
    after: ".",
    erroneous: true,
    corrected: "끊겼다",
  },
  {
    id: "n4",
    before: "댓글 하나는 누군가에 의해 ",
    token: "지워졌다",
    after: ".",
    erroneous: false,
  },
] as const;

export const TOTAL_ERRORS = LINES.filter((l) => l.erroneous).length;

const BY_ID = new Map(LINES.map((l) => [l.id, l]));

export function isErroneous(id: string): boolean {
  return BY_ID.get(id)?.erroneous ?? false;
}
