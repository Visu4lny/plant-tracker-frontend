import { useState } from "react";
import { useForm } from "react-hook-form";
import { plantsApi } from "../api";
import { PictureChooser, type PictureChoice } from "../components/PictureChooser";
import { WateringIntervalInput } from "../components/WateringIntervalInput";
import { useLeavePage } from "../hooks/useLeavePage";
import { usePlants } from "../hooks/usePlants";
import { plantNameRules } from "../plantName";
import type { Plant, PlantInput } from "../types";
import { parseInterval } from "../wateringSchedule";

export const AddPlantPage = () => {

  const { leaveTo } = useLeavePage();
  const { households, reload, addPlant, care } = usePlants();

  const { register, handleSubmit, formState: { errors } } = useForm<Omit<PlantInput, 'illustration'>>({
    mode: 'onBlur',
    defaultValues: {
      name: '',
      householdId: households.length === 1 ? households[0].id : '',
      wateringIntervalDays: null
    }
  });

  const [picture, setPicture] = useState<PictureChoice>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The plant stays without its photo if that fails, so the message belongs to the plant and not to the form
  const addPhoto = async (plant: Plant, photo: Blob) => {
    try {
      await plantsApi.setPhoto(plant.id, photo);
      return true;
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Unknown error';
      care.setFailure(plant.id, `The plant was added, but not its photo: ${reason}. Try again with Change picture`);
      return false;
    }
  }

  const onSubmit = handleSubmit(async (data) => {
    setLoading(true);
    setError(null);
    try {
      const illustration = picture && 'illustration' in picture ? picture.illustration : null;
      const plant = await plantsApi.create({ ...data, name: data.name.trim(), illustration });
      addPlant(plant);
      const complete = picture && 'photo' in picture ? await addPhoto(plant, picture.photo) : true;
      await reload();
      leaveTo(complete ? '/dashboard' : `/plants/${plant.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Adding the plant failed');
      setLoading(false);
    }
  });

  return (
    <main className="page page-with-save">
      <h1>Add a plant</h1>
      <form id="add-plant" onSubmit={onSubmit}>
        <label className="input-name" htmlFor="plant-name">Plant name:</label>
        <input id="plant-name" {...register('name', plantNameRules)} />
        {errors.name && <span className="error">{errors.name.message}</span>}

        {households.length > 1 && <>
          <label className="input-name" htmlFor="plant-household">Household:</label>
          <select id="plant-household" {...register('householdId', { required: 'Choose a household' })}>
            <option value="" disabled>Choose a household</option>
            {households.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
          {errors.householdId && <span className="error">{errors.householdId.message}</span>}
        </>}

        <WateringIntervalInput {...register('wateringIntervalDays', { setValueAs: parseInterval })} />
      </form>

      <h2>Picture</h2>
      <PictureChooser choice={picture} onChoose={setPicture} />

      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" form="add-plant" className="button-primary" disabled={loading}>
        {loading ? 'Saving...' : 'Add plant'}
      </button>
    </main>
  );
}
