import { usePhoto } from "../hooks/usePhoto";
import type { Plant } from "../types";
import type { Thirst } from "../wateringSchedule";
import { Picture } from "./Picture";

/** The saved picture of a plant. */
export const PlantPicture = ({ plant, thirst }: { plant: Plant, thirst?: Thirst }) => (
  <Picture illustration={plant.illustration} photo={usePhoto(plant)} thirst={thirst} />
)
