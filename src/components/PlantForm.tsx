import { useState } from "react";
import { useForm } from "react-hook-form";
import type { Plant, PlantInput } from "../types";
import { plantsApi } from "../api";
import "./PlantForm.css";

interface PlantFormProps {
  plant?: Plant; // The plant to rename, or nothing to add a new one
  onSuccess: () => void;
}

export const PlantForm = ({ plant, onSuccess }: PlantFormProps) => {

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<PlantInput>({
    mode: 'onBlur',
    defaultValues: {
      name: plant?.name ?? ''
    }
  })

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (data: PlantInput) => {
    setLoading(true);
    setError(null);

    try {
      const input = { name: data.name.trim() };
      if (plant) {
        await plantsApi.rename(plant.id, input);
      } else {
        await plantsApi.create(input);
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

        <button type="submit">
          {loading ? 'Saving...' : 'Save'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  )
}