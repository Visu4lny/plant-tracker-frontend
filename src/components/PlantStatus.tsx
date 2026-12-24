import type { Plant } from "../types";
import { formatWatering } from "../formatWatering";
import { daysUntilDue, formatDue } from "../wateringSchedule";
import "./PlantStatus.css";

interface PlantStatusProps {
  plant: Plant;
  householdName?: string;
}

/** Where the plant is, when it is due, and who last watered it. */
export const PlantStatus = ({ plant, householdName }: PlantStatusProps) => {
  const daysLeft = daysUntilDue(plant);

  return (
    <>
      {householdName && <p>{householdName}</p>}
      {daysLeft !== null && <p className={daysLeft < 0 ? 'overdue' : undefined}>{formatDue(daysLeft)}</p>}
      <p>
        {plant.lastWateredAt
          ? `Last watered: ${formatWatering(plant.lastWateredAt, plant.lastWateredBy)}`
          : 'Never watered'}
      </p>
    </>
  );
}
