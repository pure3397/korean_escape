import { test, expect, type Page } from "@playwright/test";
import { enterVerdictRoom, openStation, dismissDialogues, interact, moveTo } from "./helpers";
import { CARD_ORDER, CARDS, isCorrectVerdict, TOTAL_CARDS, FAKE_COUNT, REAL_COUNT } from "../../src/puzzles/verdict-console/autoplay";
import { PAIRS as SUFFIX_PAIRS } from "../../src/puzzles/passive-suffix/autoplay";
import { LINES as DOUBLE_LINES } from "../../src/puzzles/double-passive/autoplay";
import { PAIRS as INTENT_PAIRS } from "../../src/puzzles/passive-intent/autoplay";
import { CASES as QUOTE_CASES } from "../../src/puzzles/quote-distortion/autoplay";

/**
 * 최종 콘솔 verdict-console — 진위 판별기. 정답 여부는 autoplay.ts에서만
 * 가져온다 (spec에 답 재기입 금지).
 */

function pick(page: Page, cardId: string, guessFake: boolean): Promise<void> {
  return page.evaluate(
    ([c, f]) => {
      (window as never as { __qeVerdictPick: (c: string, f: boolean) => void }).__qeVerdictPick(
        c as string,
        f as boolean
      );
    },
    [cardId, guessFake]
  );
}

async function solveSuffix(page: Page): Promise<void> {
  await openStation(page, false, 2, 1.5, "puzzle-suffix");
  for (const { active, passive } of SUFFIX_PAIRS) {
    await page.evaluate(
      ([a, p]) => (window as never as { __qeSuffixPick: (a: string, p: string) => void }).__qeSuffixPick(a, p),
      [active, passive]
    );
  }
  await expect(page.getByTestId("suffix-complete")).toBeVisible();
  await dismissDialogues(page);
  await expect(page.getByTestId("puzzle-suffix")).toBeHidden();
}

async function solveDouble(page: Page): Promise<void> {
  await openStation(page, false, 5.5, 1.5, "puzzle-double");
  for (const l of DOUBLE_LINES.filter((l) => l.erroneous)) {
    await page.evaluate(
      (id) => (window as never as { __qeDoublePick: (id: string) => void }).__qeDoublePick(id),
      l.id
    );
  }
  await expect(page.getByTestId("double-complete")).toBeVisible();
  await dismissDialogues(page);
  await expect(page.getByTestId("puzzle-double")).toBeHidden();
}

async function solveIntent(page: Page): Promise<void> {
  await openStation(page, false, 4.3, 6.6, "puzzle-intent");
  for (const { id, tag } of INTENT_PAIRS) {
    await page.evaluate(
      ([s, t]) => (window as never as { __qeIntentPick: (s: string, t: string) => void }).__qeIntentPick(s, t),
      [id, tag]
    );
  }
  await expect(page.getByTestId("intent-complete")).toBeVisible();
  await dismissDialogues(page);
  await expect(page.getByTestId("puzzle-intent")).toBeHidden();
}

async function solveQuote(page: Page): Promise<void> {
  await openStation(page, false, 1.5, 4, "puzzle-quote");
  for (const c of QUOTE_CASES) {
    await page.evaluate(
      ([id, tag]) => (window as never as { __qeQuotePick: (id: string, tag: string) => void }).__qeQuotePick(id, tag),
      [c.id, c.tag]
    );
  }
  await expect(page.getByTestId("quote-complete")).toBeVisible();
  await dismissDialogues(page);
  await expect(page.getByTestId("puzzle-quote")).toBeHidden();
}

test("제보 6건 중 정확히 3건이 가짜이고, 각 신호(이중피동/출처은폐)가 근거를 갖는다 — 순수 함수 검산", () => {
  expect(CARDS.length).toBe(6);
  expect(TOTAL_CARDS).toBe(6);
  expect(FAKE_COUNT).toBe(3);
  expect(REAL_COUNT).toBe(3);
  expect(CARD_ORDER.length).toBe(6);

  for (const c of CARDS) {
    if (c.isFake) expect(c.reason).toBeTruthy();
    else expect(c.reason).toBeUndefined();
  }

  // 전수 대조: 카드 6 × 판정 2(진짜/가짜) = 12가지 중 참인 것은 정확히 6개(각 카드당 하나)
  let trueCount = 0;
  for (const id of CARD_ORDER) {
    for (const guess of [true, false]) {
      if (isCorrectVerdict(id, guess)) trueCount += 1;
    }
  }
  expect(trueCount).toBe(TOTAL_CARDS);
});

test("아이템 게이트 — 증표 넷을 모으기 전에는 콘솔이 반응하지 않는다", async ({ page }) => {
  await enterVerdictRoom(page);
  await moveTo(page, false, 7.5, 4.5, 0.4);
  await interact(page, false);
  const dialogue = page.getByTestId("dialogue-box");
  await expect(dialogue).toBeVisible(); // #vr-console-locked-items
  await dialogue.click();
  await expect(page.getByTestId("puzzle-verdict")).toBeHidden();
});

test("증표 넷을 모으고 여섯 제보를 전부 판별하면 door:verdict-open이 발화되어 방을 탈출한다", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await enterVerdictRoom(page);

  await solveSuffix(page);
  await solveDouble(page);
  await solveIntent(page);
  await solveQuote(page);

  for (const id of ["item-clue-suffix", "item-clue-double", "item-clue-intent", "item-clue-quote"]) {
    await expect(page.getByTestId(id)).toBeVisible();
  }

  await openStation(page, false, 7.5, 4.5, "puzzle-verdict");

  // 오답부터 하나 시도 — 흔들림만 있고 잠기지 않아야 한다
  const firstCard = CARDS[0];
  await pick(page, firstCard.id, !firstCard.isFake);
  await expect(page.getByTestId(`vc-real-${firstCard.id}`)).toBeEnabled();

  for (const c of CARDS) {
    await pick(page, c.id, c.isFake);
  }

  await expect(page.getByTestId("verdict-complete")).toBeVisible();
  await dismissDialogues(page); // #vr-console-clear
  await expect(page.getByTestId("puzzle-verdict")).toBeHidden();

  // door:verdict-open이 발화되어 출구 문이 열리고, 상호작용하면 엔딩으로 이어진다
  await moveTo(page, false, 0.8, 8, 1.2);
  await interact(page, false);
  await dismissDialogues(page); // #epilogue-open, #epilogue-notes-incomplete
  await expect(page.getByTestId("ending-screen")).toBeVisible();
});
