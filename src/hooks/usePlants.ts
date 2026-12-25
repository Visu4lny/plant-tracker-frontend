import { useOutletContext } from "react-router-dom";
import type { Household, Plant } from "../types";
import type { usePlantCare } from "./usePlantCare";

export interface PlantsContext {
  plants: Plant[];
  households: Household[];
  householdName: (plant: Plant) => string | undefined; // Undefined with a single household
  timeZone: (plant: Plant) => string | undefined;
  reload: () => Promise<void>;
  addPlant: (plant: Plant) => void; // Shows a new plant before, or without, a reload
  care: ReturnType<typeof usePlantCare>;
}

/** The data that PlantsLayout loads for all pages behind the login. */
export const usePlants = () => useOutletContext<PlantsContext>();
