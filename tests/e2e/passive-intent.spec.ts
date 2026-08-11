import { test, expect, type Page } from "@playwright/test";
import { enterVerdictRoom, openStation, dismissDialogues } from "./helpers";
import {
  PAIRS,
  DECOYS,
  SENTENCE_ORDER,
  TAG_ORDER,
  isCorrectTag,
  TOTAL_PAIRS,
} from "../../src/puzzles/passive-intent/autoplay";

/**
 * P3 passive-intent — 피동 의도 매칭. 정답 쌍은 autoplay.ts에서만 가져온다
 * (spec에 답 재기입 금지).
 */

function pick(page: Page, sentenceId: string, tag: string): Promise<void> {
  return page.evaluate(
    ([s, t]) => {
      (window as never as { __qeIntentPick: (s: string, t: string) => void }).__qeIntentPick(s, t);
    },
    [sentenceId, tag]
  );
}

test("정답 4쌍은 서로 유일하게 대응하고, 능동문 미끼 4개는 어느 태그와도 안 맞는다 — 순수 함수 검산", () => {
  expect(PAIRS.length).toBe(4);
  expect(TOTAL_PAIRS).toBe(4);
  expect(new Set(PAIRS.map((p) => p.tag)).size).toBe(4); // 네 의도가 서로 다름(중복 없음)

  expect(SENTENCE_ORDER.length).toBe(PAIRS.length + DECOYS.length);
  expect(TAG_ORDER.length).toBe(4);

  // 전수 대조: 문장 8개 × 태그 4개 = 32가지 조합 중 참인 것은 정확히 4개(대각선)뿐
  let trueCount = 0;
  for (const id of SENTENCE_ORDER) {
    for (const tag of TAG_ORDER) {
      if (isCorrectTag(id, tag)) trueCount += 1;
    }
  }
  expect(trueCount).toBe(PAIRS.length);

  // 능동문 미끼는 어느 태그와 짝지어도 항상 거짓
  for (const { id } of DECOYS) {
    for (const tag of TAG_ORDER) {
      expect(isCorrectTag(id, tag)).toBe(false);
    }
  }
});

test("네 가지 의도를 전부 맞히면 증표를 얻고 퍼즐이 닫힌다", async ({ page }) => {
  const isMobile = test.info().project.name === "mobile";
  await enterVerdictRoom(page);
  await openStation(page, isMobile, 1.5, 6.5, "puzzle-intent");

  // 능동문 미끼부터 하나 시도 — 오답 흔들림만 있고 잠기지 않아야 한다
  await pick(page, DECOYS[0].id, PAIRS[0].tag);
  await expect(page.getByTestId(`int-sentence-${DECOYS[0].id}`)).toBeEnabled();

  for (const { id, tag } of PAIRS) {
    await pick(page, id, tag);
  }

  await expect(page.getByTestId("intent-complete")).toBeVisible();
  await dismissDialogues(page); // #vr-intent-clear
  await expect(page.getByTestId("puzzle-intent")).toBeHidden();
  await expect(page.getByTestId("item-clue-intent")).toBeVisible();
});
