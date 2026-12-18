import { getCardStats, getRoundPoints, recalculateGame, renamePlayerInRounds } from './gameUtils';

const details = (overrides = {}) => ({
  mostCardsPlayers: ['A'],
  mostSpadesPlayers: ['A', 'B'],
  diamondTenPlayer: 'B',
  spadeTwoPlayer: 'A',
  spadeAcePlayer: 'A',
  heartAcePlayer: 'B',
  diamondAcePlayer: 'B',
  clubAcePlayer: 'B',
  whips: [{ name: 'A', points: 2 }],
  ...overrides,
});

test('getRoundPoints counts selections, cards and whips', () => {
  // A: cards 2 + spades tie 1 + ♠2 1 + ♠A 1 + whips 2 = 7
  expect(getRoundPoints('A', details())).toBe(7);
  // B: spades tie 1 + ♦10 2 + ♥A ♦A ♣A 3 = 6
  expect(getRoundPoints('B', details())).toBe(6);
});

test('editing an earlier round recalculates later cumulative scores and totals', () => {
  const players = [{ name: 'A', score: 0 }, { name: 'B', score: 0 }, { name: 'C', score: 0 }];
  const rounds = [
    { players: [{ name: 'A' }, { name: 'B' }], details: details() },
    { players: [{ name: 'A' }, { name: 'B' }, { name: 'C' }], details: details({ whips: [] }) },
  ];

  let game = recalculateGame(rounds, players);
  expect(game.rounds[0].players).toEqual([{ name: 'A', score: 7 }, { name: 'B', score: 6 }]);
  expect(game.players.map((p) => p.score)).toEqual([12, 12, 0]);

  // Fix round 1: ♦10 actually belonged to A
  const edited = game.rounds.map((r, i) =>
    i === 0 ? { ...r, details: details({ diamondTenPlayer: 'A' }) } : r
  );
  game = recalculateGame(edited, game.players);
  expect(game.rounds[0].players).toEqual([{ name: 'A', score: 9 }, { name: 'B', score: 4 }]);
  expect(game.rounds[1].players).toEqual([
    { name: 'A', score: 14 },
    { name: 'B', score: 10 },
    { name: 'C', score: 0 },
  ]);
  expect(game.players.map((p) => p.score)).toEqual([14, 10, 0]);
});

test('renamePlayerInRounds renames everywhere a player is referenced', () => {
  const rounds = [{ players: [{ name: 'A', score: 7 }, { name: 'B', score: 6 }], details: details() }];
  const [round] = renamePlayerInRounds(rounds, 'A', 'Z');
  expect(round.players.map((p) => p.name)).toEqual(['Z', 'B']);
  expect(round.details.mostCardsPlayers).toEqual(['Z']);
  expect(round.details.mostSpadesPlayers).toEqual(['Z', 'B']);
  expect(round.details.spadeTwoPlayer).toBe('Z');
  expect(round.details.diamondTenPlayer).toBe('B');
  expect(round.details.whips).toEqual([{ name: 'Z', points: 2 }]);
  expect(getRoundPoints('Z', round.details)).toBe(7);
});

test('getCardStats counts how often each player had each card', () => {
  const rounds = [
    { players: [{ name: 'A' }, { name: 'B' }], details: details() },
    { players: [{ name: 'A' }, { name: 'B' }, { name: 'C' }], details: details({ diamondTenPlayer: 'C', whips: [{ name: 'A', points: 1 }, { name: 'C', points: 3 }] }) },
  ];
  const stats = getCardStats(rounds);
  const row = (key) => stats.rows.find((r) => r.key === key).counts;

  expect(stats.players).toEqual(['A', 'B', 'C']);
  expect(row('mostCardsPlayers')).toEqual({ A: 2, B: 0, C: 0 });
  expect(row('mostSpadesPlayers')).toEqual({ A: 2, B: 2, C: 0 }); // ties count for everyone
  expect(row('diamondTen')).toEqual({ A: 0, B: 1, C: 1 });
  expect(row('spadeTwo')).toEqual({ A: 2, B: 0, C: 0 });
  expect(row('whips')).toEqual({ A: 3, B: 0, C: 3 }); // summed points
});
