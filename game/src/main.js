// Wordforge boot: build a game from a seed, wire the UI, and stage screenshot
// states. The seed comes from ?seed= (default: a fresh random one); the shot
// comes from ?shot=start|play|correct|end (default: none — the start screen).
// Screenshots are real renders: the game raises window.__shotReady once the
// staged state has been painted.
import { WordforgeGame } from './game.js';
import { WordforgeUI } from './ui.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : (Date.now() % 2147483647);
const shot = params.get('shot');

const game = new WordforgeGame(seed);
const ui = new WordforgeUI(game, () => new WordforgeGame((Math.random() * 2147483647) | 0));

if (shot) {
  ui.setupShot(shot);
} else {
  ui.showScreen('start');
  ui.renderTopbar();
}

// Signal the screenshot driver (and any test) that the page is settled.
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
});
