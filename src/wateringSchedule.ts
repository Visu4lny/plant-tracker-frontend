import type { Plant } from "./types";

const MS_PER_DAY = 86_400_000;

const GROUPS = ['Overdue', 'Due today', 'Upcoming', 'No schedule'] as const;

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

export const groupOf = (days: number | null): typeof GROUPS[number] => {
  if (days === null) return 'No schedule';
  if (days < 0) return 'Overdue';
  return days === 0 ? 'Due today' : 'Upcoming';
}

/** The groups that have plants, the most urgent first. Equally urgent plants keep their order. */
export const groupByDue = (plants: Plant[], timeZone: (plant: Plant) => string | undefined, now = new Date()) => {
  const entries = plants
    .map(plant => ({ plant, days: daysUntilDue(plant, timeZone(plant), now) }))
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
