import { usePlants } from "../hooks/usePlants";
import type { Plant } from "../types";
import { daysUntilDue, formatDue, thirstOf } from "../wateringSchedule";
import "./PlantStatus.css";

/** What the last action on the plant ran into, or else when the plant is due. */
export const PlantStatus = ({ plant }: { plant: Plant }) => {
  const { care, timeZone } = usePlants();
  const failure = care.failure(plant);
  const daysLeft = daysUntilDue(plant, timeZone(plant));

  if (failure) return (
    <>
      <span className="error" role="alert">{failure}</span>
      <button onClick={() => care.setFailure(plant.id, '')}>Dismiss</button>
    </>
  );
  if (care.isWatered(plant)) return <span className="plant-due">Watered</span>;
  return <span className="plant-due" data-thirst={thirstOf(daysLeft)}>{formatDue(daysLeft)}</span>;
}
