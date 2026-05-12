window.CAR_APP_CONFIG = {
  dataUrl: "./data/cars.json",

  voice: {
    enabled: true,

    // Softer and more natural browser voice settings.
    // This avoids the choppy/high-pitched effect.
    rate: 0.82,
    pitch: 1.04,
    volume: 1,

    preferredVoices: [
      "Google US English",
      "Microsoft Jenny Online",
      "Microsoft Aria Online",
      "Samantha",
      "Karen",
      "Moira",
      "Daniel"
    ],

    pauseBetweenChunksMs: 420
  },

  phrases: {
    intro: [
      "Hi friend.",
      "Beep beep.",
      "Ready, set, vroom.",
      "Let's learn.",
      "Hello, little driver."
    ],
    correct: [
      "Great job.",
      "You got it.",
      "Beep beep, that's right.",
      "Nice work.",
      "Super driving."
    ],
    retry: [
      "Try again.",
      "Almost.",
      "Pick another one.",
      "Good try.",
      "Keep going."
    ],
    gameStart: [
      "Listen carefully.",
      "Here comes your clue.",
      "Let's play.",
      "Vroom vroom question time."
    ]
  },

  game: {
    roundsPerGame: 5,
    pointsPerCorrect: 10,
    maxStars: 5
  }
};
