import { useState } from "react";
import { useForm } from "react-hook-form";
import { plantsApi } from "../api";
import { plantNameRules } from "../plantName";
import type { Plant } from "../types";

interface RenamePlantFormProps {
  plant: Plant;
  onSuccess: () => void;
}

export const RenamePlantForm = ({ plant, onSuccess }: RenamePlantFormProps) => {

  const { register, handleSubmit, formState: { errors } } = useForm({
    mode: 'onBlur',
    defaultValues: { name: plant.name }
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async ({ name }: { name: string }) => {
    setLoading(true);
    setError(null);
    try {
      await plantsApi.rename(plant.id, name.trim());
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Renaming the plant failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>Rename plant</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label className="input-name" htmlFor="plant-name">Plant name:</label>
        <input id="plant-name" {...register('name', plantNameRules)} />
        {errors.name && <span className="error">{errors.name.message}</span>}

        <button type="submit" className="button-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  )
}
