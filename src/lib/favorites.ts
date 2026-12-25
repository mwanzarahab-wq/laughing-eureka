import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "funn_favorite_spots";
const CHANGE_EVENT = "funn-favorites-change";

function readFavorites(): number[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  const value: unknown = JSON.parse(stored);
  if (
    !Array.isArray(value) ||
    !value.every(
      (id: unknown) => typeof id === "number" && Number.isInteger(id) && id > 0,
    )
  ) {
    throw new Error("Saved places could not be read.");
  }
  return [...new Set(value.filter((id): id is number => typeof id === "number"))];
}

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      try {
        setFavoriteIds(readFavorites());
        setError(null);
      } catch {
        setError("Saved places could not be loaded from this device.");
      }
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const toggleFavorite = useCallback((id: number) => {
    try {
      const current = readFavorites();
      const next = current.includes(id)
        ? current.filter((favoriteId) => favoriteId !== id)
        : [...current, id];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setFavoriteIds(next);
      setError(null);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      setError("Could not save this place. Check your browser storage settings.");
    }
  }, []);

  return { favoriteIds, toggleFavorite, error };
}
