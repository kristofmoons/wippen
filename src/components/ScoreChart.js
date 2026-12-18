import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { prepareChartData } from "../utils/gameUtils";
import { useTranslation } from "../i18n/LanguageContext";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const getChartOptions = (isDarkMode, t) => {
  const textColor = isDarkMode ? "#ffffff" : "#5D4037";
  const gridColor = isDarkMode
    ? "rgba(255, 255, 255, 0.1)"
    : "rgba(93, 64, 55, 0.15)";

  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: textColor,
        },
      },
      title: {
        display: true,
        text: t("chartTitle"),
        font: { size: 18 },
        color: textColor,
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            t("chartPoints", { name: context.dataset.label || "", n: context.parsed.y }),
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: t("chartYAxis"),
          color: textColor,
        },
        ticks: {
          color: textColor,
        },
        grid: {
          color: gridColor,
        },
      },
      x: {
        title: {
          display: true,
          text: t("chartXAxis"),
          color: textColor,
        },
        ticks: {
          color: textColor,
        },
        grid: {
          color: gridColor,
        },
      },
    },
  };
};

const ScoreChart = ({ rounds }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { t } = useTranslation();
  const chartData = prepareChartData(rounds, (n) => t("round", { n }));

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.body.classList.contains("dark-mode"));
    };

    checkDarkMode();

    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="chart-container" style={{ height: "400px" }}>
      <Line data={chartData} options={getChartOptions(isDarkMode, t)} />
    </div>
  );
};

export default ScoreChart;


