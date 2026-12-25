/** For example "24 Dec 2026, 17:05 by Anna", in the format of the device. Without a time zone, it uses the device's. */
export const formatWatering = (wateredAt: string, wateredBy: string | null, timeZone?: string) => {
  const time = new Date(wateredAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short', timeZone });
  return wateredBy ? `${time} by ${wateredBy}` : time;
}
