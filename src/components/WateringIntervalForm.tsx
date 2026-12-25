import { useState } from "react";
import { useForm } from "react-hook-form";
import type { Plant } from "../types";
import { plantsApi } from "../api";
import { parseInterval } from "../wateringSchedule";
import { WateringIntervalInput } from "./WateringIntervalInput";

interface WateringIntervalFormProps {
  plant: Plant;
  onSuccess: () => void;
}

export const WateringIntervalForm = ({ plant, onSuccess }: WateringIntervalFormProps) => {

  const { register, handleSubmit } = useForm({
    defaultValues: {
      wateringIntervalDays: plant.wateringIntervalDays
    }
  })

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (data: { wateringIntervalDays: number | null }) => {
    setLoading(true);
    setError(null);

    try {
      await plantsApi.setWateringInterval(plant.id, data.wateringIntervalDays);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Saving the schedule failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>Schedule of {plant.name}</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <WateringIntervalInput {...register('wateringIntervalDays', { setValueAs: parseInterval })} />

        <button type="submit" className="button-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  )
}
