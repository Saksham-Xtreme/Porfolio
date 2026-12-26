import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "saksham_windows";
const initialWindows = () => {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return {};
    const value = JSON.parse(saved);
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([, item]) => item && typeof item === "object").map(([id, item]) => [id, {
      id,
      open: Boolean(item.open),
      minimized: Boolean(item.minimized),
      z: Number.isFinite(Number(item.z)) ? Number(item.z) : 100,
      pos: { x: Number.isFinite(Number(item.pos?.x)) ? Number(item.pos.x) : 80, y: Number.isFinite(Number(item.pos?.y)) ? Number(item.pos.y) : 54 },
      origin: item.origin && Number.isFinite(Number(item.origin.x)) && Number.isFinite(Number(item.origin.y)) ? { x: Number(item.origin.x), y: Number(item.origin.y) } : undefined,
    }]));
  } catch {
    return {};
  }
};

export function useWindowManager() {
  const [windows, setWindows] = useState(initialWindows);
  const zIndex = useRef(Math.max(100, ...Object.values(windows).map((item) => Number(item?.z) || 0)));

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(windows)); } catch { /* Storage can be disabled. */ }
  }, [windows]);

  const openWindow = useCallback((id, origin) => {
    setWindows((current) => {
      const previous = current[id];
      return { ...current, [id]: { id, open: true, minimized: false, z: ++zIndex.current, pos: previous?.pos ?? { x: 80 + Object.keys(current).length * 28, y: 54 + Object.keys(current).length * 24 }, origin: origin ?? previous?.origin } };
    });
  }, []);
  const closeWindow = useCallback((id, origin) => setWindows((current) => ({ ...current, [id]: { ...current[id], open: false, minimized: false, origin: origin ?? current[id]?.origin } })), []);
  const minimizeWindow = useCallback((id, origin) => setWindows((current) => ({ ...current, [id]: { ...current[id], minimized: true, origin: origin ?? current[id]?.origin } })), []);
  const restoreWindow = useCallback((id, origin) => setWindows((current) => ({ ...current, [id]: { ...current[id], open: true, minimized: false, origin: origin ?? current[id]?.origin, z: ++zIndex.current } })), []);
  const focusWindow = useCallback((id) => setWindows((current) => current[id]?.z === zIndex.current ? current : ({ ...current, [id]: { ...current[id], z: ++zIndex.current } })), []);
  const savePosition = useCallback((id, pos) => setWindows((current) => ({ ...current, [id]: { ...current[id], pos } })), []);
  const minimizeAll = useCallback(() => setWindows((current) => Object.fromEntries(Object.entries(current).map(([id, win]) => [id, { ...win, minimized: win.open }]))), []);
  const closeTop = useCallback(() => setWindows((current) => {
    const top = Object.values(current).filter((win) => win.open && !win.minimized).sort((a, b) => b.z - a.z)[0];
    return top ? { ...current, [top.id]: { ...top, open: false } } : current;
  }), []);
  return { windows, openWindow, closeWindow, minimizeWindow, restoreWindow, focusWindow, savePosition, minimizeAll, closeTop };
}
