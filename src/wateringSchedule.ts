import type { Plant } from "./types";

const MS_PER_DAY = 86_400_000;

const GROUPS = ['Overdue', 'Due today', 'Upcoming', 'No schedule'] as const;

/** Counts calendar days in the time zone of the device, so a clock change doesn't shift a due date. */
const dayNumber = (date: Date) =>
  Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY;

/** Negative when overdue, and null without an interval. A plant that was never watered is due today. */
export const daysUntilDue = (plant: Plant, now = new Date()) => {
  if (plant.wateringIntervalDays === null) return null;
  if (plant.lastWateredAt === null) return 0;
  return dayNumber(new Date(plant.lastWateredAt)) + plant.wateringIntervalDays - dayNumber(now);
}

export const groupOf = (days: number | null): typeof GROUPS[number] => {
  if (days === null) return 'No schedule';
  if (days < 0) return 'Overdue';
  return days === 0 ? 'Due today' : 'Upcoming';
}

/** The groups that have plants, the most urgent first. Equally urgent plants keep their order. */
export const groupByDue = (plants: Plant[], now = new Date()) => {
  const entries = plants
    .map(plant => ({ plant, days: daysUntilDue(plant, now) }))
    .sort((a, b) => (a.days ?? 0) - (b.days ?? 0));
  return GROUPS
    .map(title => ({
      title,
      plants: entries.filter(entry => groupOf(entry.days) === title).map(entry => entry.plant)
    }))
    .filter(group => group.plants.length > 0);
}

export const formatDue = (daysUntilDue: number) => {
  if (daysUntilDue === 0) return 'Due today';
  const days = Math.abs(daysUntilDue);
  const duration = days === 1 ? '1 day' : `${days} days`;
  return daysUntilDue < 0 ? `Overdue by ${duration}` : `Due in ${duration}`;
}

/** Reads the interval from an input. An empty one means no schedule. */
export const parseInterval = (value: string | null) => value ? Number(value) : null;
