import type { Household } from "./types";

export const deviceTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Undefined stands for the time zone of the device: without a reminder, or when the browser doesn't know the zone. */
export const timeZoneOf = (household?: Household) => {
  const timeZone = household?.reminder?.timeZone;
  try {
    new Intl.DateTimeFormat(undefined, { timeZone });
    return timeZone;
  } catch {
    return undefined;
  }
}
