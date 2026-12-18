import React, { useEffect, useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { FaCog, FaMoon, FaSun } from 'react-icons/fa';
import useLocalStorageState from 'use-local-storage-state';

import ScoreModal from '../components/ScoreModal';
import RoundModal from '../components/RoundModal';
import SettingsModal from '../components/SettingsModal';
import Scoreboard from '../components/Scoreboard';
import { getNameErrorMessage } from '../components/PlayerManager';
import { useGameActions, useModals } from '../hooks/useGame';
import { useTranslation } from '../i18n/LanguageContext';
import { STORAGE_KEYS } from '../constants/gameConfig';
import '../assets/styles/App.css';
import '../assets/styles/DarkMode.css';

const getSystemDarkModePreference = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const MainPage = () => {
  const { t } = useTranslation();
  const [players, setPlayers] = useLocalStorageState(STORAGE_KEYS.PLAYERS, { defaultValue: [] });
  const [rounds, setRounds] = useLocalStorageState(STORAGE_KEYS.ROUNDS, { defaultValue: [] });
  const [darkMode, setDarkMode] = useLocalStorageState(STORAGE_KEYS.DARK_MODE, {
    defaultValue: getSystemDarkModePreference(),
  });
  const [newPlayerName, setNewPlayerName] = useState('');
  const [addPlayerError, setAddPlayerError] = useState(null);

  const {
    restartGame,
    addPlayer,
    renamePlayer,
    removePlayer,
    addRound,
    updateRound,
  } = useGameActions(players, rounds, setPlayers, setRounds, t);

  const {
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
  } = useModals();

  const editingRound = editingRoundIndex !== null ? rounds[editingRoundIndex] : null;

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
    document.documentElement.classList.toggle('dark-mode', darkMode);
  }, [darkMode]);

  const handleAddPlayer = (e) => {
    e.preventDefault();
    const error = addPlayer(newPlayerName);
    setAddPlayerError(error);
    if (!error) setNewPlayerName('');
  };

  return (
    <div className="container pt-5">
      <h1 className="text-center mb-4">Wippen Score Tracker</h1>

      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-0">{t('scoreboard')}</h5>
            {rounds.length > 0 && (
              <small className="header-subtitle">{t('roundsPlayed', { n: rounds.length })}</small>
            )}
          </div>
          <div className="d-flex">
            <button
              className="btn btn-outline-dark me-2"
              onClick={openSettingsModal}
              aria-label={t('settings')}
              title={t('settings')}
            >
              <FaCog />
            </button>
            <button
              className="btn btn-outline-dark me-2"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={t('toggleTheme')}
              title={t('toggleTheme')}
            >
              {darkMode ? <FaSun /> : <FaMoon />}
            </button>
            <button className="btn btn-outline-danger" onClick={restartGame}>
              {t('restartGame')}
            </button>
          </div>
        </div>

        <form onSubmit={handleAddPlayer}>
          <div className="input-group mb-3">
            <input
              type="text"
              className={`form-control ${addPlayerError ? 'is-invalid' : ''}`}
              name="playerName"
              placeholder={t('addPlayerPlaceholder')}
              aria-label={t('addPlayerPlaceholder')}
              autoComplete="off"
              value={newPlayerName}
              onChange={(e) => {
                setNewPlayerName(e.target.value);
                setAddPlayerError(null);
              }}
            />
            <div className="input-group-append">
              <button className="btn btn-primary" type="submit">
                {t('add')}
              </button>
            </div>
            {addPlayerError && (
              <div className="invalid-feedback">
                {getNameErrorMessage(addPlayerError, newPlayerName.trim(), t)}
              </div>
            )}
          </div>
        </form>

        <div className="card-body">
          {players.length > 0 ? (
            <Scoreboard players={players} rounds={rounds} />
          ) : (
            <p className="text-center text-muted">{t('noPlayers')}</p>
          )}
        </div>

        <div className="card-footer">
          <div className="d-flex justify-content-between">
            <button className="btn btn-secondary" onClick={() => openRoundModal()}>
              {t('viewRounds')}
            </button>
            <button
              className="btn btn-primary"
              onClick={() => openScoreModal()}
              disabled={players.length < 2}
            >
              {t('nextRound')}
            </button>
          </div>
          {players.length < 2 && (
            <div className="text-muted text-end small mt-2">{t('minPlayersHint')}</div>
          )}
        </div>
      </div>

      <ScoreModal
        show={showScoreModal}
        handleClose={closeScoreModal}
        players={editingRound ? editingRound.players : players}
        initialDetails={editingRound?.details}
        title={editingRound ? t('editRoundTitle', { n: editingRoundIndex + 1 }) : undefined}
        onSave={(details) =>
          editingRound ? updateRound(editingRoundIndex, details) : addRound(details)
        }
      />

      <RoundModal
        show={showRoundModal}
        handleClose={closeRoundModal}
        rounds={rounds}
        roundView={roundView}
        setRoundView={setRoundView}
        onEditRound={openScoreModal}
      />

      <SettingsModal
        show={showSettingsModal}
        handleClose={closeSettingsModal}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        players={players}
        onRenamePlayer={renamePlayer}
        onRemovePlayer={removePlayer}
      />
    </div>
  );
};

export default MainPage;
