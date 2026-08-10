/**
 * P3 passive-intent — 피동 의도 매칭.
 *
 * 문법: 피동 표현의 사용 의도 4가지(강조/책임회피/객관화/배려).
 *   도출·능동문 미끼 설계는 autoplay.ts 상단 주석.
 *
 * 조작: **카드 짝맞추기 탭**(P1과 같은 규약). 왼쪽 문장 8장(피동 4 + 능동 미끼 4)
 *   중 하나를 먼저 짚고, 오른쪽 의도 태그 4장 중 하나를 짚어 짝을 제안한다.
 *   능동 미끼는 애초에 피동이 아니므로 어느 태그를 골라도 항상 오답이다.
 */
import "./puzzle.css";
import type { PuzzleApi, PuzzleModule, PuzzleManifest } from "../../engine/puzzle-host/types";
import manifestJson from "./manifest.json";
import {
  SENTENCE_ORDER,
  TAG_ORDER,
  sentenceOf,
  isCorrectTag,
  isPassiveSentence,
  TOTAL_PAIRS,
  type IntentTag,
} from "./autoplay";

const manifest = manifestJson as PuzzleManifest;

export const passiveIntent: PuzzleModule = {
  manifest,
  mount(api: PuzzleApi): () => void {
    let solved = false;
    let solvedCount = 0;
    let selectedSentence: string | null = null;
    let saidWrongTag = false; // 정답 문장인데 태그를 잘못 고른 경우 (상수 5: 책임회피/객관화 혼동 등)
    let saidWrongDecoy = false; // 애초에 피동이 아닌 능동문 미끼를 고른 경우

    api.root.classList.add("int-root");

    const sign = document.createElement("p");
    sign.className = "int-sign";

    const board = document.createElement("div");
    board.className = "int-board";

    const leftCol = document.createElement("div");
    leftCol.className = "int-col";
    const rightCol = document.createElement("div");
    rightCol.className = "int-col int-col-tags";

    const sentenceBtns = new Map<string, HTMLButtonElement>();
    const tagBtns = new Map<string, HTMLButtonElement>();

    function setSelected(id: string | null): void {
      selectedSentence = id;
      for (const [sid, btn] of sentenceBtns) btn.classList.toggle("selected", sid === id);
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
        ? `의도 ${TOTAL_PAIRS}가지를 전부 정확히 짝지었다.`
        : `분류 ${solvedCount}/${TOTAL_PAIRS} — 문장을 먼저 짚고, 그 의도를 오른쪽에서 골라라.`;
    }

    function onTagClick(tag: IntentTag, tagBtn: HTMLButtonElement): void {
      if (solved || tagBtn.disabled) return;
      if (!selectedSentence) return;
      const sid = selectedSentence;
      const sentBtn = sentenceBtns.get(sid)!;

      if (isCorrectTag(sid, tag)) {
        sentBtn.disabled = true;
        tagBtn.disabled = true;
        sentBtn.classList.add("locked");
        tagBtn.classList.add("locked");
        solvedCount += 1;
        setSelected(null);
        state();
        if (solvedCount === TOTAL_PAIRS) {
          solved = true;
          state();
          done.hidden = false;
          api.solve();
        }
      } else {
        flashWrong(sentBtn, tagBtn);
        setSelected(null);
        api.fail();
        if (isPassiveSentence(sid)) {
          if (!saidWrongTag) {
            saidWrongTag = true;
            void api.say(manifest.narrative.extra!["wrong"]);
          }
        } else if (!saidWrongDecoy) {
          saidWrongDecoy = true;
          void api.say(manifest.narrative.extra!["wrongDecoy"]);
        }
      }
    }

    for (const id of SENTENCE_ORDER) {
      const btn = document.createElement("button");
      btn.className = "int-card int-sentence";
      btn.type = "button";
      btn.dataset.testid = `int-sentence-${id}`;
      btn.textContent = sentenceOf(id);
      btn.addEventListener("click", () => {
        if (solved || btn.disabled) return;
        setSelected(selectedSentence === id ? null : id);
      });
      sentenceBtns.set(id, btn);
      leftCol.appendChild(btn);
    }

    for (const tag of TAG_ORDER) {
      const btn = document.createElement("button");
      btn.className = "int-card int-tag";
      btn.type = "button";
      btn.dataset.testid = `int-tag-${tag}`;
      btn.textContent = tag;
      btn.addEventListener("click", () => onTagClick(tag, btn));
      tagBtns.set(tag, btn);
      rightCol.appendChild(btn);
    }

    board.append(leftCol, rightCol);

    const done = document.createElement("div");
    done.className = "int-done";
    done.dataset.testid = manifest.testIds["solveCheck"];
    done.textContent = "의도 분류표 완성 — 책임회피 판별 기준 확보";
    done.hidden = true;

    state();
    api.root.append(sign, board, done);

    // e2e 훅 — 화면 클릭과 동일한 짝 시도를 직접 호출
    (window as unknown as Record<string, unknown>).__qeIntentPick = (sentenceId: string, tag: string) => {
      const sentBtn = sentenceBtns.get(sentenceId);
      const tagBtn = tagBtns.get(tag);
      if (!sentBtn || !tagBtn || sentBtn.disabled) return;
      setSelected(sentenceId);
      onTagClick(tag as IntentTag, tagBtn);
    };

    return () => {
      delete (window as unknown as Record<string, unknown>).__qeIntentPick;
    };
  },
};
