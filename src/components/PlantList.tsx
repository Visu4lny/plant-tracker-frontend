import "./PlantList.css";
import type { Plant } from "../types";
import { groupByDue } from "../wateringSchedule";
import { PlantCard } from "./PlantCard";

interface PlantListProps {
  plants: Plant[];
  householdName: (plant: Plant) => string | undefined;
  timeZone: (plant: Plant) => string | undefined;
  onWater: (plant: Plant) => Promise<void>;
  onDetails: (plant: Plant) => void;
}

export const PlantList = ({ plants, householdName, timeZone, onWater, onDetails }: PlantListProps) => (
  <div className="plantList-container">
    {groupByDue(plants, timeZone).map(group =>
      <section key={group.title}>
        <h2>{group.title}</h2>
        <ul>
          {group.plants.map(p =>
            <PlantCard
              key={p.id}
              plant={p}
              householdName={householdName(p)}
              timeZone={timeZone(p)}
              onWater={() => onWater(p)}
              onDetails={() => onDetails(p)}
            />)}
        </ul>
      </section>)}
  </div>
)
