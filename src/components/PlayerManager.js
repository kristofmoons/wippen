import React, { useState } from "react";
import { FaCheck, FaPen, FaTimes, FaTrash } from "react-icons/fa";
import { useTranslation } from "../i18n/LanguageContext";

export const getNameErrorMessage = (error, name, t) =>
  error === "duplicate" ? t("errorDuplicateName", { name }) : t("errorEmptyName");

const PlayerManager = ({ players, onRenamePlayer, onRemovePlayer }) => {
  const { t } = useTranslation();
  const [editingName, setEditingName] = useState(null);
  const [draftName, setDraftName] = useState("");
  const [renameError, setRenameError] = useState(null);

  const startEditing = (name) => {
    setEditingName(name);
    setDraftName(name);
    setRenameError(null);
  };

  const stopEditing = () => {
    setEditingName(null);
    setRenameError(null);
  };

  const submitRename = (e) => {
    e.preventDefault();
    const error = onRenamePlayer(editingName, draftName);
    if (error) {
      setRenameError(error);
    } else {
      stopEditing();
    }
  };

  if (players.length === 0) {
    return <p className="text-muted mb-0">{t("noPlayers")}</p>;
  }

  return (
    <ul className="list-group player-list">
      {players.map((player) => (
        <li key={player.name} className="list-group-item">
          {editingName === player.name ? (
            <form className="rename-form" onSubmit={submitRename}>
              <input
                type="text"
                className={`form-control ${renameError ? "is-invalid" : ""}`}
                value={draftName}
                onChange={(e) => {
                  setDraftName(e.target.value);
                  setRenameError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    // Cancel the rename without closing the settings modal
                    e.stopPropagation();
                    stopEditing();
                  }
                }}
                aria-label={t("renamePlayer", { name: player.name })}
                autoFocus
              />
              <button type="submit" className="btn btn-primary icon-btn" aria-label={t("save")}>
                <FaCheck />
              </button>
              <button
                type="button"
                className="btn btn-secondary icon-btn"
                onClick={stopEditing}
                aria-label={t("cancel")}
              >
                <FaTimes />
              </button>
              {renameError && (
                <div className="invalid-feedback d-block w-100">
                  {getNameErrorMessage(renameError, draftName.trim(), t)}
                </div>
              )}
            </form>
          ) : (
            <div className="d-flex align-items-center">
              <span className="flex-grow-1 text-truncate">{player.name}</span>
              <button
                type="button"
                className="btn btn-link row-action"
                onClick={() => startEditing(player.name)}
                aria-label={t("renamePlayer", { name: player.name })}
                title={t("renamePlayer", { name: player.name })}
              >
                <FaPen />
              </button>
              <button
                type="button"
                className="btn btn-link row-action row-action-danger"
                onClick={() => onRemovePlayer(player.name)}
                aria-label={t("removePlayer", { name: player.name })}
                title={t("removePlayer", { name: player.name })}
              >
                <FaTrash />
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
};

export default PlayerManager;
