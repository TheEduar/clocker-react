// components/admin/HistoryPanel.jsx
import { useState, useEffect, useRef, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";
import { formatDuration, formatDateTime, shortenName } from "../../utils/formatters";
import { STATUS_CONFIG } from "../layout/statusConfig";
import FilterBar from "./FilterBar";
import StatusBadge from "../common/StatusBadge";
import Pagination from "../common/Pagination";
import { useNotification } from "../../contexts/NotificationContext";
import { staggerContainer, historyRowVariants } from "../common/animations";

const containerVariants = staggerContainer(0.08);

// Mirrors StatusBadge's normalization so the timeline dot shares its colors.
const statusConfigFor = (status) => {
  let key = status ? status.trim().toLowerCase() : "offline";
  if (key === "meeting" || key === "team") key = "team_meeting";
  return STATUS_CONFIG[key] || STATUS_CONFIG.default;
};

const HistoryTimelineItem = memo(({ record, isLast }) => {
  const config = statusConfigFor(record.status);
  return (
    <motion.li
      variants={historyRowVariants}
      layout
      className="relative flex gap-4 border-b border-vgsgray/40 py-4 first:pt-0 last:border-b-0 last:pb-0"
    >
      <div className="flex flex-col items-center">
        <span
          className={`mt-1 h-3 w-3 shrink-0 rounded-full border ${config.classes}`}
        />
        {!isLast && <span className="mt-1 w-px flex-1 bg-vgsgray/30" />}
      </div>

      <div className="flex flex-1 justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p
            title={record.nombre}
            className="font-medium capitalize text-vgsblack"
          >
            {shortenName(record.nombre)}
          </p>
          <StatusBadge status={record.status} />
        </div>

        <div className="flex flex-wrap items-center gap-x-2 text-xs text-vgsblack/60">
          <span className="tabular-nums">
            {formatDateTime(record.started_at)}
          </span>
          <span className="text-vgsblack/30">&rarr;</span>
          {record.ended_at ? (
            <span className="tabular-nums">
              {formatDateTime(record.ended_at)}
            </span>
          ) : (
            <span className="font-medium text-green-600">In progress</span>
          )}
          {record.duration_minutes !== null && (
            <>
              <span className="text-vgsblack/30">&middot;</span>
              <span className="tabular-nums">
                {formatDuration(record.duration_minutes)}
              </span>
            </>
          )}
        </div>
      </div>
    </motion.li>
  );
});

HistoryTimelineItem.displayName = "HistoryTimelineItem";

const EmptyHistoryState = () => (
  <motion.div
    variants={historyRowVariants}
    className="rounded-xl border-2 border-dashed border-vgsgray/40 bg-vgsgray/10 py-16 text-center text-vgsblack/60"
  >
    No records found
  </motion.div>
);

const HistoryPanel = ({ token }) => {
  const { showLoading, hideLoading } = useNotification();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [meta, setMeta] = useState({ total_records: 0, total_pages: 0 });
  const [filters, setFilters] = useState({
    nombre: "",
    cedula: "",
    estado: "",
    fechaInicio: null,
    fechaFin: null,
  });
  const [debouncedFilters, setDebouncedFilters] = useState(filters);

  const cache = useRef({});
  const ITEMS_PER_PAGE = 10;

  const handleFilterChange = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({
      nombre: "",
      cedula: "",
      estado: "",
      fechaInicio: null,
      fechaFin: null,
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [filters]);

  useEffect(() => {
    const loadHistory = async () => {
      const filterKey = JSON.stringify(debouncedFilters);

      if (cache.current[filterKey]?.[currentPage]) {
        const cachedResponse = cache.current[filterKey][currentPage];
        setHistory(cachedResponse.history);
        setMeta(cachedResponse.meta);
        setLoading(false);
        return;
      }

      const loaderId = "fetch-history";
      showLoading(loaderId, "History", "Searching records...");
      setLoading(true);

      try {
        const params = {
          nombre: debouncedFilters.nombre || null,
          cedula: debouncedFilters.cedula || null,
          estado: debouncedFilters.estado || null,
          start_date: debouncedFilters.fechaInicio?.toISOString() || null,
          end_date: debouncedFilters.fechaFin?.toISOString() || null,
          page: currentPage,
          limit: ITEMS_PER_PAGE,
        };

        const cleanParams = Object.fromEntries(
          Object.entries(params).filter(
            ([, v]) => v !== null && v !== "" && v !== undefined,
          ),
        );

        const response = await api.getHistory(token, cleanParams);

        if (response.success) {
          const historyList = response.history || response.data || [];
          const rawMeta = response.meta || response.pagination || {};
          const totalRecords =
            rawMeta.total_records ??
            rawMeta.totalRecords ??
            rawMeta.total ??
            rawMeta.count ??
            historyList.length;

          const totalPages =
            rawMeta.total_pages ??
            rawMeta.totalPages ??
            rawMeta.pages ??
            (totalRecords > 0 ? Math.ceil(totalRecords / ITEMS_PER_PAGE) : 1);

          const data = {
            history: historyList,
            meta: {
              total_records: Number(totalRecords) || historyList.length,
              total_pages: Number(totalPages) || 1,
            },
          };
          setHistory(data.history);
          setMeta(data.meta);
          if (!cache.current[filterKey]) cache.current[filterKey] = {};
          cache.current[filterKey][currentPage] = data;
        }
      } catch (error) {
        console.error("Error loading history:", error);
      } finally {
        setLoading(false);
        hideLoading(loaderId);
      }
    };
    loadHistory();
  }, [debouncedFilters, currentPage, token, showLoading, hideLoading]);

  return (
    <section className="space-y-6">
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        onClear={handleClearFilters}
        showStatusFilter={true}
        showDateFilter={true}
      />

      <main className="min-h-125">
        {loading ? (
          <div className="py-12 text-center text-sm text-vgsblack/50">
            Fetching history records...
          </div>
        ) : (
          <div className="flex flex-col space-y-4">
            <AnimatePresence mode="wait">
              {history.length > 0 ? (
                <motion.ol
                  key={`${JSON.stringify(debouncedFilters)}-${currentPage}`}
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="rounded-xl border border-vgsgray/30 bg-vgswhite p-5 shadow-xs"
                >
                  {history.map((record, index) => (
                    <HistoryTimelineItem
                      key={record.history_id}
                      record={record}
                      isLast={index === history.length - 1}
                    />
                  ))}
                </motion.ol>
              ) : (
                <EmptyHistoryState key="empty" />
              )}
            </AnimatePresence>

            {history.length > 0 && (
              <footer className="pt-4">
                <Pagination
                  currentPage={currentPage}
                  totalPages={meta.total_pages || 1}
                  onPageChange={setCurrentPage}
                  totalRecords={meta.total_records}
                  currentCount={history.length}
                  unit="records"
                />
              </footer>
            )}
          </div>
        )}
      </main>
    </section>
  );
};

export default HistoryPanel;
