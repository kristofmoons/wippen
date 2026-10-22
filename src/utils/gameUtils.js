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

export const calculatePlayerScore = (player, selections, bonusPoints) => {
  const selectionPoints = ['mostCardsPlayers', 'mostSpadesPlayers'].reduce(
    (points, field) => selections[field].some(({ name }) => name === player.name)
      ? points + (selections[field].length > 1 ? 1 : 2)
      : points,
    0
  );
  const cardPoints = SPECIAL_CARDS.reduce(
    (points, { id, points: value }) =>
      selections[`${id}Player`]?.name === player.name ? points + value : points,
    0
  );
  const bonus = bonusPoints.find(({ name }) => name === player.name)?.points || 0;

  return player.score + selectionPoints + cardPoints + bonus;
};

export const createRoundDetails = (updatedPlayers, selections, bonusPoints) => {
  return {
    players: updatedPlayers,
    details: {
      mostCardsPlayers: selections.mostCardsPlayers.map((p) => p.name),
      mostSpadesPlayers: selections.mostSpadesPlayers.map((p) => p.name),
      ...Object.fromEntries(SPECIAL_CARDS.map(({ id }) => [
        `${id}Player`,
        selections[`${id}Player`]?.name || null,
      ])),
      whips: bonusPoints.filter((point) => point.points > 0),
    },
  };
};

export const validateSelections = (selections) => {
  const errors = {};

  if (selections.mostCardsPlayers.length === 0) errors.mostCardsPlayers = true;
  if (selections.mostSpadesPlayers.length === 0) errors.mostSpadesPlayers = true;
  if (!selections.diamondTenPlayer) errors.diamondTenPlayer = true;
  if (!selections.spadeTwoPlayer) errors.spadeTwoPlayer = true;
  if (!selections.spadeAcePlayer) errors.spadeAcePlayer = true;
  if (!selections.heartAcePlayer) errors.heartAcePlayer = true;
  if (!selections.diamondAcePlayer) errors.diamondAcePlayer = true;
  if (!selections.clubAcePlayer) errors.clubAcePlayer = true;

  return errors;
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

export const prepareChartData = (rounds) => {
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
    labels: rounds.map((_, index) => `Ronde ${index + 1}`),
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
