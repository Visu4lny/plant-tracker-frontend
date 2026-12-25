import { useEffect, useRef, useState } from "react";
import { drag, initialCrop, zoomOf, zoomTo, type Crop } from "../photoCrop";
import { cropToJpeg } from "../photoFile";
import "./PhotoFramer.css";

const ARROWS: Record<string, [right: number, down: number]> = {
  ArrowLeft: [-0.05, 0],
  ArrowRight: [0.05, 0],
  ArrowUp: [0, -0.05],
  ArrowDown: [0, 0.05]
};

interface PhotoFramerProps {
  image: HTMLImageElement;
  onDone: (photo: Blob) => void;
  onCancel: () => void;
}

/** Lets the user drag and zoom a photo until its frame shows the plant. */
export const PhotoFramer = ({ image, onDone, onCancel }: PhotoFramerProps) => {
  const size = { width: image.naturalWidth, height: image.naturalHeight };
  const [crop, setCrop] = useState(() => initialCrop(size));
  const [error, setError] = useState<string | null>(null);

  const dialog = useRef<HTMLDialogElement>(null);
  const finger = useRef<{ x: number, y: number }>(null); // While it is down

  useEffect(() => dialog.current?.showModal(), []);

  const handlePointerDown = (event: React.PointerEvent) => {
    if (!event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    finger.current = { x: event.clientX, y: event.clientY };
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || !finger.current) return;
    const { clientX: x, clientY: y, currentTarget: { clientWidth } } = event;
    const right = (x - finger.current.x) / clientWidth;
    const down = (y - finger.current.y) / clientWidth;
    finger.current = { x, y };
    setCrop(current => drag(size, current, right, down));
  }

  const handlePointerEnd = (event: React.PointerEvent) => {
    if (event.isPrimary) finger.current = null;
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault(); // The page would scroll
    setCrop(current => drag(size, current, ...arrow));
  }

  const handleDone = async () => {
    try {
      onDone(await cropToJpeg(image, crop));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save the photo");
    }
  }

  return (
    <dialog className="framer" ref={dialog} aria-labelledby="framer-title" onCancel={onCancel}>
      <h2 id="framer-title">Frame your plant</h2>
      <div
        className="framer-window"
        role="group"
        aria-label="Photo, which the arrow keys move"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={handleKeyDown}
      >
        <CroppedImage image={image} crop={crop} />
      </div>
      <label className="framer-zoom">
        Zoom
        <input
          type="range" min={1} max={4} step={0.01}
          value={zoomOf(size, crop)}
          onChange={(event) => setCrop(zoomTo(size, crop, Number(event.target.value)))}
        />
      </label>
      <div className="picture-preview">
        <div className="picture photo-frame"><CroppedImage image={image} crop={crop} /></div>
        <span className="board" />
      </div>
      <button type="button" className="button-primary" onClick={handleDone}>Use photo</button>
      <button type="button" onClick={onCancel}>Cancel</button>
      {error && <p className="error" role="alert">{error}</p>}
    </dialog>
  );
}

const CroppedImage = ({ image, crop }: { image: HTMLImageElement, crop: Crop }) => (
  <img
    src={image.src}
    alt=""
    style={{
      width: `${image.naturalWidth / crop.width * 100}%`,
      left: `${-crop.x / crop.width * 100}%`,
      top: `${-crop.y / crop.height * 100}%`
    }}
  />
)
