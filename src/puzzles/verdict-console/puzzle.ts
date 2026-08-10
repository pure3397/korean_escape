/**
 * 최종 콘솔 verdict-console — 진위 판별기.
 *
 * 문법: 이 방 4개 퍼즐에서 배운 신호(이중피동·출처은폐)를 종합해 실제 제보를
 *   진짜/가짜로 분류한다. 판정 규칙·함정 설계는 autoplay.ts 상단 주석.
 *
 * 조작: **카드 분류 탭**. 제보 카드 6장, 각 카드에 [진짜]/[가짜] 버튼.
 *   정답이면 카드가 잠기고, 오답이면 흔들리기만 하고 다시 시도할 수 있다.
 *   6장을 전부 맞히면 door:verdict-open이 발화되어 방의 출구가 열린다.
 */
import "./puzzle.css";
import type { PuzzleApi, PuzzleModule, PuzzleManifest } from "../../engine/puzzle-host/types";
import manifestJson from "./manifest.json";
import { CARD_ORDER, CARDS, isCorrectVerdict, TOTAL_CARDS } from "./autoplay";

const manifest = manifestJson as PuzzleManifest;

export const verdictConsole: PuzzleModule = {
  manifest,
  mount(api: PuzzleApi): () => void {
    let solved = false;
    let solvedCount = 0;
    let saidWrong = false;

    api.root.classList.add("vc-root");

    const sign = document.createElement("p");
    sign.className = "vc-sign";

    const feed = document.createElement("div");
    feed.className = "vc-feed";

    const cardEls = new Map<string, { root: HTMLElement; real: HTMLButtonElement; fake: HTMLButtonElement }>();

    function state(): void {
      sign.textContent = solved
        ? `제보 ${TOTAL_CARDS}건을 전부 정확히 판별했다.`
        : `판별 ${solvedCount}/${TOTAL_CARDS} — 이중 피동이 있는가, 출처가 감춰졌는가. 둘 다 없으면 진짜다.`;
    }

    function onVerdict(cardId: string, guessFake: boolean): void {
      const entry = cardEls.get(cardId)!;
      if (solved || entry.real.disabled) return;
      const btn = guessFake ? entry.fake : entry.real;

      if (isCorrectVerdict(cardId, guessFake)) {
        entry.real.disabled = true;
        entry.fake.disabled = true;
        entry.root.classList.add("locked");
        btn.classList.add("chosen");
        solvedCount += 1;
        state();
        if (solvedCount === TOTAL_CARDS) {
          solved = true;
          state();
          done.hidden = false;
          api.solve();
        }
      } else {
        btn.classList.remove("wrong");
        void btn.offsetWidth;
        btn.classList.add("wrong");
        api.fail();
        if (!saidWrong) {
          saidWrong = true;
          void api.say(manifest.narrative.extra!["wrong"]);
        }
      }
    }

    for (const id of CARD_ORDER) {
      const card = CARDS.find((c) => c.id === id)!;
      const root = document.createElement("div");
      root.className = "vc-card";
      root.dataset.testid = `vc-card-${id}`;

      const text = document.createElement("p");
      text.className = "vc-text";
      text.textContent = card.text;

      const actions = document.createElement("div");
      actions.className = "vc-actions";
      const realBtn = document.createElement("button");
      realBtn.type = "button";
      realBtn.className = "vc-btn vc-btn-real";
      realBtn.dataset.testid = `vc-real-${id}`;
      realBtn.textContent = "진짜";
      realBtn.addEventListener("click", () => onVerdict(id, false));
      const fakeBtn = document.createElement("button");
      fakeBtn.type = "button";
      fakeBtn.className = "vc-btn vc-btn-fake";
      fakeBtn.dataset.testid = `vc-fake-${id}`;
      fakeBtn.textContent = "가짜";
      fakeBtn.addEventListener("click", () => onVerdict(id, true));
      actions.append(realBtn, fakeBtn);

      root.append(text, actions);
      feed.appendChild(root);
      cardEls.set(id, { root, real: realBtn, fake: fakeBtn });
    }

    const done = document.createElement("div");
    done.className = "vc-done";
    done.dataset.testid = manifest.testIds["solveCheck"];
    done.textContent = "진위 판별 완료 — 판독실 봉쇄가 해제된다.";
    done.hidden = true;

    state();
    api.root.append(sign, feed, done);

    // e2e 훅 — 화면 클릭과 동일한 판정을 직접 호출
    (window as unknown as Record<string, unknown>).__qeVerdictPick = (cardId: string, guessFake: boolean) => {
      onVerdict(cardId, guessFake);
    };

    return () => {
      delete (window as unknown as Record<string, unknown>).__qeVerdictPick;
    };
  },
};
