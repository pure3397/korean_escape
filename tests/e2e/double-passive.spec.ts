import { test, expect, type Page } from "@playwright/test";
import { enterVerdictRoom, openStation, dismissDialogues } from "./helpers";
import { LINES, TOTAL_ERRORS, isErroneous } from "../../src/puzzles/double-passive/autoplay";

/**
 * P2 double-passive — 이중 피동 사냥. 오류 판정은 autoplay.ts에서만 가져온다
 * (spec에 답 재기입 금지).
 */

/** 화면 클릭과 동일한 토큰 탭 — e2e 훅 */
function tap(page: Page, id: string): Promise<void> {
  return page.evaluate((v) => {
    (window as never as { __qeDoublePick: (id: string) => void }).__qeDoublePick(v);
  }, id);
}

test("게시글 7장 중 정확히 3장만 이중 피동이고, 각 오류의 교정형이 있다 — 순수 함수 검산", () => {
  expect(LINES.length).toBe(7);
  const errors = LINES.filter((l) => l.erroneous);
  expect(errors.length).toBe(3);
  expect(TOTAL_ERRORS).toBe(3);

  for (const l of errors) {
    expect(l.corrected).toBeTruthy();
    // 오류 토큰은 전부 접미사(-이-/-히-/-리-/-기-) 흔적 뒤에 '-어지다/-졌다'가 붙어 있다
    expect(l.token.endsWith("졌다")).toBe(true);
    // 교정형은 이중으로 겹친 '-어지다/-졌다'가 빠진, 더 짧은 단일 피동형이어야 한다
    expect(l.corrected!.length).toBeLessThan(l.token.length);
  }

  // 정상 4장(특히 예외 '밝혀지지')은 오류로 판정되지 않는다
  const normals = LINES.filter((l) => !l.erroneous);
  expect(normals.length).toBe(4);
  expect(normals.map((l) => l.id)).toContain("n3"); // '밝혀지지' 예외
  for (const l of normals) {
    expect(isErroneous(l.id)).toBe(false);
    expect(l.corrected).toBeUndefined();
  }

  for (const l of errors) expect(isErroneous(l.id)).toBe(true);
});

test("이중 피동 3건을 전부 교정하면 증표를 얻고 퍼즐이 닫힌다 — 정상 표현은 흔들리기만 한다", async ({
  page,
}) => {
  const isMobile = test.info().project.name === "mobile";
  await enterVerdictRoom(page);
  await openStation(page, isMobile, 5.5, 1.5, "puzzle-double");

  // 정상 표현(예외 포함)을 먼저 눌러 봐도 아무 것도 고쳐지지 않는다
  const normalIds = LINES.filter((l) => !l.erroneous).map((l) => l.id);
  for (const id of normalIds) {
    await tap(page, id);
    await expect(page.getByTestId(`dbl-token-${id}`)).toBeEnabled();
  }
  await expect(page.getByTestId("double-complete")).toBeHidden();

  for (const l of LINES.filter((l) => l.erroneous)) {
    await tap(page, l.id);
    await expect(page.getByTestId(`dbl-token-${l.id}`)).toBeDisabled();
    await expect(page.getByTestId(`dbl-token-${l.id}`)).toContainText(l.corrected!);
  }

  await expect(page.getByTestId("double-complete")).toBeVisible();
  await dismissDialogues(page); // #vr-double-clear
  await expect(page.getByTestId("puzzle-double")).toBeHidden();
  await expect(page.getByTestId("item-clue-double")).toBeVisible();
});
