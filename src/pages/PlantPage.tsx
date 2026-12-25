import { useState } from "react";
import { Link } from "react-router-dom";
import { plantsApi } from "../api";
import { Icon } from "../components/Icon";
import { Modal } from "../components/Modal";
import { PlantPicture } from "../components/PlantPicture";
import { PlantStatus } from "../components/PlantStatus";
import { RenamePlantForm } from "../components/RenamePlantForm";
import { WaterButton } from "../components/WaterButton";
import { WateringHistory } from "../components/WateringHistory";
import { WateringIntervalForm } from "../components/WateringIntervalForm";
import { useLeavePage } from "../hooks/useLeavePage";
import { usePlants } from "../hooks/usePlants";
import type { Plant } from "../types";
import { formatDays } from "../wateringSchedule";
import "./PlantPage.css";

export const PlantPage = ({ plant }: { plant: Plant }) => {

  const { leaveTo } = useLeavePage();
  const { care, householdName, timeZone, reload } = usePlants();
  const [openForm, setOpenForm] = useState<'name' | 'interval'>();
  const [deleting, setDeleting] = useState(false);

  const handleSaved = () => {
    setOpenForm(undefined);
    reload();
  }

  const deletePlant = async () => {
    if (!window.confirm(`Delete "${plant.name}"? The plant and its watering history will be gone for everyone.`)) return;
    setDeleting(true);
    try {
      await plantsApi.delete(plant.id);
      leaveTo('/dashboard');
      reload();
    } catch (err) {
      care.setFailure(plant.id, err instanceof Error ? `Couldn't delete: ${err.message}` : "Couldn't delete");
      setDeleting(false);
    }
  }

  return (
    <main className="page">
      <Link to="/dashboard"><Icon name="back" />Shelf</Link>
      <div className="plant-stage">
        <PlantPicture plant={plant} thirst={care.thirst(plant)} />
        <span className="board" />
      </div>

      <div className="plant-sheet">
        <div className="plant-heading">
          <h1>{plant.name}</h1>
          <PlantStatus plant={plant} />
        </div>
        {householdName(plant) && <p>{householdName(plant)}</p>}
        <WaterButton plant={plant} />

        <div className="plant-schedule">
          <span>{plant.wateringIntervalDays === null
            ? 'No watering schedule'
            : `Water every ${formatDays(plant.wateringIntervalDays)}`}</span>
          <button onClick={() => setOpenForm('interval')}>
            {plant.wateringIntervalDays === null ? 'Set a schedule' : 'Change'}
          </button>
        </div>

        <div className="plant-actions">
          <Link className="button" to={`/plants/${plant.id}/picture`}>Change picture</Link>
          <button onClick={() => setOpenForm('name')}>Rename</button>
          <button className="button-danger" onClick={deletePlant} disabled={deleting}>Delete</button>
        </div>

        <h2>Waterings</h2>
        {/* The key loads the history again after a watering */}
        <WateringHistory
          key={plant.lastWateredAt}
          plant={plant}
          timeZone={timeZone(plant)}
          onDelete={care.handleWateringDeleted}
        />
      </div>

      <Modal isOpen={openForm === 'name'} onClose={() => setOpenForm(undefined)}>
        <RenamePlantForm plant={plant} onSuccess={handleSaved} />
      </Modal>
      <Modal isOpen={openForm === 'interval'} onClose={() => setOpenForm(undefined)}>
        <WateringIntervalForm plant={plant} onSuccess={handleSaved} />
      </Modal>
    </main>
  );
}
