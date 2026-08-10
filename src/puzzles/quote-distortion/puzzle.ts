/**
 * P4 quote-distortion — 원문 대조표.
 *
 * 문법: 직접→간접 인용 변환 규칙(조사·종결어미·시간/높임/지시)과 인용 윤리.
 *   사례·태그 설계는 autoplay.ts 상단 주석.
 *
 * 조작: **카드 짝맞추기 탭**(P1·P3와 같은 규약). 왼쪽 사례 5장(원문+기사 대조)
 *   중 하나를 먼저 짚고, 오른쪽 판정 태그 5장 중 하나를 짚어 짝을 제안한다.
 *   사례와 태그가 정확히 1:1로 대응한다.
 */
import "./puzzle.css";
import type { PuzzleApi, PuzzleModule, PuzzleManifest } from "../../engine/puzzle-host/types";
import manifestJson from "./manifest.json";
import { CASE_ORDER, TAG_ORDER, caseOf, isCorrectQuoteTag, TOTAL_CASES, type QuoteTag } from "./autoplay";

const manifest = manifestJson as PuzzleManifest;

export const quoteDistortion: PuzzleModule = {
  manifest,
  mount(api: PuzzleApi): () => void {
    let solved = false;
    let solvedCount = 0;
    let selectedCase: string | null = null;
    let saidWrong = false;

    api.root.classList.add("qt-root");

    const sign = document.createElement("p");
    sign.className = "qt-sign";

    const board = document.createElement("div");
    board.className = "qt-board";

    const leftCol = document.createElement("div");
    leftCol.className = "qt-col";
    const rightCol = document.createElement("div");
    rightCol.className = "qt-col qt-col-tags";

    const caseBtns = new Map<string, HTMLButtonElement>();
    const tagBtns = new Map<string, HTMLButtonElement>();

    function setSelected(id: string | null): void {
      selectedCase = id;
      for (const [cid, btn] of caseBtns) btn.classList.toggle("selected", cid === id);
    }

    function flashWrong(...btns: HTMLButtonElement[]): void {
      for (const btn of btns) {
        btn.classList.remove("wrong");
        void btn.offsetWidth;
        btn.classList.add("wrong");
      }
    }

    function state(): void {
      sign.textContent = solved
        ? `사례 ${TOTAL_CASES}건을 전부 정확히 판정했다.`
        : `판정 ${solvedCount}/${TOTAL_CASES} — 사례를 먼저 짚고, 그 판정을 오른쪽에서 골라라.`;
    }

    function onTagClick(tag: QuoteTag, tagBtn: HTMLButtonElement): void {
      if (solved || tagBtn.disabled) return;
      if (!selectedCase) return;
      const cid = selectedCase;
      const caseBtn = caseBtns.get(cid)!;

      if (isCorrectQuoteTag(cid, tag)) {
        caseBtn.disabled = true;
        tagBtn.disabled = true;
        caseBtn.classList.add("locked");
        tagBtn.classList.add("locked");
        solvedCount += 1;
        setSelected(null);
        state();
        if (solvedCount === TOTAL_CASES) {
          solved = true;
          state();
          done.hidden = false;
          api.solve();
        }
      } else {
        flashWrong(caseBtn, tagBtn);
        setSelected(null);
        api.fail();
        if (!saidWrong) {
          saidWrong = true;
          void api.say(manifest.narrative.extra!["wrong"]);
        }
      }
    }

    for (const id of CASE_ORDER) {
      const c = caseOf(id);
      const btn = document.createElement("button");
      btn.className = "qt-card qt-case";
      btn.type = "button";
      btn.dataset.testid = `qt-case-${id}`;

      const orig = document.createElement("p");
      orig.className = "qt-case-orig";
      orig.textContent = `원문: ${c.original}`;
      const art = document.createElement("p");
      art.className = "qt-case-art";
      art.textContent = `기사: ${c.article}`;
      btn.append(orig, art);

      btn.addEventListener("click", () => {
        if (solved || btn.disabled) return;
        setSelected(selectedCase === id ? null : id);
      });
      caseBtns.set(id, btn);
      leftCol.appendChild(btn);
    }

    for (const tag of TAG_ORDER) {
      const btn = document.createElement("button");
      btn.className = "qt-card qt-tag";
      btn.type = "button";
      btn.dataset.testid = `qt-tag-${tag}`;
      btn.textContent = tag;
      btn.addEventListener("click", () => onTagClick(tag, btn));
      tagBtns.set(tag, btn);
      rightCol.appendChild(btn);
    }

    board.append(leftCol, rightCol);

    const done = document.createElement("div");
    done.className = "qt-done";
    done.dataset.testid = manifest.testIds["solveCheck"];
    done.textContent = "원문 대조표 완성 — 인용 왜곡 신호 확보";
    done.hidden = true;

    state();
    api.root.append(sign, board, done);

    // e2e 훅 — 화면 클릭과 동일한 짝 시도를 직접 호출
    (window as unknown as Record<string, unknown>).__qeQuotePick = (caseId: string, tag: string) => {
      const caseBtn = caseBtns.get(caseId);
      const tagBtn = tagBtns.get(tag);
      if (!caseBtn || !tagBtn || caseBtn.disabled) return;
      setSelected(caseId);
      onTagClick(tag as QuoteTag, tagBtn);
    };

    return () => {
      delete (window as unknown as Record<string, unknown>).__qeQuotePick;
    };
  },
};
