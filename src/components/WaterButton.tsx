import { usePlants } from "../hooks/usePlants";
import { useSettled } from "../hooks/useSettled";
import type { Plant } from "../types";

interface WaterButtonProps {
  plant: Plant;
  canWater?: () => boolean; // Asked at each tap, which does nothing if the answer is no
}

/** Waters the plant, and then offers to undo that for a short time. */
export const WaterButton = ({ plant, canWater = () => true }: WaterButtonProps) => {
  const { care } = usePlants();
  const state = care.wateringState(plant);
  // The second tap of a double tap must not undo the watering, or water again after an undo
  const isSettled = useSettled(state);

  if (state === 'watered' || state === 'undoing') return (
    <button
      className="button-undo"
      aria-label={`Undo watering ${plant.name}`}
      onClick={() => isSettled() && care.undo(plant)}
      disabled={state === 'undoing'}
    >
      Undo
    </button>
  );

  return (
    <button
      className="button-primary"
      aria-label={`Water ${plant.name}`}
      onClick={() => isSettled() && canWater() && care.water(plant)}
      disabled={state === 'saving'}
    >
      Water
    </button>
  );
}
