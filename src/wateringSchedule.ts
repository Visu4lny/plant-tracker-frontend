import type { Plant } from "./types";

const MS_PER_DAY = 86_400_000;

/** How much a plant needs water. Pictures show it too, by drooping. */
export type Thirst = 'overdue' | 'today' | 'none';

export interface Shelves {
  thirsty: Plant[];
  others: Plant[];
}

/** Counts calendar days, so a clock change doesn't shift a due date. Swedish dates look like 2026-06-01. */
const dayNumber = (date: Date, timeZone?: string) =>
  Date.parse(date.toLocaleDateString('sv-SE', { timeZone })) / MS_PER_DAY;

/**
 * Negative when overdue, and null without an interval. A plant that was never watered is due today.
 * Without a time zone, it uses the one of the device. WateringSchedule.java in the API does the same for reminders.
 */
export const daysUntilDue = (plant: Plant, timeZone?: string, now = new Date()) => {
  if (plant.wateringIntervalDays === null) return null;
  if (plant.lastWateredAt === null) return 0;
  return dayNumber(new Date(plant.lastWateredAt), timeZone) + plant.wateringIntervalDays - dayNumber(now, timeZone);
}

export const thirstOf = (daysUntilDue: number | null): Thirst => {
  if (daysUntilDue === null || daysUntilDue > 0) return 'none';
  return daysUntilDue < 0 ? 'overdue' : 'today';
}

/** The most urgent plants come first, and those without an interval last. Equally urgent plants keep their order. */
export const arrange = (plants: Plant[], timeZone: (plant: Plant) => string | undefined, now = new Date()): Shelves => {
  const entries = plants
    .map(plant => ({ plant, days: daysUntilDue(plant, timeZone(plant), now) }))
    .sort((a, b) => a.days === b.days ? 0 : (a.days ?? Infinity) - (b.days ?? Infinity));
  const isThirsty = ({ days }: { days: number | null }) => thirstOf(days) !== 'none';
  return {
    thirsty: entries.filter(isThirsty).map(entry => entry.plant),
    others: entries.filter(entry => !isThirsty(entry)).map(entry => entry.plant)
  };
}

/** The current plants in their earlier places. New plants come after them. */
export const keepPlaces = (earlier: Shelves, current: Shelves): Shelves => {
  const currentPlants = [...current.thirsty, ...current.others];
  const earlierIds = [...earlier.thirsty, ...earlier.others].map(plant => plant.id);
  const keep = (shelf: Plant[], currentShelf: Plant[]) => [
    ...shelf.flatMap(({ id }) => currentPlants.find(plant => plant.id === id) ?? []),
    ...currentShelf.filter(plant => !earlierIds.includes(plant.id))
  ];
  return {
    thirsty: keep(earlier.thirsty, current.thirsty),
    others: keep(earlier.others, current.others)
  };
}

export const formatDue = (daysUntilDue: number | null) => {
  if (daysUntilDue === null) return 'No schedule';
  if (daysUntilDue === 0) return 'Due today';
  const days = formatDays(Math.abs(daysUntilDue));
  return daysUntilDue < 0 ? `${days} late` : `Due in ${days}`;
}

export const formatDays = (days: number) => days === 1 ? '1 day' : `${days} days`;

/** Reads the interval from an input. An empty one means no schedule. */
export const parseInterval = (value: string | null) => value ? Number(value) : null;
