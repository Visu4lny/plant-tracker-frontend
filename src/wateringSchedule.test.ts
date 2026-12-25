import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Plant } from "./types";
import { arrange, daysUntilDue, formatDue, keepPlaces, parseInterval, thirstOf, type Shelves } from "./wateringSchedule";

const setTimeZone = (zone: string) => vi.stubEnv('TZ', zone);

// Set here too, because the dates in it.each are created before any beforeEach
setTimeZone('Europe/Warsaw');
beforeEach(() => {
  setTimeZone('Europe/Warsaw');
});

const plant = (name: string, wateringIntervalDays: number | null, lastWatered: Date | null): Plant => ({
  id: name,
  name,
  lastWateredAt: lastWatered && lastWatered.toISOString(),
  lastWateredBy: null,
  wateringIntervalDays,
  householdId: 'home',
  illustration: null,
  photoId: null
});

// Months count from 0, so 5 is June. Dates without a zone are in the time zone of the device
const june = (day: number, hour = 12, minute = 0) => new Date(2026, 5, day, hour, minute);

describe('daysUntilDue', () => {
  it.each([
    [june(1, 0, 0), june(8, 23, 59)],
    [june(1, 23, 59), june(8, 0, 0)]
  ])('is 0 on 8 June for an interval of 7 and a watering on 1 June, whatever the time', (watered, now) => {
    expect(daysUntilDue(plant('Aloe', 7, watered), undefined, now)).toBe(0);
  });

  it('counts the days before and after the due date', () => {
    const aloe = plant('Aloe', 7, june(1));

    expect(daysUntilDue(aloe, undefined, june(7, 23, 59))).toBe(1);
    expect(daysUntilDue(aloe, undefined, june(9, 0, 0))).toBe(-1);
  });

  it('uses the calendar day of the device, not of UTC', () => {
    // 22:30 UTC on 1 June is already 2 June in Warsaw, but still 1 June in New York
    const aloe = plant('Aloe', 7, new Date('2026-06-01T22:30:00Z'));
    const now = new Date('2026-06-08T12:00:00Z');

    expect(daysUntilDue(aloe, undefined, now)).toBe(1);
    setTimeZone('America/New_York');
    expect(daysUntilDue(aloe, undefined, now)).toBe(0);
  });

  it.each([
    ['Europe/Warsaw', 1],
    ['America/New_York', 0]
  ])('uses the calendar day of %s instead when it is given', (timeZone, days) => {
    setTimeZone('Asia/Tokyo');
    const aloe = plant('Aloe', 7, new Date('2026-06-01T22:30:00Z'));

    expect(daysUntilDue(aloe, timeZone, new Date('2026-06-08T12:00:00Z'))).toBe(days);
  });

  it.each([
    ['spring', new Date(2026, 2, 28, 23, 30), new Date(2026, 2, 30, 0, 30)],
    ['autumn', new Date(2026, 9, 24, 0, 30), new Date(2026, 9, 26, 23, 30)]
  ])('is right across the clock change in %s', (_season, watered, now) => {
    expect(watered.getTimezoneOffset()).not.toBe(now.getTimezoneOffset());
    expect(daysUntilDue(plant('Aloe', 2, watered), undefined, now)).toBe(0);
  });

  it('is 0 for a plant that was never watered', () => {
    expect(daysUntilDue(plant('Aloe', 7, null), undefined, june(1))).toBe(0);
  });

  it('is null without an interval', () => {
    expect(daysUntilDue(plant('Aloe', null, june(1)), undefined, june(30))).toBeNull();
  });
});

const names = ({ thirsty, others }: Shelves) => [thirsty.map(p => p.name), others.map(p => p.name)];

describe('arrange', () => {
  const arrangedNames = (plants: Plant[], now: Date) => names(arrange(plants, () => undefined, now));

  it('puts the most urgent plants first', () => {
    const plants = [
      plant('Aloe', null, june(1)),
      plant('Basil', 9, june(10)),
      plant('Cactus', 3, june(10)),
      plant('Dracaena', 1, june(10)),
      plant('Fern', 5, june(10)),
      plant('Ivy', 6, june(10)),
      plant('Lily', 2, null),
      plant('Monstera', null, null)
    ];

    expect(arrangedNames(plants, june(15))).toEqual([
      ['Dracaena', 'Cactus', 'Fern', 'Lily'],
      ['Ivy', 'Basil', 'Aloe', 'Monstera']
    ]);
  });

  it('moves a plant when it is watered, and when its interval is removed', () => {
    expect(arrangedNames([plant('Aloe', 7, june(1))], june(10))).toEqual([['Aloe'], []]);
    expect(arrangedNames([plant('Aloe', 7, june(10))], june(10))).toEqual([[], ['Aloe']]);
    expect(arrangedNames([plant('Aloe', null, june(1))], june(10))).toEqual([[], ['Aloe']]);
  });
});

describe('keepPlaces', () => {
  const aloe = plant('Aloe', 7, june(1));
  const basil = plant('Basil', 7, june(2));
  const cactus = plant('Cactus', null, null);

  it('keeps a watered plant in its place, with its new data', () => {
    const wateredAloe = plant('Aloe', 7, june(10));
    const kept = keepPlaces({ thirsty: [aloe, basil], others: [cactus] }, { thirsty: [basil], others: [wateredAloe, cactus] });

    expect(names(kept)).toEqual([['Aloe', 'Basil'], ['Cactus']]);
    expect(kept.thirsty[0]).toBe(wateredAloe);
  });

  it('drops deleted plants and puts new ones at the end', () => {
    const fern = plant('Fern', 1, june(1));
    const kept = keepPlaces({ thirsty: [aloe, basil], others: [] }, { thirsty: [fern, basil], others: [cactus] });

    expect(names(kept)).toEqual([['Basil', 'Fern'], ['Cactus']]);
  });
});

it.each([
  [null, 'none'],
  [1, 'none'],
  [0, 'today'],
  [-1, 'overdue']
])('thirstOf(%s) is "%s"', (days, thirst) => {
  expect(thirstOf(days)).toBe(thirst);
});

it.each([
  [-3, '3 days late'],
  [-1, '1 day late'],
  [0, 'Due today'],
  [1, 'Due in 1 day'],
  [5, 'Due in 5 days'],
  [null, 'No schedule']
])('formatDue(%s) is "%s"', (days, text) => {
  expect(formatDue(days)).toBe(text);
});

it('parseInterval treats an empty input as no schedule', () => {
  expect(parseInterval('')).toBeNull();
  expect(parseInterval('7')).toBe(7);
});
