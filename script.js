const board = document.getElementById("board");
const movesText = document.getElementById("moves");
const timerText = document.getElementById("timer");
const scoreDisplay = document.getElementById("scoreDisplay");
const popup = document.getElementById("popup");
const scoreText = document.getElementById("scoreText");
const pauseOverlay = document.getElementById("pauseOverlay");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumePauseBtn = document.getElementById("resumePauseBtn");
const closePopupBtn = document.getElementById("closePopupBtn");

const difficultySelect = document.getElementById("difficulty");
const difficultyStart = document.getElementById("difficultyStart");

let state = {
  started: false,
  paused: false,
  lock: false,
  flipped: [],
  matched: 0,
  moves: 0,
  timer: 0,
  interval: null,
  cards: [],
  totalPairs: 0,
  currentScore: 0
};

const emojis = ["🍎", "🍌", "🍇", "🍉", "🍓", "🍒", "🥝", "🍍", "🥥", "🥑", "🍋", "🍊", "🐶", "🐱", "🐭", "🐹"];

startBtn.onclick = () => {
  const selectedDiff = difficultyStart.value;
  difficultySelect.value = selectedDiff;
  startGame();
};
restartBtn.onclick = startGame;
playAgainBtn.onclick = () => {
  popup.classList.add("hidden");
  startGame();
};
closePopupBtn.onclick = () => popup.classList.add("hidden");
pauseBtn.onclick = togglePause;
resumePauseBtn.onclick = () => {
  if (state.paused) togglePause();
  pauseOverlay.classList.add("hidden");
};

difficultySelect.onchange = () => {
  if (state.started && !state.paused) {
    if (confirm("Change difficulty? Current game will reset.")) {
      startGame();
    } else {
      difficultySelect.value = getCurrentDifficulty();
    }
  }
};

function getCurrentDifficulty() {
  const total = state.cards.length;
  if (total === 16) return "easy";
  if (total === 20) return "medium";
  return "hard";
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function startGame() {
  clearInterval(state.interval);
  pauseOverlay.classList.add("hidden");
  document.getElementById("startScreen").style.display = "none";
  popup.classList.add("hidden");

  state = {
    started: true,
    paused: false,
    lock: false,
    flipped: [],
    matched: 0,
    moves: 0,
    timer: 0,
    interval: null,
    cards: [],
    totalPairs: 0,
    currentScore: 0
  };

  movesText.textContent = "Moves: 0";
  timerText.textContent = "Time: 0s";
  updateScoreDisplay();

  const config = {
    easy: [4, 4],
    medium: [5, 4],
    hard: [5, 6]
  };

  let [cols, rows] = config[difficultySelect.value];
  board.style.gridTemplateColumns = `repeat(${cols}, minmax(70px, 100px))`;
  board.style.gridTemplateRows = `repeat(${rows}, minmax(70px, 100px))`;

  let total = cols * rows;
  state.totalPairs = total / 2;
  
  let selectedEmojis = shuffle([...emojis]).slice(0, state.totalPairs);
  let cardValues = [...selectedEmojis, ...selectedEmojis];
  state.cards = shuffle(cardValues);

  board.innerHTML = "";
  state.cards.forEach((emoji, index) => {
    let card = document.createElement("div");
    card.className = "card";
    card.dataset.value = emoji;
    card.dataset.index = index;

    card.innerHTML = `
      <div class="inner">
        <div class="front">
          <span class="question-mark">?</span>
        </div>
        <div class="back">${emoji}</div>
      </div>
    `;

    card.onclick = () => flipCard(card);
    board.appendChild(card);
  });

  state.interval = setInterval(() => {
    if (!state.paused && state.started && state.matched < state.totalPairs) {
      state.timer++;
      timerText.textContent = "Time: " + state.timer + "s";
      updateScoreDisplay();
    }
  }, 1000);
}

function flipCard(card) {
  if (!state.started || state.lock || state.paused) return;
  if (card.classList.contains("flipped")) return;
  if (state.flipped.length >= 2) return;

  card.classList.add("flipped");
  
  card.animate([
    { transform: "scale(0.95)" },
    { transform: "scale(1.05)" },
    { transform: "scale(1)" }
  ], { duration: 200 });

  state.flipped.push(card);

  if (state.flipped.length === 2) {
    state.moves++;
    movesText.textContent = "Moves: " + state.moves;
    updateScoreDisplay();
    state.lock = true;

    let [cardA, cardB] = state.flipped;

    if (cardA.dataset.value === cardB.dataset.value) {
      cardA.style.pointerEvents = "none";
      cardB.style.pointerEvents = "none";
      cardA.classList.add("matched");
      cardB.classList.add("matched");
      
      cardA.style.animation = "matchPulse 0.4s ease";
      cardB.style.animation = "matchPulse 0.4s ease";

      state.matched++;
      state.flipped = [];
      state.lock = false;

      if (state.matched === state.totalPairs) {
        endGame();
      }
    } else {
      setTimeout(() => {
        cardA.classList.remove("flipped");
        cardB.classList.remove("flipped");
        state.flipped = [];
        state.lock = false;
      }, 800);
    }
  }
}

function updateScoreDisplay() {
  let baseScore = Math.max(0, 5000 - (state.moves * 8 + state.timer * 3));
  let multiplier = state.totalPairs === 8 ? 1 : state.totalPairs === 10 ? 1.2 : 1.5;
  state.currentScore = Math.floor(baseScore * multiplier);
  if (!state.started || state.matched === state.totalPairs) return;
  scoreDisplay.textContent = `Score: ${state.currentScore}`;
}

function endGame() {
  clearInterval(state.interval);
  state.started = false;
  
  let finalMultiplier = 1;
  let starRating = "⭐⭐⭐";
  if (state.moves <= state.totalPairs * 1.2) starRating = "⭐⭐⭐";
  else if (state.moves <= state.totalPairs * 1.8) starRating = "⭐⭐";
  else starRating = "⭐";
  
  let timeBonus = Math.max(0, 100 - state.timer);
  let moveBonus = Math.max(0, 200 - state.moves * 2);
  let totalScore = state.currentScore + timeBonus + moveBonus;
  
  scoreText.innerHTML = `
    <span class="winner-stats">Matches: ${state.matched}/${state.totalPairs}</span><br>
    <span class="winner-stats">Moves: ${state.moves}</span><br>
    <span class="winner-stats">Time: ${state.timer}s</span><br>
    <span class="winner-stats">Rating: ${starRating}</span><br>
    <span class="final-score">FINAL SCORE: ${totalScore}</span>
  `;
  
  popup.classList.remove("hidden");
}

function togglePause() {
  if (!state.started) return;
  state.paused = !state.paused;
  pauseBtn.textContent = state.paused ? "▶️" : "⏸️";
  
  if (state.paused) {
    pauseOverlay.classList.remove("hidden");
  } else {
    pauseOverlay.classList.add("hidden");
  }
}

window.onload = () => {
  document.getElementById("startScreen").style.display = "flex";
};