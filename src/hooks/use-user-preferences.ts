"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { UserPreferences } from "@/lib/user-preferences";

const DEBOUNCE_MS = 300;

export function useUserPreferences() {
  const [prefs, setPrefs] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<Partial<UserPreferences> | null>(null);

  // Load on mount
  useEffect(() => {
    fetch("/api/user/preferences")
      .then((r) => r.json())
      .then((data: UserPreferences) => {
        setPrefs(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Flush pending changes
  const flush = useCallback(() => {
    if (!pendingRef.current) return;
    const payload = pendingRef.current;
    pendingRef.current = null;
    fetch("/api/user/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }, []);

  // Flush on unmount / page close
  useEffect(() => {
    const handleBeforeUnload = () => flush();
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      flush();
    };
  }, [flush]);

  // Update a preference key — optimistic + debounced PATCH
  const update = useCallback(
    (partial: Partial<UserPreferences>) => {
      // Optimistic update
      setPrefs((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          ...Object.fromEntries(
            Object.entries(partial).map(([key, value]) => [
              key,
              typeof value === "object" && value !== null && !Array.isArray(value)
                ? { ...((prev as Record<string, unknown>)[key] as object), ...value }
                : value,
            ]),
          ),
        } as UserPreferences;
      });

      // Queue for debounced save
      pendingRef.current = { ...pendingRef.current, ...partial };
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(flush, DEBOUNCE_MS);
    },
    [flush],
  );

  return { prefs, loading, update };
}
