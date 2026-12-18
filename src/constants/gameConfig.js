export const SPECIAL_CARDS = [
  { id: 'diamondTen', symbol: '♦10', points: 2, red: true },
  { id: 'spadeTwo', symbol: '♠2', points: 1 },
  { id: 'spadeAce', symbol: '♠A', points: 1 },
  { id: 'heartAce', symbol: '♥A', points: 1, red: true },
  { id: 'diamondAce', symbol: '♦A', points: 1, red: true },
  { id: 'clubAce', symbol: '♣A', points: 1 },
];

export const LANGUAGES = [
  { code: 'nl', label: 'Nederlands' },
  { code: 'en', label: 'English' },
];

export const STORAGE_KEYS = {
  PLAYERS: 'wippen_players',
  ROUNDS: 'wippen_rounds',
  DARK_MODE: 'wippen_darkMode',
  LANGUAGE: 'wippen_language',
};
