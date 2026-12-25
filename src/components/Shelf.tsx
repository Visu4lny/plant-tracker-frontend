import { Link } from "react-router-dom";
import { usePlants } from "../hooks/usePlants";
import type { Plant } from "../types";
import { PlantPicture } from "./PlantPicture";
import { PlantStatus } from "./PlantStatus";
import { WaterButton } from "./WaterButton";
import "./Shelf.css";

interface ShelfProps {
  label: string;
  kind: 'thirsty' | 'others'; // Only the thirsty ones have a button for watering
  plants: Plant[];
  canWater: () => boolean;
}

/** A row of plants, which continues on more boards below. */
export const Shelf = ({ label, kind, plants, canWater }: ShelfProps) => {
  const { care, householdName } = usePlants();

  if (plants.length === 0) return null;

  return (
    <ul className={`shelf shelf-${kind}`} aria-label={label}>
      {plants.map(plant =>
        <li key={plant.id} className="shelf-plant">
          <Link className="shelf-link" to={`/plants/${plant.id}`}>
            <span className="shelf-picture"><PlantPicture plant={plant} thirst={care.thirst(plant)} /></span>
            <span className="board" />
            <span className="shelf-name">{plant.name}</span>
          </Link>
          {householdName(plant) && <span className="shelf-household">{householdName(plant)}</span>}
          <PlantStatus plant={plant} />
          {(kind === 'thirsty' || care.wateringState(plant)) && <WaterButton plant={plant} canWater={canWater} />}
        </li>)}
    </ul>
  );
}
