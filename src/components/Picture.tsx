import { useCallback, useState } from "react";
import { drawingOf } from "../illustrations/drawings";
import type { Thirst } from "../wateringSchedule";
import "./Picture.css";

interface PictureProps {
  illustration: string | null;
  photo?: Blob | null; // Shown instead of the illustration. Undefined while it loads
  thirst?: Thirst;
}

/** The photo or illustration of a plant. Hidden from screen readers, because the name is always next to it. */
export const Picture = ({ illustration, photo = null, thirst = 'none' }: PictureProps) => {
  const [brokenPhoto, setBrokenPhoto] = useState<Blob>();

  if (photo === null || photo === brokenPhoto) return (
    <svg className="picture" data-thirst={thirst} viewBox="0 0 120 150" fill="none" aria-hidden="true">
      {drawingOf(illustration).art}
    </svg>
  );

  return (
    <div className="picture photo-frame" data-thirst={thirst}>
      {photo && <BlobImage blob={photo} onError={() => setBrokenPhoto(photo)} />}
    </div>
  );
}

const BlobImage = ({ blob, onError }: { blob: Blob, onError: () => void }) => {
  const showBlob = useCallback((image: HTMLImageElement) => {
    const url = URL.createObjectURL(blob);
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  return <img ref={showBlob} alt="" onError={onError} />;
}
