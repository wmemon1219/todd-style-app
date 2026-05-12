const colorMap = {
  Red: "#ef4444",
  Blue: "#3b82f6",
  Yellow: "#facc15",
  Green: "#22c55e",
  White: "#f8fafc",
  Gray: "#94a3b8",
  Black: "#111827"
};

const fallbackVehicles = [
  {
    name: "Family Car",
    brand: "Toyota",
    brandFact: "Toyota makes many everyday cars.",
    type: "Everyday Vehicle",
    emoji: "🚗",
    color: "Blue",
    sound: "Vroom vroom",
    catchphrase: "Beep beep, family trip.",
    fact: "A family car helps people go from one place to another.",
    clue: "Which vehicle helps families go places?",
    parts: [
      { name: "Engine", emoji: "🔧", detail: "The engine helps the car move." },
      { name: "Wheels", emoji: "⚙️", detail: "Wheels help the car roll." }
    ]
  }
];

const state = {
  vehicles: [],
  currentIndex: 0,
  voiceEnabled: true,
  findAnswer: null,
  colorAnswer: null,
  gameAnswer: null,
  gameRound: 1,
  gameScore: 0,
  correctCount: 0,
  totalTries: 0,
  bestScore: Number(localStorage.getItem("carGarageBestScore") || 0),
  answeredThisRound: false,
  speechTimers: [],
  memoryCards: [],
  memoryFirst: null,
  memoryLock: false
};

const el = {
  voiceToggle: document.getElementById("voiceToggle"),
  homeScore: document.getElementById("homeScore"),
  homeBestScore: document.getElementById("homeBestScore"),

  vehicleEmoji: document.getElementById("vehicleEmoji"),
  vehicleBrand: document.getElementById("vehicleBrand"),
  vehicleName: document.getElementById("vehicleName"),
  vehicleFact: document.getElementById("vehicleFact"),
  vehicleCatchphrase: document.getElementById("vehicleCatchphrase"),
  sayButton: document.getElementById("sayButton"),
  backButton: document.getElementById("backButton"),
  nextButton: document.getElementById("nextButton"),
  vehicleGrid: document.getElementById("vehicleGrid"),

  brandGrid: document.getElementById("brandGrid"),
  partsGrid: document.getElementById("partsGrid"),
  soundGrid: document.getElementById("soundGrid"),

  findQuestion: document.getElementById("findQuestion"),
  findGrid: document.getElementById("findGrid"),
  findMessage: document.getElementById("findMessage"),
  newFindQuestion: document.getElementById("newFindQuestion"),

  colorQuestion: document.getElementById("colorQuestion"),
  colorGrid: document.getElementById("colorGrid"),
  colorMessage: document.getElementById("colorMessage"),
  newColorQuestion: document.getElementById("newColorQuestion"),

  gameRound: document.getElementById("gameRound"),
  liveScore: document.getElementById("liveScore"),
  playClueButton: document.getElementById("playClueButton"),
  gameQuestion: document.getElementById("gameQuestion"),
  gameGrid: document.getElementById("gameGrid"),
  gameMessage: document.getElementById("gameMessage"),
  nextGameQuestion: document.getElementById("nextGameQuestion"),

  memoryGrid: document.getElementById("memoryGrid"),
  memoryMessage: document.getElementById("memoryMessage"),
  newMemoryGame: document.getElementById("newMemoryGame"),

  finalScore: document.getElementById("finalScore"),
  scoreMessage: document.getElementById("scoreMessage"),
  scoreStars: document.getElementById("scoreStars"),
  correctCount: document.getElementById("correctCount"),
  totalTries: document.getElementById("totalTries"),
  bestScore: document.getElementById("bestScore"),
  resetScoreButton: document.getElementById("resetScoreButton")
};

async function init() {
  bindEvents();

  try {
    const response = await fetch(window.CAR_APP_CONFIG.dataUrl, { cache: "no-store" });
    state.vehicles = await response.json();
  } catch (error) {
    console.warn("Using fallback data.", error);
    state.vehicles = fallbackVehicles;
  }

  renderAll();
  speak("Hi friend. Welcome to Car Learning Garage.");
}

function bindEvents() {
  document.querySelectorAll("[data-screen]").forEach(button => {
    button.addEventListener("click", () => showScreen(button.dataset.screen));
  });

  document.querySelectorAll(".back-home").forEach(button => {
    button.addEventListener("click", () => showScreen("home"));
  });

  el.voiceToggle.addEventListener("click", toggleVoice);
  document.getElementById("parentButton").addEventListener("click", () => {
    speak("Parents area. This app uses simple local score storage and GitHub data.");
  });

  el.sayButton.addEventListener("click", speakCurrentVehicle);
  el.vehicleEmoji.addEventListener("click", speakCurrentVehicle);
  el.backButton.addEventListener("click", previousVehicle);
  el.nextButton.addEventListener("click", nextVehicle);

  el.newFindQuestion.addEventListener("click", () => createFindQuestion(true));
  el.newColorQuestion.addEventListener("click", () => createColorQuestion(true));
  el.playClueButton.addEventListener("click", speakGameClue);
  el.nextGameQuestion.addEventListener("click", nextGameRound);
  el.newMemoryGame.addEventListener("click", createMemoryGame);
  el.resetScoreButton.addEventListener("click", resetScore);
}

function renderAll() {
  renderVehicle();
  renderVehicleGrid();
  renderBrandGrid();
  renderPartsGrid();
  renderSoundGrid();
  createFindQuestion(false);
  createColorQuestion(false);
  createGameRound(false);
  createMemoryGame();
  updateScorePage();
}

function showScreen(name) {
  document.querySelectorAll(".screen").forEach(screen => screen.classList.remove("active-screen"));
  document.getElementById(`${name}Panel`).classList.add("active-screen");

  if (name === "home") speak("Home.");
  if (name === "vehicles") speak("Tap a vehicle to learn.");
  if (name === "brands") speak("Tap a brand.");
  if (name === "parts") speak("Tap a car part.");
  if (name === "sounds") speak("Tap a vehicle sound.");
  if (name === "find") speak(el.findQuestion.textContent);
  if (name === "colors") speak(el.colorQuestion.textContent);
  if (name === "game") speakGameClue();
}

function currentVehicle() {
  return state.vehicles[state.currentIndex];
}

function renderVehicle() {
  const vehicle = currentVehicle();

  el.vehicleEmoji.textContent = vehicle.emoji;
  el.vehicleBrand.textContent = vehicle.brand || "Fun Car";
  el.vehicleName.textContent = vehicle.name;
  el.vehicleFact.textContent = vehicle.fact;
  el.vehicleCatchphrase.textContent = vehicle.catchphrase || "Beep beep.";
}

function nextVehicle() {
  state.currentIndex = (state.currentIndex + 1) % state.vehicles.length;
  renderVehicle();
  renderPartsGrid();
  speakCurrentVehicle();
}

function previousVehicle() {
  state.currentIndex = (state.currentIndex - 1 + state.vehicles.length) % state.vehicles.length;
  renderVehicle();
  renderPartsGrid();
  speakCurrentVehicle();
}

function speakCurrentVehicle() {
  const vehicle = currentVehicle();
  speak([
    `${randomPhrase("intro")} This is ${vehicle.name}.`,
    vehicle.catchphrase || "",
    vehicle.fact
  ]);
}

function createTile(vehicle, extraText = "") {
  const tile = document.createElement("button");
  tile.className = "tile";
  tile.type = "button";
  tile.innerHTML = `
    <span class="emoji">${vehicle.emoji}</span>
    <span class="name">${vehicle.name}</span>
    <span class="small-text">${extraText}</span>
  `;
  return tile;
}

function renderVehicleGrid() {
  el.vehicleGrid.innerHTML = "";

  state.vehicles.forEach((vehicle, index) => {
    const tile = createTile(vehicle, vehicle.brand || "");
    tile.addEventListener("click", () => {
      state.currentIndex = index;
      renderVehicle();
      renderPartsGrid();
      speakCurrentVehicle();
    });
    el.vehicleGrid.appendChild(tile);
  });
}

function renderBrandGrid() {
  el.brandGrid.innerHTML = "";

  state.vehicles.forEach(vehicle => {
    const tile = createTile(vehicle, vehicle.brand || "");
    tile.addEventListener("click", () => {
      speak([
        `${vehicle.brand || "This brand"}.`,
        vehicle.brandFact || vehicle.fact
      ]);
    });
    el.brandGrid.appendChild(tile);
  });
}

function renderPartsGrid() {
  el.partsGrid.innerHTML = "";
  const vehicle = currentVehicle();
  const parts = vehicle.parts || [];

  parts.forEach(part => {
    const tile = document.createElement("button");
    tile.className = "tile";
    tile.type = "button";
    tile.innerHTML = `
      <span class="emoji">${part.emoji || "🔧"}</span>
      <span class="name">${part.name}</span>
      <span class="part-detail">${part.detail}</span>
    `;
    tile.addEventListener("click", () => speak([part.name, part.detail, part.kidLine || "Great job."]));
    el.partsGrid.appendChild(tile);
  });
}

function renderSoundGrid() {
  el.soundGrid.innerHTML = "";

  state.vehicles.forEach(vehicle => {
    const tile = createTile(vehicle, vehicle.sound || "Vroom");
    tile.addEventListener("click", () => speak([vehicle.name, vehicle.sound || "Vroom vroom"]));
    el.soundGrid.appendChild(tile);
  });
}

function createFindQuestion(useVoice) {
  state.findAnswer = randomItem(state.vehicles);
  el.findQuestion.textContent = `Can you find ${state.findAnswer.name}?`;
  el.findMessage.textContent = "";
  el.findMessage.className = "message";
  renderQuizGrid(el.findGrid, state.findAnswer, handleFindAnswer);

  if (useVoice) speak(el.findQuestion.textContent);
}

function handleFindAnswer(vehicle, tile) {
  state.totalTries += 1;

  if (vehicle.name === state.findAnswer.name) {
    tile.classList.add("correct");
    state.correctCount += 1;
    state.gameScore += 5;
    el.findMessage.textContent = randomPhrase("correct");
    el.findMessage.className = "message good";
    speak(el.findMessage.textContent);
  } else {
    tile.classList.add("wrong");
    el.findMessage.textContent = randomPhrase("retry");
    el.findMessage.className = "message try";
    speak(el.findMessage.textContent);
  }

  updateScorePage();
}

function createColorQuestion(useVoice) {
  state.colorAnswer = randomItem(state.vehicles.filter(v => v.color));
  el.colorQuestion.textContent = `Which car is ${state.colorAnswer.color}?`;
  el.colorMessage.textContent = "";
  el.colorMessage.className = "message";
  el.colorGrid.innerHTML = "";

  getOptions(state.colorAnswer, state.vehicles).forEach(vehicle => {
    const tile = createTile(vehicle, vehicle.color);
    tile.style.borderColor = colorMap[vehicle.color] || "transparent";
    tile.addEventListener("click", () => {
      state.totalTries += 1;

      if (vehicle.name === state.colorAnswer.name) {
        tile.classList.add("correct");
        state.correctCount += 1;
        state.gameScore += 5;
        el.colorMessage.textContent = randomPhrase("correct");
        el.colorMessage.className = "message good";
        speak(el.colorMessage.textContent);
      } else {
        tile.classList.add("wrong");
        el.colorMessage.textContent = randomPhrase("retry");
        el.colorMessage.className = "message try";
        speak(el.colorMessage.textContent);
      }

      updateScorePage();
    });
    el.colorGrid.appendChild(tile);
  });

  if (useVoice) speak(el.colorQuestion.textContent);
}

function createGameRound(useVoice) {
  state.answeredThisRound = false;
  state.gameAnswer = randomItem(state.vehicles);
  el.gameQuestion.textContent = state.gameAnswer.clue || `Find ${state.gameAnswer.name}`;
  el.gameRound.textContent = `${state.gameRound} / ${window.CAR_APP_CONFIG.game.roundsPerGame}`;
  el.liveScore.textContent = state.gameScore;
  el.gameMessage.textContent = "";
  el.gameMessage.className = "message";
  renderQuizGrid(el.gameGrid, state.gameAnswer, handleGameAnswer);

  if (useVoice) speakGameClue();
}

function handleGameAnswer(vehicle, tile) {
  if (state.answeredThisRound) return;

  state.answeredThisRound = true;
  state.totalTries += 1;

  if (vehicle.name === state.gameAnswer.name) {
    tile.classList.add("correct");
    state.correctCount += 1;
    state.gameScore += window.CAR_APP_CONFIG.game.pointsPerCorrect;
    el.gameMessage.textContent = randomPhrase("correct");
    el.gameMessage.className = "message good";
    speak([el.gameMessage.textContent, `It is ${vehicle.name}.`]);
  } else {
    tile.classList.add("wrong");
    el.gameMessage.textContent = randomPhrase("retry");
    el.gameMessage.className = "message try";
    speak(["Good try.", `It was ${state.gameAnswer.name}.`]);
  }

  updateScorePage();
}

function renderQuizGrid(container, answer, handler) {
  container.innerHTML = "";

  getOptions(answer, state.vehicles).forEach(vehicle => {
    const tile = createTile(vehicle, vehicle.brand || "");
    tile.addEventListener("click", () => handler(vehicle, tile));
    container.appendChild(tile);
  });
}

function nextGameRound() {
  if (state.gameRound >= window.CAR_APP_CONFIG.game.roundsPerGame) {
    showScreen("score");
    speak(["Game finished.", `You scored ${state.gameScore}.`]);
    return;
  }

  state.gameRound += 1;
  createGameRound(true);
}

function speakGameClue() {
  speak([randomPhrase("gameStart"), el.gameQuestion.textContent]);
}

function createMemoryGame() {
  const picks = shuffle(state.vehicles).slice(0, 4);
  state.memoryCards = shuffle([...picks, ...picks].map((v, index) => ({
    ...v,
    id: `${v.name}-${index}`,
    matched: false,
    flipped: false
  })));

  state.memoryFirst = null;
  state.memoryLock = false;
  el.memoryMessage.textContent = "";
  renderMemoryGrid();
}

function renderMemoryGrid() {
  el.memoryGrid.innerHTML = "";

  state.memoryCards.forEach(card => {
    const button = document.createElement("button");
    button.className = card.flipped || card.matched ? "memory-card" : "memory-card hidden-card";
    button.type = "button";
    button.textContent = card.flipped || card.matched ? card.emoji : "?";
    button.addEventListener("click", () => flipMemoryCard(card.id));
    el.memoryGrid.appendChild(button);
  });
}

function flipMemoryCard(id) {
  if (state.memoryLock) return;

  const card = state.memoryCards.find(c => c.id === id);
  if (!card || card.flipped || card.matched) return;

  card.flipped = true;

  if (!state.memoryFirst) {
    state.memoryFirst = card;
    renderMemoryGrid();
    speak(card.name);
    return;
  }

  state.totalTries += 1;

  if (state.memoryFirst.name === card.name) {
    card.matched = true;
    state.memoryFirst.matched = true;
    state.correctCount += 1;
    state.gameScore += 10;
    el.memoryMessage.textContent = "Match found.";
    el.memoryMessage.className = "message good";
    state.memoryFirst = null;
    speak("Match found.");
    updateScorePage();
    renderMemoryGrid();
    return;
  }

  state.memoryLock = true;
  el.memoryMessage.textContent = "Try again.";
  el.memoryMessage.className = "message try";
  speak("Try again.");

  setTimeout(() => {
    card.flipped = false;
    state.memoryFirst.flipped = false;
    state.memoryFirst = null;
    state.memoryLock = false;
    renderMemoryGrid();
    updateScorePage();
  }, 850);
}

function updateScorePage() {
  if (state.gameScore > state.bestScore) {
    state.bestScore = state.gameScore;
    localStorage.setItem("carGarageBestScore", String(state.bestScore));
  }

  el.homeScore.textContent = state.gameScore;
  el.homeBestScore.textContent = state.bestScore;
  el.finalScore.textContent = state.gameScore;
  el.correctCount.textContent = state.correctCount;
  el.totalTries.textContent = state.totalTries;
  el.bestScore.textContent = state.bestScore;

  const maxScore = window.CAR_APP_CONFIG.game.roundsPerGame * 10;
  const earnedStars = Math.min(5, Math.round((state.gameScore / maxScore) * 5));
  el.scoreMessage.textContent = state.gameScore === 0 ? "Play games to earn stars." : `You earned ${earnedStars} stars.`;

  el.scoreStars.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const star = document.createElement("div");
    star.className = i < earnedStars ? "star active" : "star";
    star.textContent = "⭐";
    el.scoreStars.appendChild(star);
  }
}

function resetScore() {
  state.gameRound = 1;
  state.gameScore = 0;
  state.correctCount = 0;
  state.totalTries = 0;
  createGameRound(false);
  createMemoryGame();
  updateScorePage();
  speak("Score reset.");
}

function getPreferredVoice() {
  const voices = speechSynthesis.getVoices();
  const preferred = window.CAR_APP_CONFIG.voice.preferredVoices;

  return (
    voices.find(v => preferred.some(name => v.name.includes(name))) ||
    voices.find(v => v.lang && v.lang.toLowerCase().startsWith("en")) ||
    null
  );
}

function clearSpeech() {
  state.speechTimers.forEach(timer => clearTimeout(timer));
  state.speechTimers = [];
  speechSynthesis.cancel();
}

function speak(input) {
  if (!state.voiceEnabled || !window.speechSynthesis) return;

  const voiceConfig = window.CAR_APP_CONFIG.voice;
  const chunks = Array.isArray(input)
    ? input.filter(Boolean)
    : String(input).split(/(?<=[.!?])\s+/).filter(Boolean);

  clearSpeech();

  const selectedVoice = getPreferredVoice();

  chunks.forEach((chunk, index) => {
    const timer = setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.rate = voiceConfig.rate;
      utterance.pitch = voiceConfig.pitch;
      utterance.volume = voiceConfig.volume;

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      speechSynthesis.speak(utterance);
    }, index * voiceConfig.pauseBetweenChunksMs);

    state.speechTimers.push(timer);
  });
}

function toggleVoice() {
  state.voiceEnabled = !state.voiceEnabled;
  el.voiceToggle.textContent = state.voiceEnabled ? "🔊 Voice On" : "🔇 Voice Off";

  if (!state.voiceEnabled) clearSpeech();
}

function randomPhrase(type) {
  const list = window.CAR_APP_CONFIG.phrases[type] || [];
  return list[Math.floor(Math.random() * list.length)] || "";
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getOptions(answer, source) {
  const others = shuffle(source.filter(v => v.name !== answer.name)).slice(0, 3);
  return shuffle([answer, ...others]);
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

if (window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
}

init();
