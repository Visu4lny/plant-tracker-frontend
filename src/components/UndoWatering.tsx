import { useEffect, useEffectEvent, useState } from "react";

const VISIBLE_MS = 10_000;

interface UndoWateringProps {
  plantName: string;
  onUndo: () => Promise<void>;
  onExpire: () => void;
}

/** Offers to undo a watering for a short time. */
export const UndoWatering = ({ plantName, onUndo, onExpire }: UndoWateringProps) => {
  const [undoing, setUndoing] = useState(false);
  const expire = useEffectEvent(onExpire);

  useEffect(() => {
    const timer = setTimeout(() => expire(), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

  const undo = async () => {
    setUndoing(true);
    await onUndo();
    setUndoing(false);
  }

  return (
    <div className="notice">
      <span>Watered {plantName}</span>
      <button onClick={undo} disabled={undoing}>Undo</button>
    </div>
  )
}
