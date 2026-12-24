/** For example "24 Dec 2026, 17:05 by Anna", in the format and time zone of the device. */
export const formatWatering = (wateredAt: string, wateredBy: string | null) => {
  const time = new Date(wateredAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  return wateredBy ? `${time} by ${wateredBy}` : time;
}
