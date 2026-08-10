/**
 * P2 double-passive — 이중 피동 사냥 (게시판 캡처 교정).
 *
 * 문법: 피동 접미사에 '-아/-어지다'를 또 붙인 이중 피동 판별.
 *   오류 세트·예외('밝혀지다') 설계는 autoplay.ts 상단 주석.
 *
 * 조작: **텍스트 교정 탭**. 게시글 카드 7장, 각 문장 안의 강조된 낱말(토큰)을
 *   탭한다. 이중 피동이면 올바른 형태로 교정 표시되고 잠긴다. 정상 표현을
 *   탭하면(오답) 흔들리기만 하고 아무 일도 일어나지 않는다 — 다시 시도 가능.
 */
import "./puzzle.css";
import type { PuzzleApi, PuzzleModule, PuzzleManifest } from "../../engine/puzzle-host/types";
import manifestJson from "./manifest.json";
import { LINES, TOTAL_ERRORS, isErroneous } from "./autoplay";

const manifest = manifestJson as PuzzleManifest;

export const doublePassive: PuzzleModule = {
  manifest,
  mount(api: PuzzleApi): () => void {
    let solved = false;
    let fixedCount = 0;
    let saidWrong = false;
    const fixed = new Set<string>();

    api.root.classList.add("dbl-root");

    const sign = document.createElement("p");
    sign.className = "dbl-sign";

    const feed = document.createElement("div");
    feed.className = "dbl-feed";

    const tokenBtns = new Map<string, HTMLButtonElement>();

    function state(): void {
      sign.textContent = solved
        ? `이중 피동 ${TOTAL_ERRORS}건을 전부 찾아 교정했다.`
        : `교정 ${fixedCount}/${TOTAL_ERRORS} — 이중 피동으로 보이는 낱말을 짚어라. 나머지는 전부 정상이다.`;
    }

    function onTokenClick(id: string, btn: HTMLButtonElement): void {
      if (solved || fixed.has(id)) return;
      const line = LINES.find((l) => l.id === id)!;
      if (isErroneous(id)) {
        fixed.add(id);
        btn.disabled = true;
        btn.classList.add("fixed");
        const strike = btn.querySelector(".dbl-token-orig")!;
        strike.textContent = line.token;
        const arrow = document.createElement("span");
        arrow.className = "dbl-token-fix";
        arrow.textContent = ` → ${line.corrected}`;
        btn.appendChild(arrow);
        fixedCount += 1;
        state();
        if (fixedCount === TOTAL_ERRORS) {
          solved = true;
          state();
          done.hidden = false;
          api.solve();
        }
      } else {
        btn.classList.remove("wrong");
        void btn.offsetWidth;
        btn.classList.add("wrong");
        api.fail(); // 힌트 단계 해금
        if (!saidWrong) {
          saidWrong = true;
          void api.say(manifest.narrative.extra!["wrong"]);
        }
      }
    }

    for (const line of LINES) {
      const card = document.createElement("p");
      card.className = "dbl-card";

      card.append(document.createTextNode(line.before));

      const tokenBtn = document.createElement("button");
      tokenBtn.type = "button";
      tokenBtn.className = "dbl-token";
      tokenBtn.dataset.testid = `dbl-token-${line.id}`;
      const orig = document.createElement("span");
      orig.className = "dbl-token-orig";
      orig.textContent = line.token;
      tokenBtn.appendChild(orig);
      tokenBtn.addEventListener("click", () => onTokenClick(line.id, tokenBtn));
      tokenBtns.set(line.id, tokenBtn);

      card.appendChild(tokenBtn);
      card.append(document.createTextNode(line.after));
      feed.appendChild(card);
    }

    const done = document.createElement("div");
    done.className = "dbl-done";
    done.dataset.testid = manifest.testIds["solveCheck"];
    done.textContent = "이중 피동 사냥 완료 — 피동 남용 사례 확보";
    done.hidden = true;

    state();
    api.root.append(sign, feed, done);

    // e2e 훅 — 화면 클릭과 동일한 토큰 탭을 직접 호출
    (window as unknown as Record<string, unknown>).__qeDoublePick = (id: string) => {
      const btn = tokenBtns.get(id);
      if (btn) onTokenClick(id, btn);
    };

    return () => {
      delete (window as unknown as Record<string, unknown>).__qeDoublePick;
    };
  },
};
