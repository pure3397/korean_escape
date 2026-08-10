/**
 * P1 passive-suffix — 피동 접미사 짝맞추기.
 *
 * 문법: 능동사 어간 + 피동 접미사(-이-/-히-/-리-/-기-)의 관용적 결합.
 *   도출·오답 함정 설계는 autoplay.ts 상단 주석.
 *
 * 조작: **카드 짝맞추기 탭**(좌: 능동사 8장, 우: 후보 12장 — 정답 8 + 함정 4).
 *   능동사 카드를 먼저 탭해 선택하고, 우측 후보 카드를 탭해 짝을 제안한다.
 *   정답이면 두 카드가 잠기고, 오답이면 붉게 흔들리고 다시 시도할 수 있다.
 *   함정 카드는 어느 능동사와 짝지어도 항상 오답이다(짝이 존재하지 않음).
 */
import "./puzzle.css";
import type { PuzzleApi, PuzzleModule, PuzzleManifest } from "../../engine/puzzle-host/types";
import manifestJson from "./manifest.json";
import { PAIRS, CANDIDATE_ORDER, isCorrectPair, TOTAL_PAIRS } from "./autoplay";

const manifest = manifestJson as PuzzleManifest;

export const passiveSuffix: PuzzleModule = {
  manifest,
  mount(api: PuzzleApi): () => void {
    let solved = false;
    let solvedCount = 0;
    let selectedActive: string | null = null;
    let saidWrong = false;

    api.root.classList.add("suf-root");

    const sign = document.createElement("p");
    sign.className = "suf-sign";
    sign.textContent = "능동사를 먼저 짚고, 그 피동사를 오른쪽에서 골라라.";

    const board = document.createElement("div");
    board.className = "suf-board";

    const leftCol = document.createElement("div");
    leftCol.className = "suf-col";
    const rightCol = document.createElement("div");
    rightCol.className = "suf-col";

    const activeBtns = new Map<string, HTMLButtonElement>();
    const candidateBtns = new Map<string, HTMLButtonElement>();
    const solvedActives = new Set<string>();

    function setSelected(active: string | null): void {
      selectedActive = active;
      for (const [word, btn] of activeBtns) {
        btn.classList.toggle("selected", word === active);
      }
    }

    function flashWrong(...btns: HTMLButtonElement[]): void {
      for (const btn of btns) {
        btn.classList.remove("wrong");
        void btn.offsetWidth; // 애니메이션 재시작
        btn.classList.add("wrong");
      }
    }

    function state(): void {
      sign.textContent = solved
        ? `짝 ${TOTAL_PAIRS}쌍을 전부 맞혔다 — 함정에 속지 않았다.`
        : `짝맞추기 ${solvedCount}/${TOTAL_PAIRS} — 능동사를 먼저 짚고, 그 피동사를 오른쪽에서 골라라.`;
    }

    function onCandidateClick(candidate: string, candBtn: HTMLButtonElement): void {
      if (solved || candidateBtns.get(candidate)?.disabled) return;
      if (!selectedActive) return; // 능동사부터 골라야 한다
      const active = selectedActive;
      const activeBtn = activeBtns.get(active)!;

      if (isCorrectPair(active, candidate)) {
        activeBtn.disabled = true;
        candBtn.disabled = true;
        activeBtn.classList.add("locked");
        candBtn.classList.add("locked");
        solvedActives.add(active);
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
        flashWrong(activeBtn, candBtn);
        setSelected(null);
        api.fail(); // 힌트 단계 해금
        if (!saidWrong) {
          saidWrong = true;
          void api.say(manifest.narrative.extra!["wrong"]);
        }
      }
    }

    for (const { active } of PAIRS) {
      const btn = document.createElement("button");
      btn.className = "suf-card suf-active";
      btn.type = "button";
      btn.dataset.testid = `suf-active-${active}`;
      btn.textContent = active;
      btn.addEventListener("click", () => {
        if (solved || btn.disabled) return;
        setSelected(selectedActive === active ? null : active);
      });
      activeBtns.set(active, btn);
      leftCol.appendChild(btn);
    }

    for (const candidate of CANDIDATE_ORDER) {
      const btn = document.createElement("button");
      btn.className = "suf-card suf-candidate";
      btn.type = "button";
      btn.dataset.testid = `suf-candidate-${candidate}`;
      btn.textContent = candidate;
      btn.addEventListener("click", () => onCandidateClick(candidate, btn));
      candidateBtns.set(candidate, btn);
      rightCol.appendChild(btn);
    }

    board.append(leftCol, rightCol);

    const done = document.createElement("div");
    done.className = "suf-done";
    done.dataset.testid = manifest.testIds["solveCheck"];
    done.textContent = "접미사 대조표 완성 — 이중 피동 판별법 확보";
    done.hidden = true;

    state();
    api.root.append(sign, board, done);

    // e2e 훅 — 화면 클릭과 동일한 짝 시도를 직접 호출 (unlockCodeGate류와 같은 규약)
    (window as unknown as Record<string, unknown>).__qeSuffixPick = (active: string, candidate: string) => {
      const activeBtn = activeBtns.get(active);
      const candBtn = candidateBtns.get(candidate);
      if (!activeBtn || !candBtn || activeBtn.disabled) return;
      setSelected(active);
      onCandidateClick(candidate, candBtn);
    };

    return () => {
      delete (window as unknown as Record<string, unknown>).__qeSuffixPick;
    };
  },
};
