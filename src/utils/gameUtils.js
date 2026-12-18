import { SPECIAL_CARDS } from '../constants/gameConfig';

const PLAYER_COLORS = [
  '#3498db',
  '#2ecc71',
  '#e74c3c',
  '#f39c12',
  '#9b59b6',
  '#1abc9c',
  '#e91e63',
  '#00bcd4',
  '#ff5722',
  '#8bc34a',
  '#673ab7',
  '#ffeb3b',
];

export const getPlayerColor = (index) => PLAYER_COLORS[index % PLAYER_COLORS.length];

const getPairPoints = (winners, name) =>
  Array.isArray(winners) && winners.includes(name) ? (winners.length > 1 ? 1 : 2) : 0;

export const getRoundPoints = (name, details) => {
  const selectionPoints =
    getPairPoints(details.mostCardsPlayers, name) + getPairPoints(details.mostSpadesPlayers, name);
  const cardPoints = SPECIAL_CARDS.reduce(
    (points, { id, points: value }) =>
      details[`${id}Player`] === name ? points + value : points,
    0
  );
  const bonus = details.whips?.find((whip) => whip.name === name)?.points || 0;

  return selectionPoints + cardPoints + bonus;
};

export const createRoundDetails = (selections, bonusPoints) => ({
  mostCardsPlayers: selections.mostCardsPlayers.map((p) => p.name),
  mostSpadesPlayers: selections.mostSpadesPlayers.map((p) => p.name),
  ...Object.fromEntries(SPECIAL_CARDS.map(({ id }) => [
    `${id}Player`,
    selections[`${id}Player`]?.name || null,
  ])),
  whips: bonusPoints.filter((point) => point.points > 0),
});

export const selectionsFromDetails = (details, players) => {
  const findPlayer = (name) => players.find((player) => player.name === name) || null;
  const findPlayers = (names) => (names || []).map(findPlayer).filter(Boolean);

  return {
    mostCardsPlayers: findPlayers(details.mostCardsPlayers),
    mostSpadesPlayers: findPlayers(details.mostSpadesPlayers),
    ...Object.fromEntries(SPECIAL_CARDS.map(({ id }) => [
      `${id}Player`,
      findPlayer(details[`${id}Player`]),
    ])),
  };
};

// Rounds store cumulative scores, so any change to a round means every
// later round (and the current totals) must be recomputed from the details.
export const recalculateGame = (rounds, players) => {
  const totals = new Map();

  const recalculatedRounds = rounds.map((round) => ({
    ...round,
    players: round.players.map(({ name }) => {
      const score = (totals.get(name) || 0) + getRoundPoints(name, round.details);
      totals.set(name, score);
      return { name, score };
    }),
  }));

  const recalculatedPlayers = players.map((player) => ({
    ...player,
    score: totals.get(player.name) || 0,
  }));

  return { rounds: recalculatedRounds, players: recalculatedPlayers };
};

export const validateSelections = (selections) => {
  const errors = {};

  if (selections.mostCardsPlayers.length === 0) errors.mostCardsPlayers = true;
  if (selections.mostSpadesPlayers.length === 0) errors.mostSpadesPlayers = true;
  SPECIAL_CARDS.forEach(({ id }) => {
    if (!selections[`${id}Player`]) errors[`${id}Player`] = true;
  });

  return errors;
};

export const renamePlayerInRounds = (rounds, oldName, newName) => {
  const rename = (name) => (name === oldName ? newName : name);

  return rounds.map((round) => ({
    ...round,
    players: round.players.map((player) => ({ ...player, name: rename(player.name) })),
    details: {
      ...round.details,
      mostCardsPlayers: (round.details.mostCardsPlayers || []).map(rename),
      mostSpadesPlayers: (round.details.mostSpadesPlayers || []).map(rename),
      ...Object.fromEntries(SPECIAL_CARDS.map(({ id }) => [
        `${id}Player`,
        round.details[`${id}Player`] ? rename(round.details[`${id}Player`]) : null,
      ])),
      whips: (round.details.whips || []).map((whip) => ({ ...whip, name: rename(whip.name) })),
    },
  }));
};

export const getInitialSelections = () => ({
  mostCardsPlayers: [],
  mostSpadesPlayers: [],
  diamondTenPlayer: null,
  spadeTwoPlayer: null,
  spadeAcePlayer: null,
  heartAcePlayer: null,
  diamondAcePlayer: null,
  clubAcePlayer: null,
});

// For every scoring category: how often each player got it over all rounds.
// Sweeps (whips) are summed as points instead of counted per round.
export const getCardStats = (rounds) => {
  const players = [];
  rounds.forEach((round) =>
    round.players.forEach(({ name }) => {
      if (!players.includes(name)) players.push(name);
    })
  );

  const countRounds = (hasIt) =>
    Object.fromEntries(
      players.map((name) => [name, rounds.filter((round) => hasIt(round.details, name)).length])
    );

  const rows = [
    { key: 'mostCardsPlayers', counts: countRounds((d, name) => (d.mostCardsPlayers || []).includes(name)) },
    { key: 'mostSpadesPlayers', counts: countRounds((d, name) => (d.mostSpadesPlayers || []).includes(name)) },
    ...SPECIAL_CARDS.map((card) => ({
      key: card.id,
      counts: countRounds((d, name) => d[`${card.id}Player`] === name),
    })),
    {
      key: 'whips',
      counts: Object.fromEntries(
        players.map((name) => [
          name,
          rounds.reduce(
            (sum, round) => sum + (round.details.whips?.find((w) => w.name === name)?.points || 0),
            0
          ),
        ])
      ),
    },
  ];

  return { players, rows };
};

export const prepareChartData = (rounds, getRoundLabel = (n) => `Ronde ${n}`) => {
  const playerData = new Map();

  rounds.forEach((round, roundIndex) => {
    round.players.forEach((player) => {
      if (!playerData.has(player.name)) {
        playerData.set(player.name, {
          scores: Array(rounds.length).fill(0),
          color: getPlayerColor(playerData.size),
        });
      }
      playerData.get(player.name).scores[roundIndex] = player.score;
    });
  });

  return {
    labels: rounds.map((_, index) => getRoundLabel(index + 1)),
    datasets: Array.from(playerData, ([name, data]) => ({
      label: name,
      data: data.scores,
      borderColor: data.color,
      backgroundColor: `${data.color}33`,
      tension: 0.3,
      pointRadius: 5,
      pointHoverRadius: 8,
    })),
  };
};
