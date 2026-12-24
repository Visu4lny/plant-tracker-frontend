import "./PlantList.css";
import type { Household, Plant } from "../types";
import { groupByDue } from "../wateringSchedule";
import { PlantCard } from "./PlantCard";

interface PlantListProps {
  plants: Plant[];
  households: Household[];
  onWater: (id: string) => Promise<void>;
  onHistory: (plant: Plant) => void;
  onSchedule: (plant: Plant) => void;
  onRename: (plant: Plant) => void;
  onDelete: (id: string) => void;
}

export const PlantList = ({ plants, households, onWater, onHistory, onSchedule, onRename, onDelete }: PlantListProps) => {
  // With a single household, its name would only repeat itself on every plant
  const householdName = (plant: Plant) =>
    households.length > 1 ? households.find(h => h.id === plant.householdId)?.name : undefined;

  return (
    <div className="plantList-container">
      {groupByDue(plants).map(group =>
        <section key={group.title}>
          <h2>{group.title}</h2>
          <ul>
            {group.plants.map(p =>
              <PlantCard
                key={p.id}
                plant={p}
                householdName={householdName(p)}
                onWater={() => onWater(p.id)}
                onHistory={() => onHistory(p)}
                onSchedule={() => onSchedule(p)}
                onRename={() => onRename(p)}
                onDelete={() => onDelete(p.id)}
              />)}
          </ul>
        </section>)}
    </div>
  )
}
