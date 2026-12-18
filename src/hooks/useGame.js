import { useState, useCallback } from 'react';
import {
  getInitialSelections,
  recalculateGame,
  renamePlayerInRounds,
  selectionsFromDetails,
} from '../utils/gameUtils';

export const useRoundSelections = (players) => {
  const [selections, setSelections] = useState(getInitialSelections());
  const [bonusPoints, setBonusPoints] = useState([]);

  const resetSelections = useCallback((details = null) => {
    setSelections(details ? selectionsFromDetails(details, players) : getInitialSelections());
    setBonusPoints(
      players.map((player) => ({
        name: player.name,
        points: details?.whips?.find((whip) => whip.name === player.name)?.points || 0,
      }))
    );
  }, [players]);

  // Tapping the selected player again clears the card
  const toggleCardPlayer = useCallback((player, fieldName) => {
    setSelections((prev) => ({
      ...prev,
      [fieldName]: prev[fieldName]?.name === player.name ? null : player,
    }));
  }, []);

  const togglePlayerInArray = useCallback((player, fieldName) => {
    setSelections((prev) => {
      const currentArray = prev[fieldName];
      const isSelected = currentArray.some((p) => p.name === player.name);

      return {
        ...prev,
        [fieldName]: isSelected
          ? currentArray.filter((p) => p.name !== player.name)
          : [...currentArray, player],
      };
    });
  }, []);

  const handleBonusPointsChange = useCallback((playerName, increment) => {
    setBonusPoints((prevPoints) =>
      prevPoints.map((point) =>
        point.name === playerName
          ? { ...point, points: Math.max(0, point.points + increment) }
          : point
      )
    );
  }, []);

  return {
    selections,
    bonusPoints,
    resetSelections,
    toggleCardPlayer,
    togglePlayerInArray,
    handleBonusPointsChange,
  };
};

// Returns null when the name is valid, otherwise an error code
const validatePlayerName = (name, players, ignoreName = null) => {
  if (name === '') return 'empty';
  if (players.some((player) => player.name === name && player.name !== ignoreName)) {
    return 'duplicate';
  }
  return null;
};

export const useGameActions = (players, rounds, setPlayers, setRounds, t) => {
  const restartGame = useCallback(() => {
    if (window.confirm(t('confirmRestart'))) {
      setPlayers([]);
      setRounds([]);
      return true;
    }
    return false;
  }, [setPlayers, setRounds, t]);

  const addPlayer = useCallback((rawName) => {
    const name = rawName.trim();
    const error = validatePlayerName(name, players);
    if (!error) {
      setPlayers([...players, { name, score: 0 }]);
    }
    return error;
  }, [players, setPlayers]);

  const renamePlayer = useCallback((oldName, rawName) => {
    const newName = rawName.trim();
    const error = validatePlayerName(newName, players, oldName);
    if (!error && newName !== oldName) {
      setPlayers(players.map((p) => (p.name === oldName ? { ...p, name: newName } : p)));
      setRounds(renamePlayerInRounds(rounds, oldName, newName));
    }
    return error;
  }, [players, rounds, setPlayers, setRounds]);

  const removePlayer = useCallback((name) => {
    if (window.confirm(t('confirmRemovePlayer', { name }))) {
      setPlayers(players.filter((player) => player.name !== name));
    }
  }, [players, setPlayers, t]);

  const applyRounds = useCallback((nextRounds) => {
    const game = recalculateGame(nextRounds, players);
    setRounds(game.rounds);
    setPlayers(game.players);
  }, [players, setPlayers, setRounds]);

  const addRound = useCallback((details) => {
    applyRounds([...rounds, { players: players.map(({ name }) => ({ name })), details }]);
  }, [applyRounds, rounds, players]);

  const updateRound = useCallback((index, details) => {
    applyRounds(rounds.map((round, i) => (i === index ? { ...round, details } : round)));
  }, [applyRounds, rounds]);

  return {
    restartGame,
    addPlayer,
    renamePlayer,
    removePlayer,
    addRound,
    updateRound,
  };
};

export const useModals = () => {
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [editingRoundIndex, setEditingRoundIndex] = useState(null);
  const [showRoundModal, setShowRoundModal] = useState(false);
  // null shows the chart, "stats" the card statistics, a number that round
  const [roundView, setRoundView] = useState(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const openScoreModal = useCallback((roundIndex = null) => {
    setEditingRoundIndex(roundIndex);
    setShowRoundModal(false);
    setShowScoreModal(true);
  }, []);

  const closeScoreModal = useCallback(() => {
    setShowScoreModal(false);
    // After editing, return to the round that was being edited
    if (editingRoundIndex !== null) {
      setRoundView(editingRoundIndex);
      setShowRoundModal(true);
    }
  }, [editingRoundIndex]);

  const openRoundModal = useCallback((roundIndex = null) => {
    setRoundView(roundIndex);
    setShowRoundModal(true);
  }, []);

  const closeRoundModal = useCallback(() => setShowRoundModal(false), []);
  const openSettingsModal = useCallback(() => setShowSettingsModal(true), []);
  const closeSettingsModal = useCallback(() => setShowSettingsModal(false), []);

  return {
    showScoreModal,
    editingRoundIndex,
    showRoundModal,
    roundView,
    setRoundView,
    showSettingsModal,
    openScoreModal,
    closeScoreModal,
    openRoundModal,
    closeRoundModal,
    openSettingsModal,
    closeSettingsModal,
  };
};
