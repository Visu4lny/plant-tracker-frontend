import { useEffect, useEffectEvent, useRef, useState } from "react";

/** Loads data now, on reload(), and each time the user returns to the app. */
export const useFreshData = <T>(load: () => Promise<T>) => {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const latestRequest = useRef(0);

  const reload = async () => {
    // Requests can overlap, and an older answer must not replace a newer one
    const request = ++latestRequest.current;
    try {
      const loaded = await load();
      if (request !== latestRequest.current) return;
      setData(loaded);
      setError(null);
    } catch (err) {
      if (request !== latestRequest.current) return;
      setError(err instanceof Error ? err.message : 'Loading failed');
    }
    setLoading(false);
  };

  const onReturn = useEffectEvent(reload);

  useEffect(() => {
    const reloadIfVisible = () => {
      if (document.visibilityState === 'visible') onReturn();
    };

    onReturn();
    window.addEventListener('focus', reloadIfVisible);
    // Phones don't send a focus event when switching between apps
    document.addEventListener('visibilitychange', reloadIfVisible);
    return () => {
      window.removeEventListener('focus', reloadIfVisible);
      document.removeEventListener('visibilitychange', reloadIfVisible);
    };
  }, []);

  return { data, setData, loading, error, setError, reload };
}
