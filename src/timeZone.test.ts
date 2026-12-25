import { expect, it } from "vitest";
import type { Household } from "./types";
import { timeZoneOf } from "./timeZone";

const household = (timeZone?: string): Household => ({
  id: 'home',
  name: 'Home',
  members: [],
  reminder: timeZone ? { time: '09:00', timeZone } : null
});

it('uses the time zone of the household, or of the device when there is none or it is unknown', () => {
  expect(timeZoneOf(household('Europe/Warsaw'))).toBe('Europe/Warsaw');
  expect(timeZoneOf(household())).toBeUndefined();
  expect(timeZoneOf(household('Europe/Atlantis'))).toBeUndefined();
  expect(timeZoneOf(undefined)).toBeUndefined();
});
