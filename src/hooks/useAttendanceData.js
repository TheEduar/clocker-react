// src/hooks/useAttendanceData.js
import { useMemo } from "react";
import {
  RELEVANT_STATUSES,
  STATUS_TO_TREMOR_COLOR,
} from "../components/reports/analyticsConfig";

// The backend labels team meetings inconsistently; fold both into one key.
const normalizeStatus = (raw) => {
  const status = raw.toLowerCase();
  return status === "meeting" || status === "team" ? "team_meeting" : status;
};

/**
 * Shapes the raw per-status rows into chart-ready data for My Attendance:
 * daily rows for the stacked usage bars and the payroll area, plus a per-status
 * overrate ranking. Hidden/filtered statuses are zeroed (not removed) so the
 * usage bars animate smoothly.
 */
export const useAttendanceData = (metrics, appliedStatus, hiddenCats) =>
  useMemo(() => {
    const rawData = metrics?.data || [];
    const dateMap = {};

    rawData.forEach((curr) => {
      const dateKey = new Date(curr.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      if (!dateMap[dateKey]) {
        dateMap[dateKey] = {
          date: dateKey,
          "Worked Hours": 0,
          "Total Overrate": 0,
          online_count: 0,
        };
        RELEVANT_STATUSES.forEach((st) => {
          dateMap[dateKey][`${st}_usage`] = 0;
          dateMap[dateKey][`${st}_overrate`] = 0;
          dateMap[dateKey][`${st}_count`] = 0;
        });
      }

      const statusKey = normalizeStatus(curr.status);
      if (RELEVANT_STATUSES.includes(statusKey)) {
        const overrate = parseFloat(curr.overrate_minutes || 0);
        dateMap[dateKey][`${statusKey}_usage`] += parseFloat(
          curr.total_minutes || 0,
        );
        dateMap[dateKey][`${statusKey}_overrate`] += overrate;
        dateMap[dateKey][`${statusKey}_count`] += curr.occurrences || 0;
        dateMap[dateKey]["Total Overrate"] += overrate;
      } else if (statusKey === "online") {
        dateMap[dateKey]["online_count"] += curr.occurrences || 0;
      }
      dateMap[dateKey]["Worked Hours"] = Math.max(
        dateMap[dateKey]["Worked Hours"],
        curr.worked_hours || 0,
      );
    });

    const initialData = Object.values(dateMap);

    // Statuses with real data in the period (or the one being filtered).
    const visibleStatuses = RELEVANT_STATUSES.filter(
      (st) =>
        initialData.some((d) => d[`${st}_usage`] > 0) || appliedStatus === st,
    );

    const chartData = initialData.map((item) => {
      const row = { ...item };
      RELEVANT_STATUSES.forEach((st) => {
        if (hiddenCats.has(st) || (appliedStatus && appliedStatus !== st)) {
          row[`${st}_usage`] = 0;
        }
      });
      return row;
    });

    const usageConfig = {
      cats: visibleStatuses.map((st) => `${st}_usage`),
      cols: visibleStatuses.map((st) => STATUS_TO_TREMOR_COLOR[st] || "blue"),
    };

    // Total excess time per status across the period, highest first.
    const overrateByStatus = visibleStatuses
      .filter((st) => !appliedStatus || appliedStatus === st)
      .map((st) => ({
        status: st,
        total: initialData.reduce((sum, d) => sum + (d[`${st}_overrate`] || 0), 0),
      }))
      .filter((row) => row.total > 0)
      .sort((a, b) => b.total - a.total);

    return { chartData, usageConfig, visibleStatuses, overrateByStatus };
  }, [metrics, appliedStatus, hiddenCats]);
