// Wordforge UI: renders the game into the DOM, handles mouse + keyboard input,
// and stages the four deterministic screenshot states (?shot=start|play|correct|end).
import { ROUNDS_PER_GAME } from './game.js';

const $ = (id) => document.getElementById(id);

export function formatClock(ms) {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export class WordforgeUI {
  constructor(game, newGame) {
    this.game = game;
    // Factory for a fresh game (used by "play again"); defaults to reusing the
    // one game when no factory is given (screenshot states never restart).
    this.newGame = newGame ?? (() => game);
    this.clockTimer = null;
    this.shotMode = false;
    this.bindButtons();
    this.bindKeys();
  }

  bindButtons() {
    $('btn-start').addEventListener('click', () => this.startGame());
    $('btn-again').addEventListener('click', () => this.startGame());
    $('btn-clear').addEventListener('click', () => {
      this.game.clearSlots();
      this.renderRound();
    });
    $('btn-forge').addEventListener('click', () => this.tryForge());
    $('btn-next').addEventListener('click', () => this.nextRound());
  }

  bindKeys() {
    document.addEventListener('keydown', (e) => {
      if ($('screen-play').classList.contains('hidden')) {
        if (e.key === 'Enter' && !$('screen-start').classList.contains('hidden')) this.startGame();
        return;
      }
      if (e.key >= '1' && e.key <= '9') {
        const i = Number(e.key) - 1;
        if (i < this.game.tray.length) {
          this.game.place(i);
          this.renderRound();
        }
      } else if (e.key === 'Backspace') {
        // take back the last placed part
        const last = this.game.placed[this.game.placed.length - 1];
        if (last !== undefined) {
          const slot = this.game.slots.indexOf(last);
          if (slot !== -1) this.game.unplace(slot);
          this.renderRound();
        }
        e.preventDefault();
      } else if (e.key === 'Enter') {
        if (!this.game.resolved && this.game.slotsFull()) this.tryForge();
        else if (this.game.resolved) this.nextRound();
      }
    });
  }

  showScreen(name) {
    for (const s of ['start', 'play', 'end']) {
      $(`screen-${s}`).classList.toggle('hidden', s !== name);
    }
  }

  startGame() {
    this.game = this.newGame();
    this.game.startClock();
    this.showScreen('play');
    this.renderAll();
    this.startClockTick();
  }

  startClockTick() {
    this.stopClockTick();
    if (this.shotMode) return;
    this.clockTimer = setInterval(() => {
      $('clock').textContent = formatClock(this.game.elapsedMs());
    }, 500);
  }

  stopClockTick() {
    if (this.clockTimer !== null) {
      clearInterval(this.clockTimer);
      this.clockTimer = null;
    }
  }

  renderAll() {
    this.renderTopbar();
    this.renderRound();
  }

  renderTopbar() {
    $('score').textContent = String(this.game.score);
    $('round').textContent = this.game.over
      ? `${ROUNDS_PER_GAME} / ${ROUNDS_PER_GAME}`
      : `${Math.min(this.game.round + 1, ROUNDS_PER_GAME)} / ${ROUNDS_PER_GAME}`;
    $('streak').textContent = String(this.game.streak);
    if (!this.shotMode) $('clock').textContent = formatClock(this.game.elapsedMs());
  }

  renderRound() {
    const g = this.game;
    const target = g.currentWord();
    $('clue').textContent = target.clue;
    $('part-count').textContent = `${target.parts.length} parts`;
    $('round-word').textContent = `word ${g.round + 1} of ${ROUNDS_PER_GAME}`;

    // slots
    const slotsEl = $('slots');
    slotsEl.innerHTML = '';
    g.slots.forEach((trayIndex, slotIndex) => {
      const el = document.createElement('div');
      el.className = 'slot' + (trayIndex !== null ? ' filled' : '');
      // After a forge, colour each slot by whether its part sits in the right place.
      if (g.lastRight && trayIndex !== null) {
        el.classList.add(g.lastRight[slotIndex] ? 'right' : 'wrong');
      }
      el.textContent = trayIndex !== null ? g.tray[trayIndex] : `${slotIndex + 1}`;
      el.title = trayIndex !== null ? 'Click to take this part back' : 'Empty slot';
      el.addEventListener('click', () => {
        if (g.unplace(slotIndex)) this.renderRound();
      });
      slotsEl.appendChild(el);
    });

    // built word readout
    const built = $('built');
    const shown = g.slots.map((t) => (t === null ? '·' : g.tray[t])).join(' + ');
    built.innerHTML = '';
    shown.split(' + ').forEach((part, i) => {
      if (i > 0) {
        const sep = document.createElement('span');
        sep.className = 'sep';
        sep.textContent = ' + ';
        built.appendChild(sep);
      }
      const span = document.createElement('span');
      span.textContent = part;
      built.appendChild(span);
    });

    // tray
    const trayEl = $('tray');
    trayEl.innerHTML = '';
    g.tray.forEach((part, i) => {
      const btn = document.createElement('button');
      btn.className = 'tile' + (g.placed.includes(i) ? ' used' : '');
      btn.disabled = g.placed.includes(i) || g.resolved;
      const label = document.createElement('span');
      label.textContent = part;
      const key = document.createElement('span');
      key.className = 'key';
      key.textContent = `key ${i + 1}`;
      btn.appendChild(label);
      btn.appendChild(key);
      btn.addEventListener('click', () => {
        if (g.place(i)) this.renderRound();
      });
      trayEl.appendChild(btn);
    });

    // feedback + actions
    this.renderFeedback();
    $('btn-forge').disabled = !g.slotsFull() || g.resolved;
    $('btn-clear').disabled = g.resolved || g.placed.length === 0;
    $('btn-next').classList.toggle('hidden', !g.resolved);
    $('btn-next').textContent = g.round === ROUNDS_PER_GAME - 1 ? 'SEE RESULTS 🏆' : 'NEXT WORD ▶';
    $('btn-forge').classList.toggle('hidden', g.resolved);
    this.renderTopbar();
  }

  renderFeedback() {
    const fb = $('feedback');
    const g = this.game;
    fb.className = 'feedback';
    if (!g.lastFeedback) {
      fb.textContent = 'Forge the word, then press FORGE IT.';
      fb.classList.add('info');
      return;
    }
    if (g.lastFeedback.kind === 'good') {
      const f = g.lastFeedback;
      fb.textContent = `✓ ${g.currentWord().word} — forged! +${f.points} points` +
        (f.streakBonus > 0 ? ` (base ${f.base} + streak ${f.streakBonus})` : ` (base ${f.base})`) +
        (f.firstTry ? ' · first try!' : '');
      fb.classList.add('good');
    } else {
      const f = g.lastFeedback;
      fb.textContent = `✗ Not that word — ${f.right} of ${f.total} parts sit in the right place. Keep the good ones, swap the rest.`;
      fb.classList.add('bad');
    }
  }

  tryForge() {
    const result = this.game.forge();
    if (!result) return;
    this.renderRound();
  }

  nextRound() {
    if (this.game.nextRound()) {
      this.renderAll();
    } else {
      this.showEnd();
    }
  }

  showEnd() {
    this.stopClockTick();
    const g = this.game;
    this.showScreen('end');
    $('end-correct').textContent = String(g.correct);
    $('end-score').textContent = String(g.score);
    $('end-words').textContent = `${g.correct} / ${ROUNDS_PER_GAME}`;
    $('end-streak').textContent = String(g.bestStreak);
    $('end-time').textContent = formatClock(g.elapsedMs());
    $('end-first').textContent = String(g.firstTry);
    $('score').textContent = String(g.score);
    $('round').textContent = `${ROUNDS_PER_GAME} / ${ROUNDS_PER_GAME}`;
    $('streak').textContent = String(g.bestStreak);
    const list = $('end-list');
    list.innerHTML = '';
    g.roundLog.forEach((entry) => {
      const div = document.createElement('div');
      const mark = document.createElement('span');
      mark.className = 'ok';
      mark.textContent = '✓ ';
      const text = document.createElement('span');
      text.textContent = `${entry.word} — ${entry.clue}${entry.firstTry ? ' (first try)' : ''}`;
      div.appendChild(mark);
      div.appendChild(text);
      list.appendChild(div);
    });
  }

  // ---- deterministic screenshot states -------------------------------------
  // Called by main.js when the URL carries ?shot=…. No randomness beyond the
  // game's fixed seed, so every screenshot is a real render of a fixed state.
  setupShot(shot) {
    this.shotMode = true;
    const g = this.game;
    if (shot === 'start') {
      this.showScreen('start');
      $('clock').textContent = '0:00';
      return;
    }
    if (shot === 'play' || shot === 'correct') {
      // third round of the fixed-seed game, with a believable score behind it
      g.round = 2;
      g.score = 260;
      g.streak = 2;
      g.bestStreak = 2;
      g.correct = 2;
      g.startRound();
      const target = g.currentWord();
      const placeCorrect = (partIndex) => {
        const trayIndex = g.tray.indexOf(target.parts[partIndex]);
        if (trayIndex !== -1) g.place(trayIndex);
      };
      if (shot === 'play') {
        placeCorrect(0);
        placeCorrect(1);
        g.lastFeedback = null;
      } else {
        target.parts.forEach((_, i) => placeCorrect(i));
        g.forge();
      }
      this.showScreen('play');
      $('clock').textContent = '1:24';
      this.renderAll();
      $('clock').textContent = '1:24';
      return;
    }
    if (shot === 'end') {
      g.over = true;
      g.score = 940;
      g.correct = 7;
      g.bestStreak = 4;
      g.firstTry = 5;
      g.roundLog = g.roundWords.slice(0, 7).map((w, i) => ({
        word: w.word,
        clue: w.clue,
        forged: w.word,
        firstTry: i !== 3 && i !== 5,
      }));
      g.startedAt = Date.now() - 272000; // 4:32 of play
      g.finishedAt = Date.now();
      this.showEnd();
      $('clock').textContent = '4:32';
      return;
    }
    this.showScreen('start');
  }
}
