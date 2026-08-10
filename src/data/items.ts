/**
 * 인벤토리 아이템 정의 — 수색이나 퍼즐 보상으로 얻는 단서.
 * 콘텐츠이므로 engine/ 밖에 산다 (엔진은 이 목록을 모른다).
 *
 * 지급 경로 둘: 맵의 `search: { itemId }` 또는 퍼즐 manifest의 `reward.itemId`.
 * 소비 경로 하나: 퍼즐 manifest의 `gate.items`.
 * 아이콘은 이모지 플레이스홀더 — atlas에 `item-<id>` 스프라이트가 있으면 HUD가 그것을 우선 쓴다.
 */

export interface ItemDef {
  id: string;
  name: string;
  /** 이모지 플레이스홀더 (전용 아이콘 에셋 없을 때) */
  emoji: string;
  /** 재열람 시 보여줄 발견 앵커 (수색 앵커와 동일) */
  anchor: string;
}

// P2~P4가 각각 증표(clue-*)를 낼 때 여기 계속 등록한다
// (docs/puzzles/room1-overview.md "정보 공개 배정표" 참조).
export const ITEMS: Record<string, ItemDef> = {
  // P1(피동 접미사 짝맞추기)이 내주는 증표 — 최종 콘솔의 아이템 게이트 열쇠 중 하나
  "clue-suffix": {
    id: "clue-suffix",
    name: "이중피동 판별법",
    emoji: "🧩",
    anchor: "#item-clue-suffix",
  },
  // P2(이중 피동 사냥)가 내주는 증표
  "clue-double": {
    id: "clue-double",
    name: "피동 남용 사례",
    emoji: "📋",
    anchor: "#item-clue-double",
  },
  // P3(피동 의도 매칭)가 내주는 증표
  "clue-intent": {
    id: "clue-intent",
    name: "책임회피 판별 기준",
    emoji: "🔍",
    anchor: "#item-clue-intent",
  },
  // P4(원문 대조표)가 내주는 증표 — 최종 콘솔의 마지막 아이템 게이트 열쇠
  "clue-quote": {
    id: "clue-quote",
    name: "인용 왜곡 신호",
    emoji: "🗞️",
    anchor: "#item-clue-quote",
  },
};
