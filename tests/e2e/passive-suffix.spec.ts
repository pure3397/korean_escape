import { test, expect, type Page } from "@playwright/test";
import { enterVerdictRoom, openStation, dismissDialogues } from "./helpers";
import { PAIRS, DECOYS, CANDIDATE_ORDER, isCorrectPair, TOTAL_PAIRS } from "../../src/puzzles/passive-suffix/autoplay";

/**
 * P1 passive-suffix — 접미사 짝맞추기. 정답 쌍은 autoplay.ts에서만 가져온다
 * (spec에 답 재기입 금지).
 */

/** 화면 클릭과 동일한 짝 시도 — e2e 훅 */
function pick(page: Page, active: string, candidate: string): Promise<void> {
  return page.evaluate(
    ([a, c]) => {
      (window as never as { __qeSuffixPick: (a: string, c: string) => void }).__qeSuffixPick(a, c);
    },
    [active, candidate]
  );
}

test("정답 8쌍은 서로 유일하게 대응하고, 함정 4장은 어느 능동사와도 안 맞는다 — 순수 함수 검산", () => {
  expect(PAIRS.length).toBe(8);
  expect(TOTAL_PAIRS).toBe(8);

  // 후보 열(정답 8 + 함정 4)이 실제로 12장이고, 정답 피동사를 전부 포함한다
  expect(CANDIDATE_ORDER.length).toBe(PAIRS.length + DECOYS.length);
  for (const { passive } of PAIRS) expect(CANDIDATE_ORDER).toContain(passive);
  for (const d of DECOYS) expect(CANDIDATE_ORDER).toContain(d);

  // 전수 대조: 능동사 8개 × 후보 12개 = 96가지 조합 중, 참인 것은 정확히 8개(대각선)뿐
  let trueCount = 0;
  for (const { active } of PAIRS) {
    for (const candidate of CANDIDATE_ORDER) {
      if (isCorrectPair(active, candidate)) trueCount += 1;
    }
  }
  expect(trueCount).toBe(PAIRS.length);

  // 함정은 어느 능동사와 짝지어도 항상 거짓
  for (const decoy of DECOYS) {
    for (const { active } of PAIRS) {
      expect(isCorrectPair(active, decoy)).toBe(false);
    }
  }

  // 정답 짝 자체가 서로 다른 문자열(자기 자신과의 우연 일치 없음)
  const passives = new Set(PAIRS.map((p) => p.passive));
  expect(passives.size).toBe(PAIRS.length);
});

test("여덟 쌍을 전부 맞히면 증표를 얻고 퍼즐이 닫힌다", async ({ page }) => {
  const isMobile = test.info().project.name === "mobile";
  await enterVerdictRoom(page);
  await openStation(page, isMobile, 2, 1.5, "puzzle-suffix");

  // 함정부터 하나 시도 — 오답 흔들림만 있고 잠기지 않아야 한다
  await pick(page, PAIRS[0].active, DECOYS[0]);
  await expect(page.getByTestId(`suf-active-${PAIRS[0].active}`)).toBeEnabled();

  for (const { active, passive } of PAIRS) {
    await pick(page, active, passive);
  }

  await expect(page.getByTestId("suffix-complete")).toBeVisible();
  await dismissDialogues(page); // #vr-suffix-clear
  await expect(page.getByTestId("puzzle-suffix")).toBeHidden();
  await expect(page.getByTestId("item-clue-suffix")).toBeVisible();
});
