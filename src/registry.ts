/**
 * 퍼즐 등록부. add-puzzle 절차(puzzle-builder)가 여기 등록한다.
 * 여기 없는 퍼즐은 로드되지 않는다 — 맵의 `puzzleId`가 만족되지 않으면
 * 그 오브젝트는 `interactAnchor` 대사만 띄운다.
 */
import type { PuzzleModule } from "./engine/puzzle-host/types";
import { passiveSuffix } from "./puzzles/passive-suffix/puzzle";
import { doublePassive } from "./puzzles/double-passive/puzzle";
import { passiveIntent } from "./puzzles/passive-intent/puzzle";
import { quoteDistortion } from "./puzzles/quote-distortion/puzzle";
import { verdictConsole } from "./puzzles/verdict-console/puzzle";

// 배열 순서 = 저널의 원리 카드 나열 순서 (docs/puzzles/room1-overview.md 순서와 맞춘다).
export const puzzles: PuzzleModule[] = [
  passiveSuffix,
  doublePassive,
  passiveIntent,
  quoteDistortion,
  verdictConsole,
];

export function findPuzzle(id: string): PuzzleModule | undefined {
  return puzzles.find((p) => p.manifest.id === id);
}
