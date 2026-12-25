import "./Dashboard.css";
import { Link, useNavigate } from "react-router-dom";
import { PlantList } from "../components/PlantList";
import type { Plant } from "../types";
import { useEffect, useRef, useState } from "react";
import { householdsApi, plantsApi, wateringsApi } from "../api";
import { Modal } from "../components/Modal";
import { MovePlantsForm } from "../components/MovePlantsForm";
import { PlantDetails } from "../components/PlantDetails";
import { PlantForm } from "../components/PlantForm";
import { UndoWatering } from "../components/UndoWatering";
import { inviteCode } from "../inviteCode";
import { useFreshData } from "../hooks/useFreshData";
import { loadPush, turnOffPush } from "../push";
import { timeZoneOf } from "../timeZone";

const MIN_WATERING_MS = 1000;

export const DashboardPage = () => {

  const navigate = useNavigate();

  // Keeps the reminders of this device working. The page doesn't show a failure, because the next visit tries again
  useEffect(() => {
    loadPush().catch(console.warn);
  }, []);

  const handleLogout = async () => {
    await turnOffPush().catch(console.warn);
    localStorage.removeItem('authToken');
    inviteCode.clear();
    navigate('/login');
  }

  const { data, loading, error, reload } = useFreshData(
    () => Promise.all([plantsApi.getAll(), householdsApi.getAll()])
  );
  const [plants, households] = data ?? [[], []];

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isMoveOpen, setIsMoveOpen] = useState(false);
  const [detailsPlantId, setDetailsPlantId] = useState<string>();
  const [undoable, setUndoable] = useState<{ id: string, plantId: string }[]>([]);
  const [failures, setFailures] = useState<{ plantId: string, message: string }[]>([]); // At most one per plant
  const pendingWaterings = useRef(0);

  // Looked up again, because the plant can be renamed or gone after a reload
  const detailsPlant = plants.find(p => p.id === detailsPlantId);

  const householdOf = (plant: Plant) => households.find(h => h.id === plant.householdId);

  // With a single household, its name would only repeat itself on every plant
  const householdName = (plant: Plant) =>
    households.length > 1 ? householdOf(plant)?.name : undefined;

  const timeZone = (plant: Plant) => timeZoneOf(householdOf(plant));

  const clearFailure = (plantId: string) =>
    setFailures(current => current.filter(f => f.plantId !== plantId));

  const showFailure = (plantId: string, action: string, err: unknown) => {
    const message = err instanceof Error ? `${action}: ${err.message}` : action;
    setFailures(current => [{ plantId, message }, ...current.filter(f => f.plantId !== plantId)]);
  }

  // Watering moves the plant to another group. The list waits for a second, and for other waterings, before
  // it reloads, so that the second tap of a double tap doesn't water the plant that takes its place
  const waterPlant = async (plant: Plant) => {
    pendingWaterings.current++;
    clearFailure(plant.id);
    try {
      const [watering] = await Promise.all([
        wateringsApi.create(plant.id),
        new Promise(resolve => setTimeout(resolve, MIN_WATERING_MS))
      ]);
      setUndoable(waterings => [{ id: watering.id, plantId: plant.id }, ...waterings]);
    } catch (err) {
      showFailure(plant.id, `Couldn't water ${plant.name}`, err);
    }
    pendingWaterings.current--;
    if (pendingWaterings.current === 0) await reload();
  }

  const stopOfferingUndo = (wateringId: string) =>
    setUndoable(waterings => waterings.filter(w => w.id !== wateringId));

  const handleWateringDeleted = (wateringId: string) => {
    stopOfferingUndo(wateringId);
    reload();
  }

  const undoWatering = async (plant: Plant, wateringId: string) => {
    clearFailure(plant.id);
    try {
      await wateringsApi.delete(plant.id, wateringId);
      handleWateringDeleted(wateringId);
    } catch (err) {
      showFailure(plant.id, `Couldn't undo watering ${plant.name}`, err);
    }
  }

  // Closes the details first, so that a failure is visible and a slow answer doesn't close another window
  const deletePlant = async (plant: Plant) => {
    if (!window.confirm(`Delete "${plant.name}"? The plant and its watering history will be gone for everyone.`)) return;
    setDetailsPlantId(undefined);
    clearFailure(plant.id);
    try {
      await plantsApi.delete(plant.id);
      reload();
    } catch (err) {
      showFailure(plant.id, `Couldn't delete ${plant.name}`, err);
    }
  }

  const handleSuccess = () => {
    reload();
    setIsAddOpen(false);
    setIsMoveOpen(false);
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>My Plants</h1>
        <nav className="dashboard-nav">
          <Link to="/households">Households</Link>
          <button onClick={handleLogout}>Log out</button>
        </nav>
      </header>

      <div className="toolbar">
        <button onClick={() => setIsAddOpen(true)} disabled={!data}>Add plant</button>
        {households.length > 1 && <button onClick={() => setIsMoveOpen(true)}>Move plants</button>}
      </div>

      {error && <div className="toolbar error">{error}</div>}

      <main>
        {loading && <div>Loading plants...</div>}
        {!loading && <PlantList
          plants={plants}
          householdName={householdName}
          timeZone={timeZone}
          onWater={waterPlant}
          onDetails={(plant) => setDetailsPlantId(plant.id)}
        />}
      </main>
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
      >
        <PlantForm households={households} onSuccess={handleSuccess} />
      </Modal>
      <Modal
        isOpen={isMoveOpen}
        onClose={() => setIsMoveOpen(false)}
      >
        <MovePlantsForm plants={plants} households={households} onSuccess={handleSuccess} />
      </Modal>
      <Modal
        isOpen={!!detailsPlant}
        onClose={() => setDetailsPlantId(undefined)}
      >
        {detailsPlant && <PlantDetails
          plant={detailsPlant}
          households={households}
          householdName={householdName(detailsPlant)}
          timeZone={timeZone(detailsPlant)}
          onChange={reload}
          onDelete={() => deletePlant(detailsPlant)}
          onWateringDelete={handleWateringDeleted}
        />}
      </Modal>

      <div className="notices">
        <div role="alert">
          {failures.map(({ plantId, message }) =>
            <div key={plantId} className="notice error">
              <span>{message}</span>
              <button onClick={() => clearFailure(plantId)}>Dismiss</button>
            </div>)}
        </div>
        <div role="status">
          {undoable.map(({ id, plantId }) => {
            const plant = plants.find(p => p.id === plantId);
            return plant && <UndoWatering
              key={id}
              plantName={plant.name}
              onUndo={() => undoWatering(plant, id)}
              onExpire={() => stopOfferingUndo(id)}
            />;
          })}
        </div>
      </div>
    </div>
  )
}
