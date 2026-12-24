import "./PlantList.css";
import type { Household, Plant } from "../types";
import { PlantCard } from "./PlantCard";

interface PlantListProps {
  plants: Plant[];
  households: Household[];
  onWater: (id: string) => void;
  onRename: (plant: Plant) => void;
  onDelete: (id: string) => void;
}

export const PlantList = ({ plants, households, onWater, onRename, onDelete }: PlantListProps) => {
  // With a single household, its name would only repeat itself on every plant
  const householdName = (plant: Plant) =>
    households.length > 1 ? households.find(h => h.id === plant.householdId)?.name : undefined;

  return (
    <div className="plantList-container">
      <ul>
        {plants.map(p => 
          <PlantCard 
            key={p.id}
            name={p.name}
            householdName={householdName(p)}
            lastWateredAt={p.lastWateredAt}
            onWater={() => onWater(p.id)} 
            onRename={() => onRename(p)}
            onDelete={() => onDelete(p.id)} 
          />)}
      </ul>
    </div>
  )
}
