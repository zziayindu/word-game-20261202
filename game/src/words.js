// Wordforge word bank: every entry is one real English word, split into the exact
// parts the player must forge, with the clue (definition) the round shows.
// Rule of the bank: parts joined in order spell the word, with no spelling changes,
// so a player who knows the parts can always rebuild the word.
export const WORDS = [
  { word: 'UNBREAKABLE', parts: ['UN', 'BREAK', 'ABLE'], clue: 'impossible to break' },
  { word: 'MISUNDERSTAND', parts: ['MIS', 'UNDER', 'STAND'], clue: 'to get the meaning wrong' },
  { word: 'UNDERSTAND', parts: ['UNDER', 'STAND'], clue: 'to grasp what something means' },
  { word: 'OVERCOME', parts: ['OVER', 'COME'], clue: 'to defeat or get past a problem' },
  { word: 'KINDNESS', parts: ['KIND', 'NESS'], clue: 'the quality of being kind' },
  { word: 'CAREFUL', parts: ['CARE', 'FUL'], clue: 'full of care and attention' },
  { word: 'HOPELESS', parts: ['HOPE', 'LESS'], clue: 'without any hope' },
  { word: 'PREVIEW', parts: ['PRE', 'VIEW'], clue: 'a look before the main event' },
  { word: 'MISTAKE', parts: ['MIS', 'TAKE'], clue: 'a wrong move or error' },
  { word: 'DISAGREE', parts: ['DIS', 'AGREE'], clue: 'to hold a different view' },
  { word: 'FRIENDLY', parts: ['FRIEND', 'LY'], clue: 'in the manner of a friend' },
  { word: 'POWERFUL', parts: ['POWER', 'FUL'], clue: 'full of power' },
  { word: 'DARKNESS', parts: ['DARK', 'NESS'], clue: 'the state of being dark' },
  { word: 'WORKER', parts: ['WORK', 'ER'], clue: 'one who works' },
  { word: 'TEACHER', parts: ['TEACH', 'ER'], clue: 'one who teaches' },
  { word: 'PLAYER', parts: ['PLAY', 'ER'], clue: 'one who plays a game' },
  { word: 'READER', parts: ['READ', 'ER'], clue: 'one who reads' },
  { word: 'SUPERHERO', parts: ['SUPER', 'HERO'], clue: 'a hero with special powers' },
  { word: 'NONSTOP', parts: ['NON', 'STOP'], clue: 'without stopping' },
  { word: 'REBUILD', parts: ['RE', 'BUILD'], clue: 'to build it again' },
  { word: 'REPLAY', parts: ['RE', 'PLAY'], clue: 'to play it again' },
  { word: 'UNHAPPY', parts: ['UN', 'HAPPY'], clue: 'not happy at all' },
  { word: 'OVERSLEEP', parts: ['OVER', 'SLEEP'], clue: 'to sleep too long' },
  { word: 'UNDERGROUND', parts: ['UNDER', 'GROUND'], clue: 'beneath the surface of the earth' },
  { word: 'OUTSIDE', parts: ['OUT', 'SIDE'], clue: 'the outer side of something' },
  { word: 'SOMETHING', parts: ['SOME', 'THING'], clue: 'an unnamed object' },
  { word: 'EVERYTHING', parts: ['EVERY', 'THING'], clue: 'all things' },
  { word: 'SUNSHINE', parts: ['SUN', 'SHINE'], clue: 'light from the sun' },
  { word: 'RAINBOW', parts: ['RAIN', 'BOW'], clue: 'a coloured arc after the rain' },
  { word: 'MOONLIGHT', parts: ['MOON', 'LIGHT'], clue: 'light from the moon' },
  { word: 'STARFISH', parts: ['STAR', 'FISH'], clue: 'a star-shaped sea animal' },
  { word: 'BUTTERFLY', parts: ['BUTTER', 'FLY'], clue: 'a winged insect with bright wings' },
  { word: 'WATERFALL', parts: ['WATER', 'FALL'], clue: 'water falling off a cliff' },
  { word: 'FIREFLY', parts: ['FIRE', 'FLY'], clue: 'a beetle that glows at night' },
  { word: 'SUNFLOWER', parts: ['SUN', 'FLOWER'], clue: 'a tall yellow flower' },
  { word: 'FOOTBALL', parts: ['FOOT', 'BALL'], clue: 'a game played by kicking a ball' },
  { word: 'SNOWMAN', parts: ['SNOW', 'MAN'], clue: 'a figure made of packed snow' },
  { word: 'TOOTHBRUSH', parts: ['TOOTH', 'BRUSH'], clue: 'a brush for cleaning teeth' },
  { word: 'BOOKSHELF', parts: ['BOOK', 'SHELF'], clue: 'a shelf that holds books' },
  { word: 'KEYBOARD', parts: ['KEY', 'BOARD'], clue: 'a board of keys for typing' },
  { word: 'PLAYGROUND', parts: ['PLAY', 'GROUND'], clue: 'a place where children play' },
  { word: 'CARELESS', parts: ['CARE', 'LESS'], clue: 'without care' },
  { word: 'FEARLESS', parts: ['FEAR', 'LESS'], clue: 'without fear' },
  { word: 'HELPFUL', parts: ['HELP', 'FUL'], clue: 'full of help' },
  { word: 'THANKFUL', parts: ['THANK', 'FUL'], clue: 'full of thanks' },
  { word: 'JOYFUL', parts: ['JOY', 'FUL'], clue: 'full of joy' },
  { word: 'PEACEFUL', parts: ['PEACE', 'FUL'], clue: 'full of peace' },
  { word: 'WONDERFUL', parts: ['WONDER', 'FUL'], clue: 'full of wonder' },
  { word: 'RESTART', parts: ['RE', 'START'], clue: 'to start it again' },
  { word: 'RETHINK', parts: ['RE', 'THINK'], clue: 'to think it over again' },
  { word: 'UNLUCKY', parts: ['UN', 'LUCKY'], clue: 'not lucky' },
  { word: 'UNFAIR', parts: ['UN', 'FAIR'], clue: 'not fair' },
  { word: 'DISLIKE', parts: ['DIS', 'LIKE'], clue: 'to not like something' },
  { word: 'DISHONEST', parts: ['DIS', 'HONEST'], clue: 'not honest' },
  { word: 'OVERLOOK', parts: ['OVER', 'LOOK'], clue: 'to miss seeing something' },
  { word: 'UNDERTAKE', parts: ['UNDER', 'TAKE'], clue: 'to take on a task' },
  { word: 'PRESCHOOL', parts: ['PRE', 'SCHOOL'], clue: 'school before school' },
  { word: 'REFRESH', parts: ['RE', 'FRESH'], clue: 'to make fresh again' },
  { word: 'SEASIDE', parts: ['SEA', 'SIDE'], clue: 'the edge of the sea' },
  { word: 'HOMEWORK', parts: ['HOME', 'WORK'], clue: 'school work done at home' },
];

/** Every distinct part in the bank, for drawing decoys. */
export function allParts() {
  const seen = new Set();
  for (const w of WORDS) for (const p of w.parts) seen.add(p);
  return [...seen];
}

/** True when the joined parts spell the word exactly (bank self-check). */
export function bankIsSound() {
  return WORDS.every((w) => w.parts.join('') === w.word && w.parts.length >= 2);
}
