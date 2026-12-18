import React from "react";
import Modal from "react-bootstrap/Modal";
import { FaMoon, FaSun } from "react-icons/fa";
import { LANGUAGES } from "../constants/gameConfig";
import { useTranslation } from "../i18n/LanguageContext";
import PlayerManager from "./PlayerManager";

const OptionGroup = ({ label, options, value, onChange }) => (
  <div className="mb-4">
    <div className="section-title mb-2">{label}</div>
    <div className="option-group" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`btn btn-outline-dark ${value === option.value ? "active" : ""}`}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  </div>
);

const SettingsModal = ({
  show,
  handleClose,
  darkMode,
  setDarkMode,
  players,
  onRenamePlayer,
  onRemovePlayer,
}) => {
  const { t, language, setLanguage } = useTranslation();

  return (
    <Modal aria-labelledby="settings-modal-title" show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title id="settings-modal-title">{t("settings")}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <OptionGroup
          label={t("language")}
          value={language}
          onChange={setLanguage}
          options={LANGUAGES.map(({ code, label }) => ({ value: code, label }))}
        />
        <OptionGroup
          label={t("theme")}
          value={darkMode}
          onChange={setDarkMode}
          options={[
            { value: false, label: <><FaSun className="me-2" />{t("themeLight")}</> },
            { value: true, label: <><FaMoon className="me-2" />{t("themeDark")}</> },
          ]}
        />
        <div className="section-title mb-2">{t("players")}</div>
        <PlayerManager
          players={players}
          onRenamePlayer={onRenamePlayer}
          onRemovePlayer={onRemovePlayer}
        />
      </Modal.Body>

      <Modal.Footer>
        <button className="btn btn-secondary" onClick={handleClose}>
          {t("close")}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default SettingsModal;
