// src/hooks/usePersistentState.js
import { useEffect, useState } from "react";

// useState that survives reloads through localStorage.
export const usePersistentState = (key, initialValue) => {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored === null ? initialValue : JSON.parse(stored);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable (private mode); the value just won't persist.
    }
  }, [key, value]);

  return [value, setValue];
};
