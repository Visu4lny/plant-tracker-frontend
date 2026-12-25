import type { Plant } from "../types";
import { formatWatering } from "../formatWatering";
import { daysUntilDue, formatDue, groupOf } from "../wateringSchedule";
import "./PlantStatus.css";

interface PlantStatusProps {
  plant: Plant;
  householdName?: string;
  timeZone?: string;
}

const DUE_STYLES = {
  'Overdue': 'plant-due-overdue',
  'Due today': 'plant-due-today',
  'Upcoming': 'plant-due-upcoming',
  'No schedule': 'plant-due-unscheduled'
};

/** When the plant is due, where it is, and who last watered it. */
export const PlantStatus = ({ plant, householdName, timeZone }: PlantStatusProps) => {
  const daysLeft = daysUntilDue(plant, timeZone);

  return (
    <>
      <p>
        <span className={`plant-due ${DUE_STYLES[groupOf(daysLeft)]}`}>
          {daysLeft === null ? 'No schedule' : formatDue(daysLeft)}
        </span>
      </p>
      {householdName && <p className="plant-status-detail">{householdName}</p>}
      <p className="plant-status-detail">
        {plant.lastWateredAt
          ? `Last watered: ${formatWatering(plant.lastWateredAt, plant.lastWateredBy, timeZone)}`
          : 'Never watered'}
      </p>
    </>
  );
}
