/**
 * 「판독실」— 국어(피동 표현·인용 표현) 방탈출의 유일한 방.
 *
 * 퍼즐 4개(passive-suffix·double-passive·passive-intent·quote-distortion) +
 * 최종 콘솔(verdict-console)이 전부 갖춰졌다. 콘솔은 네 퍼즐의 증표를 전부
 * 모아야(gate.items) 열리고, 콘솔 해결이 exit-door의 door:verdict-open을
 * 발화한다. 배경 아트는 아직 없다 — 스프라이트 없는 오브젝트는 보이지 않는
 * 핫스팟으로 동작한다(?grid에서 보임). `/gen-image-asset`으로 다음에 채울 것.
 *
 * cols/rows 16은 임시값이다. 배경 아트가 생기면
 * `node scripts/measure-room.mjs assets-src/gen-src/<파일>.src.png 16` 식으로 재캘리브레이션.
 */
import type { GameMap } from "./types";

export const verdictRoom: GameMap = {
  id: "verdict-room",
  cols: 16,
  rows: 16,
  spawn: [3, 3],
  blocks: [
    { x0: -1, y0: -1, x1: 0.9, y1: 17 }, // 서쪽 벽 띠
    { x0: -1, y0: -1, x1: 17, y1: 0.9 }, // 북쪽 벽 띠
  ],
  objects: [
    {
      id: "suffix-board",
      name: "게시판 — 접미사 대조표",
      tile: [6, 4],
      range: 1.6,
      puzzleId: "passive-suffix",
      interactAnchor: "#sys-console-locked",
    },
    {
      id: "sns-capture",
      name: "모니터 — 게시판 캡처",
      tile: [10, 6],
      range: 1.6,
      puzzleId: "double-passive",
      interactAnchor: "#sys-console-locked",
    },
    {
      id: "intent-panel",
      name: "패널 — 의도 분류표",
      tile: [6, 10],
      range: 1.6,
      puzzleId: "passive-intent",
      interactAnchor: "#sys-console-locked",
    },
    {
      id: "quote-desk",
      name: "책상 — 원문 대조표",
      tile: [10, 10],
      range: 1.6,
      puzzleId: "quote-distortion",
      interactAnchor: "#sys-console-locked",
    },
    {
      id: "verdict-console",
      name: "진위 판별기",
      tile: [13, 13],
      range: 1.6,
      puzzleId: "verdict-console",
      interactAnchor: "#sys-console-locked",
    },
    {
      id: "exit-door",
      name: "판독실 — 출구",
      tile: [0.8, 8],
      range: 1.6,
      interactAnchor: "#sys-door-locked",
      door: { requiresEvent: "door:verdict-open", ending: true },
    },
  ],
};
