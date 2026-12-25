import { useState } from "react";
import { useForm } from "react-hook-form";
import type { Household, Reminder } from "../types";
import { householdsApi } from "../api";
import { deviceTimeZone } from "../timeZone";

interface ReminderFormProps {
  household: Household;
  onSuccess: () => void;
}

export const ReminderForm = ({ household, onSuccess }: ReminderFormProps) => {

  const defaultValues = household.reminder ?? { time: '09:00', timeZone: deviceTimeZone() };
  const { register, handleSubmit } = useForm<Reminder>({ defaultValues });

  // The list can lack the first two, such as UTC, and older browsers have no list
  const timeZones = [...new Set([
    defaultValues.timeZone, deviceTimeZone(), ...(Intl.supportedValuesOf?.('timeZone') ?? [])
  ])].sort();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (reminder: Reminder | null) => {
    setLoading(true);
    setError(null);

    try {
      await householdsApi.setReminder(household.id, reminder);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Saving the reminder failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>Reminder of {household.name}</h2>
      <p>Sent once a day if plants need water, to each device on which a member turned on notifications.</p>
      <form onSubmit={handleSubmit(save)}>
        <label className="input-name" htmlFor="reminder-time">Time:</label>
        <input id="reminder-time" type="time" required {...register('time')} />

        <label className="input-name" htmlFor="reminder-time-zone">Time zone:</label>
        <select id="reminder-time-zone" {...register('timeZone')}>
          {timeZones.map(zone => <option key={zone} value={zone}>{zone}</option>)}
        </select>

        <button type="submit" className="button-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save'}
        </button>
        {household.reminder &&
          <button type="button" className="button-danger" onClick={() => save(null)} disabled={loading}>
            Remove reminder
          </button>}
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  )
}
