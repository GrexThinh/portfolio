// The stacking deck's scroll loop (ShWork): each card gets --k (how many cards are on top of it) and the
// text of a card that the next one has reached is faded out (.is-cov).

import { onTick } from "../kit/motion";

export const DECK_TOP = 72;
export const DECK_STEP = 14;

const COVERABLE = ".shwk-meta,.shwk-name,.shwk-line,.shwk-role,.shwk-stack,.shwk-btn,.shwk-kind";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function runWorkDeck(deck: HTMLElement): () => void {
  const items = Array.from(deck.children) as HTMLElement[];
  const parts = items.map((li) => Array.from(li.querySelectorAll<HTMLElement>(COVERABLE)));
  const set = items.map(() => -1);
  let visible = true;
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
    },
    { rootMargin: "20% 0px 20% 0px" },
  );
  io.observe(deck);

  const stop = onTick(() => {
    if (!visible) return;
    // read everything first, then write
    const boxes = items.map((li) => li.getBoundingClientRect());
    const bottoms = parts.map((list) => list.map((el) => el.getBoundingClientRect().bottom));
    let sum = 0;
    for (let i = items.length - 1; i >= 0; i--) {
      const k = Math.round(sum * 1000) / 1000;
      if (k !== set[i]) {
        set[i] = k;
        items[i].style.setProperty("--k", String(k));
        items[i].classList.toggle("is-under", k > 0.985);
      }
      sum += clamp01(1 - (boxes[i].top - (DECK_TOP + i * DECK_STEP)) / Math.max(1, boxes[i].height * 0.92));
    }
    for (let i = 0; i < items.length - 1; i++) {
      const nextTop = boxes[i + 1].top;
      parts[i].forEach((el, j) => {
        const covered = nextTop < bottoms[i][j] - 1;
        if (el.classList.contains("is-cov") !== covered) el.classList.toggle("is-cov", covered);
      });
    }
  });

  return () => {
    stop();
    io.disconnect();
    items.forEach((li) => {
      li.style.removeProperty("--k");
      li.classList.remove("is-under");
      li.querySelectorAll(".is-cov").forEach((el) => el.classList.remove("is-cov"));
    });
  };
}
