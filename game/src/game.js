// Wordforge rules: one game is 8 rounds. Each round shows a clue and a tray of
// word-parts (the word's own parts plus two decoys); the player forges the word
// by placing parts in order. Scoring rewards long words, first tries and streaks.
import { WORDS, allParts, bankIsSound } from './words.js';
import { mulberry32, pick, shuffle } from './rng.js';

export const ROUNDS_PER_GAME = 8;
export const DECOYS_PER_ROUND = 2;

export class WordforgeGame {
  constructor(seed) {
    if (!bankIsSound()) throw new Error('word bank is unsound');
    this.rand = mulberry32(seed);
    this.roundWords = pick(WORDS, ROUNDS_PER_GAME, this.rand);
    this.round = 0; // 0-based index into roundWords
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.correct = 0;
    this.firstTry = 0;
    this.triesThisRound = 0;
    this.roundLog = []; // {word, clue, forged, firstTry}
    this.startedAt = null;
    this.finishedAt = null;
    this.over = false;
    this.startRound();
  }

  currentWord() {
    return this.roundWords[this.round];
  }

  /** Lay out this round: shuffle the true parts with two safe decoys. */
  startRound() {
    const target = this.currentWord();
    this.triesThisRound = 0;
    this.slots = new Array(target.parts.length).fill(null); // placed tray indexes, or null
    this.tray = shuffle([...target.parts, ...this.safeDecoys(target)], this.rand);
    this.placed = []; // tray indexes in slot order
    this.resolved = false;
    this.lastFeedback = null;
    this.lastRight = null; // per-slot booleans from the latest forge, or null
  }

  /** Decoys must never let another bank word be built from the tray: a candidate
   * is safe only when no other bank word's parts are all contained in the target
   * parts plus the decoys already chosen plus this candidate. Testing against the
   * growing set (not the candidate alone) is what keeps a pair of decoys from
   * combining into a second real word, e.g. TEACH + ER spelling TEACHER. */
  safeDecoys(target) {
    const pool = allParts().filter((p) => !target.parts.includes(p));
    const shuffled = shuffle(pool, this.rand);
    const chosen = [];
    for (const cand of shuffled) {
      if (chosen.length >= DECOYS_PER_ROUND) break;
      const available = [...target.parts, ...chosen, cand];
      const dangerous = WORDS.some((w) => {
        if (w.word === target.word) return false;
        const rest = available.slice();
        return w.parts.every((p) => {
          const i = rest.indexOf(p);
          if (i === -1) return false;
          rest.splice(i, 1);
          return true;
        });
      });
      if (!dangerous) chosen.push(cand);
    }
    return chosen;
  }

  /** Place tray tile `i` into the first empty slot. Returns false if no room. */
  place(trayIndex) {
    if (this.resolved || this.placed.includes(trayIndex)) return false;
    const slot = this.slots.indexOf(null);
    if (slot === -1) return false;
    this.slots[slot] = trayIndex;
    this.placed.push(trayIndex);
    // a changed forge clears the previous verdict's colours
    this.lastRight = null;
    this.lastFeedback = null;
    return true;
  }

  /** Take a placed part back out of slot `s`. */
  unplace(slotIndex) {
    if (this.resolved) return false;
    const trayIndex = this.slots[slotIndex];
    if (trayIndex === null || trayIndex === undefined) return false;
    this.slots[slotIndex] = null;
    this.placed = this.placed.filter((t) => t !== trayIndex);
    this.lastRight = null;
    this.lastFeedback = null;
    return true;
  }

  clearSlots() {
    if (this.resolved) return;
    this.slots = new Array(this.currentWord().parts.length).fill(null);
    this.placed = [];
    this.lastRight = null;
    this.lastFeedback = null;
  }

  slotsFull() {
    return this.slots.every((s) => s !== null);
  }

  forgedWord() {
    return this.slots.map((t) => (t === null ? '' : this.tray[t])).join('');
  }

  /** How many placed parts sit in their correct slot (0..parts). */
  rightPlaceCount() {
    const target = this.currentWord();
    let n = 0;
    this.slots.forEach((t, i) => {
      if (t !== null && this.tray[t] === target.parts[i]) n++;
    });
    return n;
  }

  /** Forge the word in the slots. Returns a feedback object for the UI. */
  forge() {
    if (this.resolved || !this.slotsFull()) return null;
    const target = this.currentWord();
    this.triesThisRound++;
    const forged = this.forgedWord();
    if (forged === target.word) {
      this.resolved = true;
      this.lastRight = target.parts.map(() => true);
      const firstTry = this.triesThisRound === 1;
      const base = 100 + 25 * (target.parts.length - 2);
      const streakBonus = this.streak * 10;
      const points = base + streakBonus;
      this.score += points;
      this.streak++;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      this.correct++;
      if (firstTry) this.firstTry++;
      this.roundLog.push({ word: target.word, clue: target.clue, forged, firstTry });
      this.lastFeedback = { kind: 'good', points, base, streakBonus, firstTry };
      return this.lastFeedback;
    }
    const right = this.rightPlaceCount();
    this.streak = 0;
    this.lastRight = this.slots.map((t, i) => t !== null && this.tray[t] === target.parts[i]);
    this.lastFeedback = { kind: 'bad', right, total: target.parts.length };
    return this.lastFeedback;
  }

  /** Move on after a resolved round; returns false when the game is over. */
  nextRound() {
    if (!this.resolved) return false;
    this.round++;
    if (this.round >= ROUNDS_PER_GAME) {
      this.over = true;
      this.finishedAt = Date.now();
      return false;
    }
    this.startRound();
    return true;
  }

  elapsedMs(now = Date.now()) {
    if (this.startedAt === null) return 0;
    const end = this.finishedAt ?? now;
    return Math.max(0, end - this.startedAt);
  }

  startClock() {
    this.startedAt = Date.now();
  }
}
