/**
 * passive-intent 정답 상수 — e2e spec은 여기서만 답을 가져온다 (spec에 답 재기입 금지).
 *
 * 문법 ([9국04-05] 피동 표현의 사용 의도와 효과):
 *   강조 / 책임회피 / 객관화 / 배려 — 교과서 "탐구 3"·"정리 콕" 예문 그대로 검증됨
 *   (천재교육 계열 중2-1 국어 3단원, 사용자 제공 PDF 대조 2026-08-11).
 *
 * 오답 상수 반영:
 *   - 상수 5(의도 4가지 혼동, 특히 책임회피 vs 객관화): 정답 4쌍이 이 네 범주를
 *     정확히 하나씩 대표한다.
 *   - 능동문 미끼(room1-overview.md 설계): 대응하는 능동 표현 4개를 함께 두어
 *     "이건 애초에 피동이 아니다"를 가려내게 한다 — 능동문은 어느 태그와도 짝이
 *     없어(맵에 없음) 항상 오답으로 결정적으로 판정된다.
 */

export type IntentTag = "강조" | "책임회피" | "객관화" | "배려";

export interface IntentPair {
  id: string;
  sentence: string;
  tag: IntentTag;
}

/** 정답 4쌍 — 교과서 탐구3·정리 콕 예문 */
export const PAIRS: readonly IntentPair[] = [
  { id: "s1", sentence: "찹쌀떡이 다 팔렸어.", tag: "강조" },
  { id: "s2", sentence: "화분이 깨졌어요.", tag: "책임회피" },
  { id: "s3", sentence: "정부의 신속한 조치가 요구됩니다.", tag: "객관화" },
  { id: "s4", sentence: "식탁이 덜 닦였어요.", tag: "배려" },
] as const;

/** 능동문 미끼 4개 — 위 정답 4쌍과 각각 짝을 이루는 능동 표현. 피동이 아니므로
 *  어느 태그와도 짝이 없다(항상 오답). */
export const DECOYS: readonly { id: string; sentence: string }[] = [
  { id: "d1", sentence: "이서가 찹쌀떡을 다 팔았어." },
  { id: "d2", sentence: "제가 화분을 깼어요." },
  { id: "d3", sentence: "저는 정부의 신속한 조치를 요구합니다." },
  { id: "d4", sentence: "제가 식탁을 덜 닦았어요." },
] as const;

/** 왼쪽 열 표시 순서 — 정답과 미끼를 섞은 고정 배열(런타임 셔플 금지). */
export const SENTENCE_ORDER: readonly string[] = ["d2", "s1", "d4", "s3", "d1", "s2", "d3", "s4"] as const;

/** 오른쪽 열(태그) 표시 순서 */
export const TAG_ORDER: readonly IntentTag[] = ["책임회피", "배려", "강조", "객관화"] as const;

const ID_TO_TAG = new Map(PAIRS.map((p) => [p.id, p.tag]));
const ID_TO_SENTENCE = new Map<string, string>([
  ...PAIRS.map((p) => [p.id, p.sentence] as const),
  ...DECOYS.map((d) => [d.id, d.sentence] as const),
]);

export function sentenceOf(id: string): string {
  const s = ID_TO_SENTENCE.get(id);
  if (!s) throw new Error(`알 수 없는 문장 id: ${id}`);
  return s;
}

/** 결정적 판정 — 미끼(id가 PAIRS에 없음)는 항상 false */
export function isCorrectTag(sentenceId: string, tag: IntentTag): boolean {
  return ID_TO_TAG.get(sentenceId) === tag;
}

/** 이 문장이 애초에 피동 표현인가(=PAIRS 소속) — 오답 피드백을 두 갈래로 나누는 데 쓴다 */
export function isPassiveSentence(sentenceId: string): boolean {
  return ID_TO_TAG.has(sentenceId);
}

export const TOTAL_PAIRS = PAIRS.length;
