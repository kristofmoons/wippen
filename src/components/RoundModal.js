import React from "react";
import Modal from "react-bootstrap/Modal";
import { FaPen } from "react-icons/fa";
import ScoreChart from "./ScoreChart";
import { SPECIAL_CARDS } from "../constants/gameConfig";
import { getCardStats, getRoundPoints } from "../utils/gameUtils";
import CardStats from "./CardStats";
import { useTranslation } from "../i18n/LanguageContext";

const RoundModal = ({
  show,
  handleClose,
  rounds,
  roundView,
  setRoundView,
  onEditRound,
}) => {
  const { t } = useTranslation();
  const showStats = roundView === "stats";
  const selectedRound = typeof roundView === "number" ? rounds[roundView] : null;
  const showChart = !showStats && !selectedRound;

  const handleRoundChange = (e) => {
    const value = e.target.value;
    if (value === "chart") setRoundView(null);
    else if (value === "stats") setRoundView("stats");
    else setRoundView(parseInt(value, 10));
  };

  const getDetailRows = (details) => [
    { key: "mostCards", label: t("mostCards"), value: (details.mostCardsPlayers || []).join(", ") },
    { key: "mostSpades", label: t("mostSpades"), value: (details.mostSpadesPlayers || []).join(", ") },
    ...SPECIAL_CARDS.map((card) => ({
      key: card.id,
      label: card.symbol,
      red: card.red,
      value: details[`${card.id}Player`],
    })),
  ];

  return (
    <Modal aria-labelledby="round-modal-title" show={show} onHide={handleClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title id="round-modal-title">{t("roundsOverview")}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="form-group">
          <label htmlFor="roundSelect">{t("selectRoundOrChart")}</label>
          <select
            id="roundSelect"
            className="form-control"
            onChange={handleRoundChange}
            value={showChart ? "chart" : roundView}
          >
            <option value="chart">{t("chartOption")}</option>
            <option value="stats">{t("statsOption")}</option>
            <option value="" disabled>
              {t("roundsSeparator")}
            </option>
            {rounds.map((_, index) => (
              <option key={index} value={index}>
                {t("round", { n: index + 1 })}
              </option>
            ))}
          </select>
        </div>

        {showChart && (
          <div className="mt-4">
            {rounds.length > 0 ? (
              <ScoreChart rounds={rounds} />
            ) : (
              <div className="alert alert-info">{t("noRoundsForChart")}</div>
            )}
          </div>
        )}

        {showStats && (
          <div className="mt-4">
            {rounds.length > 0 ? (
              <CardStats stats={getCardStats(rounds)} />
            ) : (
              <div className="alert alert-info">{t("noRoundsForStats")}</div>
            )}
          </div>
        )}

        {selectedRound?.players && (
          <div className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h5 className="mb-0">{t("round", { n: roundView + 1 })}</h5>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => onEditRound(roundView)}
              >
                <FaPen className="me-1" />
                {t("edit")}
              </button>
            </div>

            <table className="table table-bordered table-hover">
              <thead>
                <tr>
                  <th scope="col">{t("name")}</th>
                  <th scope="col" className="text-center">{t("thisRound")}</th>
                  <th scope="col" className="text-center">{t("total")}</th>
                </tr>
              </thead>
              <tbody>
                {selectedRound.players.map((player) => (
                  <tr key={player.name}>
                    <td>{player.name}</td>
                    <td className="text-center">
                      +{getRoundPoints(player.name, selectedRound.details)}
                    </td>
                    <td className="text-center">{player.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4">
              <h5 className="text-center">{t("details")}</h5>
              <ul className="list-group">
                {getDetailRows(selectedRound.details).map((row) => (
                  <li
                    key={row.key}
                    className="list-group-item d-flex justify-content-between"
                  >
                    <span className={row.red ? "card-red" : ""}>{row.label}</span>
                    <span>{row.value || "-"}</span>
                  </li>
                ))}

                <li className="list-group-item">
                  <h6 className="text-center">{t("whips")}</h6>
                  <div>
                    {selectedRound.details.whips?.length > 0 ? (
                      selectedRound.details.whips.map((whip) => (
                        <div
                          key={whip.name}
                          className="d-flex justify-content-between px-3"
                        >
                          <span>{whip.name}</span>
                          <span>{whip.points}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-muted text-center">{t("noBonus")}</div>
                    )}
                  </div>
                </li>
              </ul>
            </div>
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        <button className="btn btn-secondary" onClick={handleClose}>
          {t("close")}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default RoundModal;
