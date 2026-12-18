import React from "react";
import { SPECIAL_CARDS } from "../constants/gameConfig";
import { useTranslation } from "../i18n/LanguageContext";

const CardStats = ({ stats }) => {
  const { t } = useTranslation();

  const labels = {
    mostCardsPlayers: { text: t("mostCards") },
    mostSpadesPlayers: { text: t("mostSpades") },
    whips: { text: t("whips") },
    ...Object.fromEntries(SPECIAL_CARDS.map((card) => [card.id, { text: card.symbol, red: card.red }])),
  };

  return (
    <>
      <div className="table-responsive">
        <table className="table table-bordered card-stats">
          <thead>
            <tr>
              <th scope="col">{t("statsCategory")}</th>
              {stats.players.map((name) => (
                <th scope="col" key={name} className="text-center">{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.rows.map(({ key, counts }) => {
              const best = Math.max(...Object.values(counts));
              return (
                <tr key={key}>
                  <th scope="row" className={labels[key].red ? "card-red" : ""}>
                    {labels[key].text}
                  </th>
                  {stats.players.map((name) => {
                    const isBest = best > 0 && counts[name] === best;
                    return (
                      <td key={name} className={`text-center ${isBest ? "stats-best" : ""}`}>
                        {counts[name]}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-muted small mt-2 mb-0">{t("statsHint")}</p>
    </>
  );
};

export default CardStats;
