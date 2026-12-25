import { useState } from "react";
import { useForm } from "react-hook-form";
import type { Household } from "../types";
import { householdsApi } from "../api";

interface HouseholdFormProps {
  household?: Household; // The household to rename, or nothing to create a new one
  onSuccess: () => void;
}

export const HouseholdForm = ({ household, onSuccess }: HouseholdFormProps) => {

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      name: household?.name ?? ''
    }
  })

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (data: { name: string }) => {
    setLoading(true);
    setError(null);

    try {
      const name = data.name.trim();
      if (household) {
        await householdsApi.rename(household.id, name);
      } else {
        await householdsApi.create(name);
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Saving the household failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>{household ? 'Rename household' : 'Create household'}</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label className="input-name" htmlFor="household-name">Household name:</label>
        <input
          id="household-name"
          {...register('name', {
            validate: (value) => {
              const { length } = value.trim();
              return (length >= 3 && length <= 50) || 'Household name must be between 3 and 50 characters';
            }
          })}
        />
        {errors.name && <span className="error">{errors.name.message}</span>}

        <button type="submit" className="button-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  )
}
