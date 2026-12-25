import { useState } from "react";
import { wateringsApi } from "../api";
import type { Plant } from "../types";
import { daysUntilDue, keepPlaces, thirstOf, type Shelves } from "../wateringSchedule";

const UNDO_MS = 10_000;

interface RecentWatering {
  plantId: string;
  state: 'saving' | 'watered' | 'undoing';
  id?: string; // Unknown while saving
  timer?: number; // Ends the offer to undo
}

/**
 * Waters plants, and offers to undo that for a short time. Until the last offer has ended, the plants keep
 * their places on the shelves, so that none moves away just as someone taps it.
 */
export const usePlantCare = (
  currentShelves: Shelves,
  timeZone: (plant: Plant) => string | undefined,
  reload: () => Promise<void>
) => {

  const [recent, setRecent] = useState<RecentWatering[]>([]); // At most one per plant
  const [earlierShelves, setEarlierShelves] = useState(currentShelves);
  const [failures, setFailures] = useState<Record<string, string>>({}); // By plant id

  const shelves = recent.length > 0 ? keepPlaces(earlierShelves, currentShelves) : currentShelves;

  /** An empty message removes the last one. */
  const setFailure = (plantId: string, message: string) =>
    setFailures(current => ({ ...current, [plantId]: message }));

  const update = (watering: RecentWatering) =>
    setRecent(current => [...current.filter(w => w.plantId !== watering.plantId), watering]);

  // By its own id, because the plant can have been watered again since
  const removeWatering = (id: string) =>
    setRecent(current => current.filter(w => w.id !== id));

  const offerUndo = (plantId: string, id: string) =>
    update({ plantId, id, state: 'watered', timer: window.setTimeout(() => removeWatering(id), UNDO_MS) });

  const showError = (plantId: string, action: string, err: unknown) =>
    setFailure(plantId, err instanceof Error ? `${action}: ${err.message}` : action);

  const water = async ({ id: plantId }: Plant) => {
    if (recent.length === 0) setEarlierShelves(currentShelves);
    setFailure(plantId, '');
    update({ plantId, state: 'saving' });
    try {
      const watering = await wateringsApi.create(plantId);
      offerUndo(plantId, watering.id);
      await reload();
    } catch (err) {
      setRecent(current => current.filter(w => w.plantId !== plantId));
      showError(plantId, "Couldn't water", err);
    }
  }

  const undo = async ({ id: plantId }: Plant) => {
    const watering = recent.find(w => w.plantId === plantId);
    if (!watering?.id) return;
    clearTimeout(watering.timer);
    setFailure(plantId, '');
    update({ ...watering, state: 'undoing' });
    try {
      await wateringsApi.delete(plantId, watering.id);
      // Before removing it, because the plant would look watered and change its place in between
      await reload();
      removeWatering(watering.id);
    } catch (err) {
      offerUndo(plantId, watering.id);
      showError(plantId, "Couldn't undo", err);
    }
  }

  /** For a watering that was deleted in the history. */
  const handleWateringDeleted = async (id: string) => {
    await reload();
    removeWatering(id);
  }

  const wateringState = (plant: Plant) => recent.find(w => w.plantId === plant.id)?.state;
  const isWatered = (plant: Plant) => wateringState(plant) === 'watered';

  return {
    shelves,
    wateringState,
    isWatered,
    // The plant recovers at once, before its new data has loaded
    thirst: (plant: Plant) => isWatered(plant) ? 'none' : thirstOf(daysUntilDue(plant, timeZone(plant))),
    failure: (plant: Plant) => failures[plant.id],
    setFailure,
    water,
    undo,
    handleWateringDeleted
  };
}
