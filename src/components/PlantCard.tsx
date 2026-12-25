import { useState } from "react";
import type { Plant } from "../types";
import { PlantStatus } from "./PlantStatus";
import "./PlantCard.css"

interface PlantCardProps {
  plant: Plant;
  householdName?: string;
  timeZone?: string;
  onWater: () => Promise<void>;
  onDetails: () => void;
}

export const PlantCard = ({ plant, householdName, timeZone, onWater, onDetails }: PlantCardProps) => {
  const [watering, setWatering] = useState(false);

  const water = async () => {
    setWatering(true);
    await onWater();
    setWatering(false);
  }

  return (
    <li className="plant-container">
      <div>
        <h3>{plant.name}</h3>
        <PlantStatus plant={plant} householdName={householdName} timeZone={timeZone} />
      </div>
      <div className="plant-toolbar">
        <button className="button-primary" onClick={water} disabled={watering}>
          {watering ? 'Watering...' : 'Water'}
        </button>
        <button onClick={onDetails}>Details</button>
      </div>
    </li>
  );
}
