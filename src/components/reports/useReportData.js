// src/components/reports/useReportData.js
import { useMemo } from "react";
import {
  RELEVANT_STATUSES,
  STATUS_TO_TREMOR_COLOR,
  getFirstName,
  ANOMALY,
} from "./analyticsConfig";

const auxOf = (row) =>
  (row.break_usage || 0) + (row.lunch_usage || 0) + (row.brb_usage || 0);

// Transforms the raw metrics into chart-ready rows, chart configs, team totals
// and per-row anomaly flags. Pure data layer so ReportsPanel stays presentational.
export default function useReportData({ metrics, appliedUser, appliedStatus, hiddenCats }) {
  return useMemo(() => {
    const rawData = metrics?.data || [];
    const isSingle = !!appliedUser;
    const dataMap = {};

    rawData.forEach((curr) => {
      if (
        appliedStatus &&
        curr.status.toLowerCase() !== appliedStatus.toLowerCase()
      )
        return;
      const groupKey = isSingle
        ? new Date(curr.date).toISOString().split("T")[0]
        : curr.user_name;

      if (!dataMap[groupKey]) {
        dataMap[groupKey] = {
          index: isSingle
            ? new Date(curr.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })
            : getFirstName(curr.user_name),
          fullName: curr.user_name,
          userId: curr.user_id ?? null,
          dateLabel: isSingle
            ? new Date(curr.date).toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : null,
          name: getFirstName(curr.user_name),
          "Worked Hours": 0,
          "Total Overrate": 0,
          online_count: 0,
        };
        RELEVANT_STATUSES.forEach((st) => {
          dataMap[groupKey][`${st}_usage`] = 0;
          dataMap[groupKey][`${st}_overrate`] = 0;
          dataMap[groupKey][`${st}_count`] = 0;
        });
      }

      const rawStatus = curr.status.toLowerCase();
      const statusKey =
        rawStatus === "meeting" || rawStatus === "team"
          ? "team_meeting"
          : rawStatus;

      if (RELEVANT_STATUSES.includes(statusKey)) {
        dataMap[groupKey][`${statusKey}_usage`] += parseFloat(
          curr.total_minutes || 0,
        );
        const overVal = parseFloat(curr.overrate_minutes || 0);
        dataMap[groupKey][`${statusKey}_overrate`] += overVal;
        dataMap[groupKey]["Total Overrate"] += overVal;
        dataMap[groupKey][`${statusKey}_count`] += curr.occurrences || 0;
      } else if (statusKey === "online") {
        dataMap[groupKey]["online_count"] += curr.occurrences || 0;
      }

      dataMap[groupKey]["Worked Hours"] = isSingle
        ? curr.worked_hours || 0
        : dataMap[groupKey]["Worked Hours"] + (curr.worked_hours || 0);
    });

    const initialData = Object.values(dataMap);

    const getAvailableStatuses = (suffix) =>
      RELEVANT_STATUSES.filter((st) =>
        initialData.some((d) => d[`${st}_${suffix}`] > 0),
      );

    const usageVisible = getAvailableStatuses("usage");
    const overrateVisible = getAvailableStatuses("overrate");
    const hasWorked = initialData.some((d) => d["Worked Hours"] > 0);

    // Anomaly thresholds relative to the dataset average (adapts to the period).
    const n = initialData.length || 1;
    const avgOver =
      initialData.reduce((s, r) => s + (r["Total Overrate"] || 0), 0) / n;
    const avgAux = initialData.reduce((s, r) => s + auxOf(r), 0) / n;
    const flagRow = (r) => {
      const flags = [];
      const over = r["Total Overrate"] || 0;
      if (over >= ANOMALY.overrateFloorMin && over > ANOMALY.overrateFactor * avgOver)
        flags.push("High overrate");
      const aux = auxOf(r);
      if (aux >= ANOMALY.auxFloorMin && aux > ANOMALY.auxFactor * avgAux)
        flags.push("Excess aux time");
      return flags;
    };

    const finalChartData = initialData.map((item) => {
      const newItem = { ...item, _anomalies: flagRow(item), _aux: auxOf(item) };
      RELEVANT_STATUSES.forEach((st) => {
        if (hiddenCats.has(st)) {
          newItem[`${st}_usage`] = 0;
          newItem[`${st}_overrate`] = 0;
        }
      });
      return newItem;
    });

    const getChartConfig = (availableList, suffix) => ({
      cats: availableList.map((st) => `${st}_${suffix}`),
      cols: availableList.map((st) => STATUS_TO_TREMOR_COLOR[st] || "blue"),
    });

    const teamTotals = {
      workedHours: initialData.reduce((s, r) => s + (r["Worked Hours"] || 0), 0),
      overrate: initialData.reduce((s, r) => s + (r["Total Overrate"] || 0), 0),
      staff: initialData.length,
      flagged: finalChartData.filter((r) => r._anomalies.length > 0).length,
    };

    return {
      chartData: finalChartData,
      usageConfig: getChartConfig(usageVisible, "usage"),
      overrateConfig: getChartConfig(overrateVisible, "overrate"),
      usageVisibleStatuses: usageVisible,
      overrateVisibleStatuses: overrateVisible,
      isSingleUser: isSingle,
      hasWorkedHours: hasWorked,
      teamTotals,
    };
  }, [metrics, appliedUser, appliedStatus, hiddenCats]);
}
