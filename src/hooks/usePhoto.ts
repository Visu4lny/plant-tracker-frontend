import { useEffect, useState } from "react";
import { plantsApi } from "../api";
import type { Plant } from "../types";

/** The photo of a plant: undefined while it loads, and null without one or when loading failed. */
export const usePhoto = ({ id, photoId }: Plant) => {
  const [loaded, setLoaded] = useState<{ photoId: string, photo: Blob | null }>();

  useEffect(() => {
    if (!photoId) return;
    let current = true;
    plantsApi.getPhoto(id, photoId)
      .catch(() => null)
      .then(photo => {
        if (current) setLoaded({ photoId, photo });
      });
    return () => { current = false; };
  }, [id, photoId]);

  if (!photoId) return null;
  return loaded?.photoId === photoId ? loaded.photo : undefined;
}
