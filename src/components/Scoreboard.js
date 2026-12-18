import React from "react";
import { FaCrown } from "react-icons/fa";
import { getRoundPoints } from "../utils/gameUtils";
import { useTranslation } from "../i18n/LanguageContext";

const Scoreboard = ({ players, rounds }) => {
  const { t } = useTranslation();

  const lastRound = rounds[rounds.length - 1];
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const topScore = sortedPlayers[0]?.score ?? 0;
  const isLeader = (player) => rounds.length > 0 && topScore > 0 && player.score === topScore;

  const getLastRoundPoints = (name) =>
    lastRound?.players.some((p) => p.name === name)
      ? `+${getRoundPoints(name, lastRound.details)}`
      : "–";

  return (
    <table className="table table-striped scoreboard">
      <thead>
        <tr>
          <th scope="col">{t("name")}</th>
          {lastRound && (
            <th scope="col" className="text-center">{t("lastRound")}</th>
          )}
          <th scope="col" className="text-center">{t("score")}</th>
        </tr>
      </thead>
      <tbody>
        {sortedPlayers.map((player) => (
          <tr key={player.name} className={isLeader(player) ? "leader-row" : ""}>
            <td>
              {isLeader(player) && (
                <FaCrown className="leader-icon me-2" title={t("leader")} aria-label={t("leader")} />
              )}
              {player.name}
            </td>
            {lastRound && (
              <td className="text-center text-muted">{getLastRoundPoints(player.name)}</td>
            )}
            <td className="text-center score-cell">{player.score}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default Scoreboard;
