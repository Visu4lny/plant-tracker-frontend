import { useState } from "react";
import type { Plant } from "../types";
import { formatWatering } from "../formatWatering";
import "./PlantCard.css"

const MIN_WATERING_MS = 1000;

interface PlantCardProps {
  plant: Plant;
  householdName?: string;
  onWater: () => Promise<void>;
  onHistory: () => void;
  onRename: () => void;
  onDelete: () => void;
}

export const PlantCard = ({ plant, householdName, onWater, onHistory, onRename, onDelete }: PlantCardProps) => {
  const [watering, setWatering] = useState(false);

  // Disabled while saving, and for at least a second, so that a double tap records one watering
  const water = async () => {
    setWatering(true);
    await Promise.all([onWater(), new Promise(resolve => setTimeout(resolve, MIN_WATERING_MS))]);
    setWatering(false);
  }

  return (
    <div className="plant-container">
      <h3>{plant.name}</h3>
      {householdName && <p>{householdName}</p>}
      <p>
        {plant.lastWateredAt
          ? `Last watered: ${formatWatering(plant.lastWateredAt, plant.lastWateredBy)}`
          : 'Never watered'}
      </p>
      <div className="plant-toolbar">
        <button onClick={water} disabled={watering}>Water</button>
        <button onClick={onHistory}>History</button>
        <button onClick={onRename}>Rename</button>
        <button onClick={onDelete}>Delete</button>
      </div>
    </div>
  );
}
