/**
 * 「판독실」— 국어(피동 표현·인용 표현) 방탈출의 유일한 방.
 *
 * 퍼즐 4개(passive-suffix·double-passive·passive-intent·quote-distortion) +
 * 최종 콘솔(verdict-console)이 전부 갖춰졌다. 콘솔은 네 퍼즐의 증표를 전부
 * 모아야(gate.items) 열리고, 콘솔 해결이 exit-door의 door:verdict-open을
 * 발화한다.
 *
 * 배경은 사용자가 별도 이미지 생성 도구로 받아온 프리렌더 일러스트
 * (assets-src/gen-src/room-verdict.src.png → void-fill 후 assets-src/rooms/
 * room-verdict.png). background가 있으면 엔진이 타일·벽·데코 렌더를 통째로
 * 대체한다 — decor/wallDecor는 안 쓴다.
 *
 * N=9 캘리브레이션 경위(2026-08-11): scripts/measure-room.mjs의 실루엣 검출은
 * 이 이미지에서 신뢰할 수 없었다 — 케이블·신문 더미 같은 소품이 벽 실루엣보다
 * 바깥으로 삐져나와 서/동 꼭짓점을 오검출했고, 얇은 모서리 팁은 3px 인셋
 * 보정(물리 예제 전용 하드코딩)에 걸려 아예 못 잡혔다. N=16으로 계산한
 * 값은 배경 그림이 격자 북쪽 절반을 채우지 못했다 — ?grid 디버그가 그리는
 * 배경 이미지 경계 사각형(초록 테두리)을 격자 다이아몬드와 맨눈으로 맞춰
 * scale/scaleY/offsetX/offsetY를 실측했다. 서·동 꼭짓점(x=31/1226, y=322)은
 * 신뢰할 수 있었고, scaleY·offsetY만 스크린샷 비교로 조정(0.326→0.55,
 * 151→-13)해서 배경 경계가 격자와 거의 정확히 겹치는 지점을 찾았다.
 */
import type { GameMap } from "./types";

export const verdictRoom: GameMap = {
  id: "verdict-room",
  cols: 9,
  rows: 9,
  spawn: [4, 2],
  background: {
    sprite: "room-verdict",
    scale: 0.964,
    scaleY: 0.55,
    offsetX: -606,
    offsetY: -13,
  },
  blocks: [
    { x0: -1, y0: -1, x1: 0.9, y1: 10 }, // 서쪽 벽 띠
    { x0: -1, y0: -1, x1: 10, y1: 0.9 }, // 북쪽 벽 띠
  ],
  objects: [
    {
      // 벽 게시판(코르크보드) 앞 — 북쪽 벽 중앙. 실제 소품 사진은 배경 그림
      // 속 같은 가구와 픽셀 단위로 안 맞아 따로 노는 느낌이 나서(2026-08-11
      // 실플레이 피드백), 추상 글로우 마커로 되돌렸다 — 배경은 배경대로 두고
      // "여기 상호작용 가능"만 깔끔하게 신호한다.
      id: "suffix-board",
      name: "게시판 — 접미사 대조표",
      sprite: "device-marker",
      tile: [2, 1.5],
      range: 1.6,
      grounded: true,
      pad: 1.1,
      puzzleId: "passive-suffix",
      interactAnchor: "#sys-console-locked",
    },
    {
      id: "sns-capture",
      name: "모니터 — 게시판 캡처",
      sprite: "device-marker",
      tile: [5.5, 1.5],
      range: 1.6,
      grounded: true,
      pad: 1.1,
      puzzleId: "double-passive",
      interactAnchor: "#sys-console-locked",
    },
    {
      // 2026-08-11: 원래 [1.5, 6.5]였으나 출구(exit-door, tile [0.8, 8])와
      // 1.66타일밖에 안 떨어져 있었다 — 둘 다 range 1.6이라 상호작용 범위가
      // 서로 겹쳤다. check-layout.mjs는 threshold 0.4로만 검산해 못 잡았지만,
      // 실제 e2e는 문을 향한 moveTo가 threshold 1.2(문이 벽 안에 박혀 있어
      // 느슨하게 잡음)를 쓰므로 정지 지점이 흔들려 이따금 이 패널이 선택돼
      // 방탈출 테스트가 데스크톱에서 재현성 있게 실패했다(trace로 확인:
      // 엔딩 대신 puzzle-intent가 다시 뜸). 문에서 확실히 먼 자리로 옮겼다.
      id: "intent-panel",
      name: "패널 — 의도 분류표",
      sprite: "device-marker",
      tile: [4.3, 6.6],
      range: 1.6,
      grounded: true,
      pad: 1.1,
      puzzleId: "passive-intent",
      interactAnchor: "#sys-console-locked",
    },
    {
      id: "quote-desk",
      name: "책상 — 원문 대조표",
      sprite: "device-marker",
      tile: [1.5, 4],
      range: 1.6,
      grounded: true,
      pad: 1.1,
      puzzleId: "quote-distortion",
      interactAnchor: "#sys-console-locked",
    },
    {
      // 동쪽 박스 더미 옆 — 방의 나머지 장치와 확실히 구분되는 자리
      id: "verdict-console",
      name: "진위 판별기",
      sprite: "console-marker",
      tile: [7.5, 4.5],
      range: 1.6,
      grounded: true,
      pad: 1.3,
      puzzleId: "verdict-console",
      interactAnchor: "#sys-console-locked",
    },
    {
      // 2026-08-11: 실플레이 피드백("출구가 어딘지 안 보여서 한참 찾았어") —
      // 스프라이트가 없어 배경 그림 속 문에만 의존했다. exit-marker를 달았다.
      // Game.ts가 isDoorLocked에 따라 자동으로 흐리게/또렷하게 그려주므로
      // (잠김 alpha 0.4 → door:verdict-open 발화 후 1) 콘솔을 풀면 저절로
      // 화살표가 밝아진다 — 별도 상태 분기 없이 기존 렌더 경로 재사용.
      id: "exit-door",
      name: "판독실 — 출구",
      sprite: "exit-marker",
      tile: [0.8, 8],
      range: 1.6,
      grounded: true,
      pad: 1.2,
      interactAnchor: "#sys-door-locked",
      door: { requiresEvent: "door:verdict-open", ending: true },
    },
  ],
};
