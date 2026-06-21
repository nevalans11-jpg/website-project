// ===== VOCABULARY DECK =====
// 30 beginner Spanish words (Spanish → English + emoji hint)
const FULL_DECK = [
  { es: 'hola',        en: 'hello',          emoji: '👋' },
  { es: 'gracias',     en: 'thank you',      emoji: '🙏' },
  { es: 'por favor',   en: 'please',         emoji: '🤲' },
  { es: 'sí',          en: 'yes',            emoji: '✅' },
  { es: 'no',          en: 'no',             emoji: '❌' },
  { es: 'agua',        en: 'water',          emoji: '💧' },
  { es: 'comida',      en: 'food',           emoji: '🍽️' },
  { es: 'casa',        en: 'house',          emoji: '🏠' },
  { es: 'perro',       en: 'dog',            emoji: '🐶' },
  { es: 'gato',        en: 'cat',            emoji: '🐱' },
  { es: 'libro',       en: 'book',           emoji: '📖' },
  { es: 'amigo',       en: 'friend',         emoji: '🤝' },
  { es: 'familia',     en: 'family',         emoji: '👨‍👩‍👧‍👦' },
  { es: 'escuela',     en: 'school',         emoji: '🏫' },
  { es: 'trabajo',     en: 'work',           emoji: '💼' },
  { es: 'día',         en: 'day',            emoji: '☀️' },
  { es: 'noche',       en: 'night',          emoji: '🌙' },
  { es: 'bien',        en: 'good / well',    emoji: '😊' },
  { es: 'malo',        en: 'bad',            emoji: '😤' },
  { es: 'grande',      en: 'big',            emoji: '🐘' },
  { es: 'pequeño',     en: 'small',          emoji: '🐭' },
  { es: 'rojo',        en: 'red',            emoji: '🔴' },
  { es: 'azul',        en: 'blue',           emoji: '🔵' },
  { es: 'verde',       en: 'green',          emoji: '🟢' },
  { es: 'tiempo',      en: 'time / weather', emoji: '⏰' },
  { es: 'ciudad',      en: 'city',           emoji: '🏙️' },
  { es: 'feliz',       en: 'happy',          emoji: '😄' },
  { es: 'dinero',      en: 'money',          emoji: '💰' },
  { es: 'año',         en: 'year',           emoji: '📅' },
  { es: 'mucho',       en: 'a lot / much',   emoji: '📦' },
];

// ===== LOCAL STORAGE KEY =====
const STORAGE_KEY = 'spanishflip_progress';

// ===== STATE =====
let deck = [];
let index = 0;
let gotIt = new Set();
let stillLearning = new Set();
let isReviewMode = false;
let isFlipped = false;

// ===== DOM REFS =====
const card            = document.getElementById('card');
const scene           = document.getElementById('scene');
const spanishWord     = document.getElementById('spanishWord');
const englishWord     = document.getElementById('englishWord');
const progressFill    = document.getElementById('progressFill');
const progressLabel   = document.getElementById('progressLabel');
const scoreLabel      = document.getElementById('scoreLabel');
const answerBtns      = document.getElementById('answerBtns');
const flipHint        = document.getElementById('flipHint');
const audioBtn        = document.getElementById('audioBtn');
const hintArea        = document.getElementById('hintArea');
const hintBtn         = document.getElementById('hintBtn');
const hintEmoji       = document.getElementById('hintEmoji');
const summaryOverlay  = document.getElementById('summaryOverlay');
const summaryEmoji    = document.getElementById('summaryEmoji');
const summaryScore    = document.getElementById('summaryScore');
const summarySub      = document.getElementById('summarySub');
const gotItBtn        = document.getElementById('gotItBtn');
const learningBtn     = document.getElementById('learningBtn');
const reviewLearningBtn = document.getElementById('reviewLearningBtn');
const restartAllBtn   = document.getElementById('restartAllBtn');
const resetBtn        = document.getElementById('resetBtn');

// ===== INIT =====
function init() {
  loadProgress();

  if (gotIt.size === 0 && stillLearning.size === 0) {
    startDeck(FULL_DECK, false);
  } else {
    const answered = new Set([...gotIt, ...stillLearning]);
    const remaining = FULL_DECK.filter(c => !answered.has(c.es));

    if (remaining.length === 0) {
      showSummary();
    } else {
      startDeck(remaining, false);
    }
  }
}

// ===== START A DECK =====
function startDeck(cards, reviewMode) {
  deck = cards;
  index = 0;
  isReviewMode = reviewMode;
  summaryOverlay.classList.remove('visible');
  showCard();
}

// ===== AUDIO PRONUNCIATION =====
function speakSpanish(word) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = 'es-ES';
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
}

// ===== SHOW CURRENT CARD =====
function showCard() {
  if (index >= deck.length) {
    showSummary();
    return;
  }

  const current = deck[index];
  spanishWord.textContent = current.es;
  englishWord.textContent = current.en;

  // Reset flip state
  isFlipped = false;
  card.classList.remove('flipped');
  answerBtns.classList.remove('visible');
  flipHint.classList.remove('hidden');

  // Reset hint
  hintArea.classList.remove('hidden');
  hintEmoji.textContent = '';
  hintBtn.style.display = 'inline-block';

  // Auto-play pronunciation when card appears
  speakSpanish(current.es);

  updateProgress();
}

// ===== FLIP CARD =====
function flipCard() {
  if (isFlipped) return;
  isFlipped = true;
  card.classList.add('flipped');
  answerBtns.classList.add('visible');
  flipHint.classList.add('hidden');
  hintArea.classList.add('hidden');
}

// ===== HANDLE ANSWER =====
function handleAnswer(knew) {
  const word = deck[index].es;

  if (knew) {
    gotIt.add(word);
    stillLearning.delete(word);
  } else {
    stillLearning.add(word);
    gotIt.delete(word);
  }

  saveProgress();
  index++;
  showCard();
}

// ===== UPDATE PROGRESS BAR =====
function updateProgress() {
  const total    = isReviewMode ? deck.length : FULL_DECK.length;
  const answered = gotIt.size + stillLearning.size;
  const current  = isReviewMode ? index + 1 : answered + 1;
  const pct      = isReviewMode
    ? (index / deck.length) * 100
    : (answered / total) * 100;

  progressFill.style.width = pct + '%';
  progressLabel.textContent = `Card ${Math.min(current, total)} of ${total}`;
  scoreLabel.innerHTML = `✅ ${gotIt.size} &nbsp; 🔄 ${stillLearning.size}`;
}

// ===== SHOW SUMMARY =====
function showSummary() {
  const correct = gotIt.size;
  const pct     = Math.round((correct / FULL_DECK.length) * 100);

  if (pct >= 90)      summaryEmoji.textContent = '🏆';
  else if (pct >= 70) summaryEmoji.textContent = '🎉';
  else if (pct >= 50) summaryEmoji.textContent = '💪';
  else                summaryEmoji.textContent = '📚';

  summaryScore.textContent = `${correct} / ${FULL_DECK.length} correct (${pct}%)`;

  if (stillLearning.size > 0) {
    summarySub.textContent = `You have ${stillLearning.size} card${stillLearning.size > 1 ? 's' : ''} still in progress. Keep going!`;
    reviewLearningBtn.style.display = 'block';
  } else {
    summarySub.textContent = 'Amazing — you nailed the whole deck! 🌟';
    reviewLearningBtn.style.display = 'none';
  }

  progressFill.style.width = '100%';
  progressLabel.textContent = `${FULL_DECK.length} of ${FULL_DECK.length} cards done`;
  scoreLabel.innerHTML = `✅ ${gotIt.size} &nbsp; 🔄 ${stillLearning.size}`;

  summaryOverlay.classList.add('visible');
}

// ===== SAVE TO LOCAL STORAGE =====
function saveProgress() {
  const data = {
    gotIt: [...gotIt],
    stillLearning: [...stillLearning],
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ===== LOAD FROM LOCAL STORAGE =====
function loadProgress() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;

  try {
    const data = JSON.parse(raw);
    gotIt         = new Set(data.gotIt || []);
    stillLearning = new Set(data.stillLearning || []);
  } catch (e) {
    gotIt = new Set();
    stillLearning = new Set();
  }
}

// ===== RESET ALL PROGRESS =====
function resetAll() {
  if (!confirm('Reset all your progress and start over?')) return;
  localStorage.removeItem(STORAGE_KEY);
  gotIt = new Set();
  stillLearning = new Set();
  startDeck(FULL_DECK, false);
}

// ===== EVENT LISTENERS =====
scene.addEventListener('click', flipCard);

// Audio button — replay pronunciation without flipping
audioBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  speakSpanish(deck[index].es);
});

// Hint button — show emoji picture
hintBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  hintEmoji.textContent = deck[index].emoji;
  hintBtn.style.display = 'none';
});

gotItBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  handleAnswer(true);
});

learningBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  handleAnswer(false);
});

reviewLearningBtn.addEventListener('click', () => {
  const reviewDeck = FULL_DECK.filter(c => stillLearning.has(c.es));
  stillLearning = new Set();
  saveProgress();
  startDeck(reviewDeck, true);
});

restartAllBtn.addEventListener('click', () => {
  gotIt = new Set();
  stillLearning = new Set();
  localStorage.removeItem(STORAGE_KEY);
  startDeck(FULL_DECK, false);
});

resetBtn.addEventListener('click', resetAll);

// ===== START THE APP =====
init();
