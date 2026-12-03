// src/contexts/MyStatusContext.jsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";
import { useNotification } from "./NotificationContext";

const MyStatusContext = createContext(null);

const LOADER_ID = "status-update";

export const useMyStatus = () => {
  const context = useContext(MyStatusContext);
  if (!context) {
    throw new Error("useMyStatus must be used within a MyStatusProvider");
  }
  return context;
};

// Holds the signed-in user's own status so every part of the dashboard
// (the My Status tab and the sidebar) reads the same value.
export const MyStatusProvider = ({ children }) => {
  const { user, token, socket, can } = useAuth();
  const { showLoading, hideLoading, addNotification } = useNotification();
  const [status, setStatus] = useState("offline");
  const [lastUpdate, setLastUpdate] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const canUpdate = can("Update Status");

  useEffect(() => {
    if (!token || !canUpdate) return undefined;

    let cancelled = false;

    const load = async () => {
      try {
        const response = await api.getMyStatus(token);
        if (cancelled || !response.success || !response.status) return;

        setStatus(response.status.current_status || "offline");
        setLastUpdate(response.status.last_update);
        setIsLoaded(true);
      } catch (error) {
        console.error("Error loading status:", error);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [token, canUpdate]);

  // Resolves to true when the server accepted the change.
  const changeStatus = useCallback(
    async (newStatus) => {
      showLoading(LOADER_ID, "Status Sync", "Updating your status live...");
      setIsUpdating(true);

      try {
        const response = await api.updateStatus(token, newStatus);
        if (!response.success) {
          addNotification(
            "Status not updated",
            "We couldn't change your status. Please try again.",
            "error",
          );
          return false;
        }

        const now = new Date().toISOString();
        setStatus(newStatus);
        setLastUpdate(now);
        socket?.emit("update_status_live", {
          user_id: user?.user_id,
          status: newStatus,
          name: user?.nombre,
          last_update: now,
        });
        return true;
      } catch (error) {
        console.error("Error updating status:", error);
        addNotification(
          "Status not updated",
          "We couldn't change your status. Please try again.",
          "error",
        );
        return false;
      } finally {
        setIsUpdating(false);
        hideLoading(LOADER_ID);
      }
    },
    [token, socket, user, showLoading, hideLoading, addNotification],
  );

  const value = useMemo(
    () => ({ status, lastUpdate, isLoaded, isUpdating, changeStatus }),
    [status, lastUpdate, isLoaded, isUpdating, changeStatus],
  );

  return (
    <MyStatusContext.Provider value={value}>{children}</MyStatusContext.Provider>
  );
};
