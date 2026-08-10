import { test, expect, type Page } from "@playwright/test";
import { enterVerdictRoom, openStation, dismissDialogues } from "./helpers";
import { CASES, CASE_ORDER, TAG_ORDER, isCorrectQuoteTag, TOTAL_CASES } from "../../src/puzzles/quote-distortion/autoplay";

/**
 * P4 quote-distortion — 원문 대조표. 정답 태그는 autoplay.ts에서만 가져온다
 * (spec에 답 재기입 금지).
 */

function pick(page: Page, caseId: string, tag: string): Promise<void> {
  return page.evaluate(
    ([c, t]) => {
      (window as never as { __qeQuotePick: (c: string, t: string) => void }).__qeQuotePick(c, t);
    },
    [caseId, tag]
  );
}

test("사례 5장과 태그 5개가 정확히 1:1 대응한다 — 순수 함수 검산", () => {
  expect(CASES.length).toBe(5);
  expect(TOTAL_CASES).toBe(5);
  expect(new Set(CASES.map((c) => c.tag)).size).toBe(5); // 태그 중복 없음(정확히 5종)
  expect(CASE_ORDER.length).toBe(5);
  expect(TAG_ORDER.length).toBe(5);

  // 전수 대조: 사례 5 × 태그 5 = 25가지 조합 중 참인 것은 정확히 5개(대각선)뿐
  let trueCount = 0;
  for (const id of CASE_ORDER) {
    for (const tag of TAG_ORDER) {
      if (isCorrectQuoteTag(id, tag)) trueCount += 1;
    }
  }
  expect(trueCount).toBe(TOTAL_CASES);

  // '정상' 사례를 제외한 나머지 4건은 원문과 기사 텍스트가 실제로 다르다(어딘가 바뀜)
  for (const c of CASES) {
    if (c.tag === "정상") continue;
    expect(c.article).not.toBe(c.original);
  }
});

test("다섯 판정을 전부 맞히면 증표를 얻고 퍼즐이 닫힌다", async ({ page }) => {
  const isMobile = test.info().project.name === "mobile";
  await enterVerdictRoom(page);
  await openStation(page, isMobile, 10, 10, "puzzle-quote");

  // 엉뚱한 짝부터 하나 시도 — 오답 흔들림만 있고 잠기지 않아야 한다
  const wrongTag = TAG_ORDER.find((t) => !isCorrectQuoteTag(CASES[0].id, t))!;
  await pick(page, CASES[0].id, wrongTag);
  await expect(page.getByTestId(`qt-case-${CASES[0].id}`)).toBeEnabled();

  for (const c of CASES) {
    await pick(page, c.id, c.tag);
  }

  await expect(page.getByTestId("quote-complete")).toBeVisible();
  await dismissDialogues(page); // #vr-quote-clear
  await expect(page.getByTestId("puzzle-quote")).toBeHidden();
  await expect(page.getByTestId("item-clue-quote")).toBeVisible();
});
