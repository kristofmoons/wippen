import React, { useState } from "react";
import Modal from "react-bootstrap/Modal";
import { useRoundSelections } from "../hooks/useGame";
import { useTranslation } from "../i18n/LanguageContext";
import { SPECIAL_CARDS } from "../constants/gameConfig";
import {
  createRoundDetails,
  getRoundPoints,
  validateSelections,
} from "../utils/gameUtils";

// A labelled row of player buttons; `isActive` decides which are pressed
const PlayerChipRow = ({ label, points, labelClassName, invalid, players, isActive, onToggle }) => (
  <div className={`card-row ${invalid ? "is-invalid" : ""}`}>
    <span className={`card-symbol ${labelClassName || ""}`}>
      {label}
      <small className="card-points">{points}</small>
    </span>
    <div className="player-chips" role="group" aria-label={label}>
      {players.map((player) => {
        const active = isActive(player);
        return (
          <button
            key={player.name}
            type="button"
            className={`btn btn-outline-dark player-chip ${active ? "active" : ""}`}
            aria-pressed={active}
            onClick={() => onToggle(player)}
          >
            {player.name}
          </button>
        );
      })}
    </div>
  </div>
);

const ScoreModal = ({ show, handleClose, players, onSave, initialDetails, title }) => {
  const { t } = useTranslation();
  const {
    selections,
    bonusPoints,
    resetSelections,
    toggleCardPlayer,
    togglePlayerInArray,
    handleBonusPointsChange,
  } = useRoundSelections(players);

  // Errors only show after the first save attempt, then update live
  const [attemptedSave, setAttemptedSave] = useState(false);
  const errors = attemptedSave ? validateSelections(selections) : {};

  const handleEnter = () => {
    setAttemptedSave(false);
    resetSelections(initialDetails);
  };

  const draftDetails = createRoundDetails(selections, bonusPoints);

  const fieldLabels = {
    mostCardsPlayers: t("mostCards"),
    mostSpadesPlayers: t("mostSpades"),
    ...Object.fromEntries(SPECIAL_CARDS.map((card) => [`${card.id}Player`, card.symbol])),
  };
  const missingFields = Object.keys(errors).map((field) => fieldLabels[field]);

  const handleSaveScores = () => {
    setAttemptedSave(true);
    if (Object.keys(validateSelections(selections)).length > 0) return;

    onSave(draftDetails);
    handleClose();
  };

  // Several players can be selected for a tie (worth 1 point each instead of 2)
  const renderMostRow = (fieldName, label) => (
    <PlayerChipRow
      label={label}
      points={t("mostPoints")}
      labelClassName="card-label-text"
      invalid={errors[fieldName]}
      players={players}
      isActive={(player) => selections[fieldName].some((p) => p.name === player.name)}
      onToggle={(player) => togglePlayerInArray(player, fieldName)}
    />
  );

  return (
    <Modal aria-labelledby="score-modal-title" show={show} onHide={handleClose} onEnter={handleEnter}>
      <Modal.Header closeButton>
        <Modal.Title id="score-modal-title">{title || t("addScoresTitle")}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <h6 className="section-title">{t("mostTitle")}</h6>
        {renderMostRow("mostCardsPlayers", t("mostCards"))}
        {renderMostRow("mostSpadesPlayers", t("mostSpades"))}

        <h6 className="section-title mt-4">{t("cardsHeld")}</h6>
        {SPECIAL_CARDS.map((card) => {
          const fieldName = `${card.id}Player`;
          return (
            <PlayerChipRow
              key={card.id}
              label={card.symbol}
              points={`+${card.points}`}
              labelClassName={card.red ? "card-red" : ""}
              invalid={errors[fieldName]}
              players={players}
              isActive={(player) => selections[fieldName]?.name === player.name}
              onToggle={(player) => toggleCardPlayer(player, fieldName)}
            />
          );
        })}

        <h6 className="section-title mt-4">{t("bonusTitle")}</h6>
        {players.map((player) => {
          const bonus = bonusPoints.find((p) => p.name === player.name)?.points || 0;
          return (
            <div key={player.name} className="bonus-row border-bottom">
              <span className="bonus-name">{player.name}</span>

              <div className="bonus-stepper">
                <button
                  type="button"
                  className="btn btn-outline-danger bonus-btn"
                  onClick={() => handleBonusPointsChange(player.name, -1)}
                  disabled={bonus === 0}
                  aria-label={t("decreaseBonus", { name: player.name })}
                >
                  −
                </button>
                <span className="bonus-count">{bonus}</span>
                <button
                  type="button"
                  className="btn btn-outline-success bonus-btn"
                  onClick={() => handleBonusPointsChange(player.name, 1)}
                  aria-label={t("increaseBonus", { name: player.name })}
                >
                  +
                </button>
              </div>

              <span className="round-points" title={t("pointsThisRound")}>
                +{getRoundPoints(player.name, draftDetails)}
              </span>
            </div>
          );
        })}
      </Modal.Body>

      <Modal.Footer>
        {missingFields.length > 0 && (
          <div className="missing-fields w-100" role="alert">
            {t("missingFields", { fields: missingFields.join(", ") })}
          </div>
        )}
        <button className="btn btn-secondary" onClick={handleClose}>
          {t("close")}
        </button>
        <button className="btn btn-primary" onClick={handleSaveScores}>
          {initialDetails ? t("saveChanges") : t("saveScores")}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default ScoreModal;
