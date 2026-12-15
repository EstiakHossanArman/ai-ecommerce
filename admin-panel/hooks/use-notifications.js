"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const PREF_KEY = "admin-notif-prefs";
export const NOTIFICATION_TYPES = [
  ["orders", "New orders"],
  ["payments", "Payments to verify"],
  ["returns", "Return requests"],
  ["stock", "Low stock alerts"],
];
const DEFAULT_PREFS = { orders: true, payments: true, returns: true, stock: true, desktop: false, toast: true };

function loadPrefs() {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREF_KEY) || "null") };
  } catch {
    return DEFAULT_PREFS;
  }
}

/** History and read state live in the database (shared across devices); only display options stay in this browser. */
export function useNotifications(intervalMs = 30000) {
  const [items, setItems] = useState([]);
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [ready, setReady] = useState(false);
  const known = useRef(null);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  useEffect(() => {
    setPrefs(loadPrefs());
    setReady(true);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/notifications", { cache: "no-store" });
      if (!response.ok) return;
      const { data = [] } = await response.json();
      setItems(data);
      const p = prefsRef.current;
      if (known.current) {
        const fresh = data.filter((n) => !known.current.has(n.id) && !n.resolved && p[n.type]);
        for (const n of fresh.slice(0, 3)) {
          if (p.toast) toast.info(n.title, { description: n.body });
          if (p.desktop && typeof Notification !== "undefined" && Notification.permission === "granted") new Notification(n.title, { body: n.body });
        }
      }
      known.current = new Set(data.map((n) => n.id));
    } catch {}
  }, []);

  useEffect(() => {
    if (!ready) return;
    refresh();
    const timer = setInterval(refresh, intervalMs);
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [ready, refresh, intervalMs]);

  const visible = items.filter((n) => prefs[n.type]);
  const unread = visible.filter((n) => !n.read && !n.resolved);

  const patch = async (payload) => {
    await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  };
  const markRead = (id) => {
    setItems((current) => current.map((n) => (n.id === id ? { ...n, read: true } : n)));
    patch({ ids: [id] });
  };
  const markAllRead = () => {
    setItems((current) => current.map((n) => ({ ...n, read: true })));
    patch({ all: true });
  };
  const setPref = async (key, value) => {
    if (key === "desktop" && value) {
      if (typeof Notification === "undefined") return toast.error("This browser does not support desktop notifications.");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return toast.error("Notification permission was not granted.");
    }
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    localStorage.setItem(PREF_KEY, JSON.stringify(next));
  };

  return { items: visible, unread, prefs, setPref, markRead, markAllRead, refresh };
}
