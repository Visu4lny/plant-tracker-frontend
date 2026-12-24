import { useState } from "react";
import { useForm } from "react-hook-form";
import type { Household, Plant, PlantInput } from "../types";
import { plantsApi } from "../api";
import { parseInterval } from "../wateringSchedule";
import { WateringIntervalInput } from "./WateringIntervalInput";
import "./PlantForm.css";

interface PlantFormProps {
  plant?: Plant; // The plant to rename, or nothing to add a new one
  households: Household[];
  onSuccess: () => void;
}

export const PlantForm = ({ plant, households, onSuccess }: PlantFormProps) => {

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<PlantInput>({
    mode: 'onBlur',
    defaultValues: {
      name: plant?.name ?? '',
      householdId: households.length === 1 ? households[0].id : '',
      wateringIntervalDays: null
    }
  })

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (data: PlantInput) => {
    setLoading(true);
    setError(null);

    try {
      const name = data.name.trim();
      if (plant) {
        await plantsApi.rename(plant.id, name);
      } else {
        await plantsApi.create({ ...data, name });
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Saving the plant failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="plantForm-container">
      <h2>{plant ? 'Rename plant' : 'Add new plant'}</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <span className="input-name">Plant name:</span>
        <input
          placeholder="Plant name"
          {...register('name', {
            validate: (value) => {
              const { length } = value.trim();
              return (length >= 3 && length <= 50) || 'Plant name must be between 3 and 50 characters';
            }
          })}
        />
        {errors.name && <span className="error">{errors.name.message}</span>}

        {!plant && households.length > 1 && <>
          <label className="input-name" htmlFor="plant-household">Household:</label>
          <select id="plant-household" {...register('householdId', { required: 'Choose a household' })}>
            <option value="" disabled>Choose a household</option>
            {households.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
          {errors.householdId && <span className="error">{errors.householdId.message}</span>}
        </>}

        {!plant && <WateringIntervalInput {...register('wateringIntervalDays', { setValueAs: parseInterval })} />}

        <button type="submit">
          {loading ? 'Saving...' : 'Save'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  )
}