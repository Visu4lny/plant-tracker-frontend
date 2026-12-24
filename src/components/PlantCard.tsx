import { useState } from "react";
import type { Plant } from "../types";
import { formatWatering } from "../formatWatering";
import { daysUntilDue, formatDue } from "../wateringSchedule";
import "./PlantCard.css"

interface PlantCardProps {
  plant: Plant;
  householdName?: string;
  onWater: () => Promise<void>;
  onHistory: () => void;
  onSchedule: () => void;
  onRename: () => void;
  onDelete: () => void;
}

export const PlantCard = ({ plant, householdName, onWater, onHistory, onSchedule, onRename, onDelete }: PlantCardProps) => {
  const [watering, setWatering] = useState(false);
  const daysLeft = daysUntilDue(plant);

  const water = async () => {
    setWatering(true);
    await onWater();
    setWatering(false);
  }

  return (
    <div className="plant-container">
      <h3>{plant.name}</h3>
      {householdName && <p>{householdName}</p>}
      {daysLeft !== null && <p className={daysLeft < 0 ? 'overdue' : undefined}>{formatDue(daysLeft)}</p>}
      <p>
        {plant.lastWateredAt
          ? `Last watered: ${formatWatering(plant.lastWateredAt, plant.lastWateredBy)}`
          : 'Never watered'}
      </p>
      <div className="plant-toolbar">
        <button onClick={water} disabled={watering}>Water</button>
        <button onClick={onHistory}>History</button>
        <button onClick={onSchedule}>Schedule</button>
        <button onClick={onRename}>Rename</button>
        <button onClick={onDelete}>Delete</button>
      </div>
    </div>
  );
}
